"""Mode B Talking-Head Enhancer: silence trim, noise cleanup, loudnorm, MediaPipe person cutout, and auto-edit planner."""

from __future__ import annotations

import json
import math
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from bin_utils import ensure_segmenter_model, find_ffmpeg_pair
from config_templates import DEFAULT_STYLE, FORMAT_PRESETS, resolve_project_dimensions
from media_resolver import resolve_scene_media
from tts_engine import WordTiming, build_kinetic_caption_chunks, probe_audio_duration
from whisper_engine import transcribe_audio_with_words


def _probe_video_info(video_path: Path, ffprobe_exe: str | None) -> dict[str, Any]:
    if not ffprobe_exe or not video_path.is_file():
        return {"width": 1080, "height": 1920, "duration": 0.0, "has_audio": False}
    cmd = [
        ffprobe_exe,
        "-v",
        "error",
        "-print_format",
        "json",
        "-show_format",
        "-show_streams",
        str(video_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        return {"width": 1080, "height": 1920, "duration": 0.0, "has_audio": False}
    info = json.loads(res.stdout)
    streams = info.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), {})
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)
    dur = float((info.get("format") or {}).get("duration") or v.get("duration") or 0.0)
    return {
        "width": int(v.get("width") or 1080),
        "height": int(v.get("height") or 1920),
        "duration": dur,
        "has_audio": a is not None,
    }


def _detect_speech_intervals(
    ffmpeg_exe: str,
    video_path: Path,
    total_dur: float,
    min_silence_dur: float = 0.75,
    noise_db: str = "-35dB",
) -> list[tuple[float, float]]:
    """Use FFmpeg silencedetect to identify active speaking segments for clean silence removal."""
    cmd = [
        ffmpeg_exe,
        "-i",
        str(video_path),
        "-af",
        f"silencedetect=noise={noise_db}:d={min_silence_dur}",
        "-f",
        "null",
        "-",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    log = res.stderr or ""
    starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)", log)]

    silences: list[tuple[float, float]] = []
    for idx, s0 in enumerate(starts):
        e0 = ends[idx] if idx < len(ends) else total_dur
        if e0 > s0 + 0.15:
            silences.append((s0, e0))

    if not silences:
        return [(0.0, total_dur)]

    # Keep non-silent speech spans with 120ms breathing cushion so cuts never clip words
    pad = 0.12
    keep: list[tuple[float, float]] = []
    cur = 0.0
    for s0, e0 in silences:
        seg_end = min(total_dur, s0 + pad)
        if seg_end - cur >= 0.35:
            keep.append((round(cur, 3), round(seg_end, 3)))
        cur = max(0.0, e0 - pad)
    if total_dur - cur >= 0.35:
        keep.append((round(cur, 3), round(total_dur, 3)))
    return keep or [(0.0, total_dur)]


def _draw_dot_grid_backdrop(w: int, h: int, bg_hex: str, accent_hex: str) -> np.ndarray:
    """Create crisp #0B0F14 + fine dot-grid + subtle radial orange glow background canvas (BGR)."""
    def _hex_to_bgr(hx: str, default: tuple[int, int, int]) -> tuple[int, int, int]:
        h_clean = hx.strip().lstrip("#")
        if len(h_clean) != 6:
            return default
        r, g, b = int(h_clean[0:2], 16), int(h_clean[2:4], 16), int(h_clean[4:6], 16)
        return (b, g, r)

    bg_bgr = np.array(_hex_to_bgr(bg_hex, (20, 15, 11)), dtype=np.float32)
    acc_bgr = np.array(_hex_to_bgr(accent_hex, (26, 107, 255)), dtype=np.float32)

    canvas = np.zeros((h, w, 3), dtype=np.float32)
    canvas[:, :] = bg_bgr

    # Soft center radial glow matching DokkhoLab aesthetic
    yy, xx = np.mgrid[0:h, 0:w]
    nx = (xx - w * 0.5) / (w * 0.65)
    ny = (yy - h * 0.42) / (h * 0.52)
    rad = np.exp(-(nx * nx + ny * ny) * 1.45) * 0.16
    canvas += rad[:, :, None] * acc_bgr[None, None, :]

    # Fine 36px dot grid
    canvas[18::36, 18::36] += np.array([18.0, 16.0, 15.0], dtype=np.float32)
    return np.clip(canvas, 0, 255).astype(np.uint8)


def _apply_cutout_backdrop(
    in_video: Path,
    out_video: Path,
    w: int,
    h: int,
    fps: int,
    style: dict[str, Any],
    ffmpeg_exe: str,
) -> None:
    """Segment speaker using MediaPipe SelfieSegmenter and composite smoothly over dark dot-grid + glow."""
    import mediapipe as mp
    from mediapipe.tasks.python import BaseOptions
    from mediapipe.tasks.python.vision import ImageSegmenter, ImageSegmenterOptions, RunningMode

    model_path = ensure_segmenter_model()
    backdrop = _draw_dot_grid_backdrop(
        w,
        h,
        str(style.get("bg_color") or DEFAULT_STYLE["bg_color"]),
        str(style.get("accent_color") or DEFAULT_STYLE["accent_color"]),
    ).astype(np.float32)

    options = ImageSegmenterOptions(
        base_options=BaseOptions(model_asset_path=str(model_path)),
        running_mode=RunningMode.VIDEO,
        output_confidence_masks=True,
    )

    cap = cv2.VideoCapture(str(in_video))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open preprocessed talking video: {in_video}")

    tmp_silent = out_video.with_name(f"{out_video.stem}_silent.mp4")
    cmd = [
        ffmpeg_exe,
        "-y",
        "-loglevel",
        "error",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "bgr24",
        "-s",
        f"{w}x{h}",
        "-r",
        str(fps),
        "-i",
        "-",
        "-i",
        str(in_video),
        "-map",
        "0:v:0",
        "-map",
        "1:a?",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "copy",
        "-shortest",
        str(out_video),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    assert proc.stdin is not None

    prev_alpha: np.ndarray | None = None
    frame_idx = 0
    try:
        with ImageSegmenter.create_from_options(options) as segmenter:
            while True:
                ok, frame = cap.read()
                if not ok:
                    break
                if frame.shape[1] != w or frame.shape[0] != h:
                    frame = cv2.resize(frame, (w, h), interpolation=cv2.INTER_LINEAR)

                rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
                ts_ms = int(round((frame_idx * 1000.0) / fps))
                result = segmenter.segment_for_video(mp_img, ts_ms)

                masks = getattr(result, "confidence_masks", None) or []
                if masks:
                    conf = masks[0].numpy_view()
                    if conf.ndim == 3:
                        conf = conf[:, :, 0]
                    # MediaPipe selfie_segmenter outputs background or person score depending on channel 0/1
                    if len(masks) > 1:
                        conf = masks[1].numpy_view()
                        if conf.ndim == 3:
                            conf = conf[:, :, 0]
                    alpha = np.clip(conf.astype(np.float32), 0.0, 1.0)
                    # Smooth edge + temporal stabilization so cutout never flickers
                    alpha = cv2.GaussianBlur(alpha, (15, 15), 0)
                    if prev_alpha is not None:
                        alpha = 0.72 * alpha + 0.28 * prev_alpha
                    prev_alpha = alpha
                else:
                    alpha = np.ones((h, w), dtype=np.float32)

                # Slight contrast boost & subtle dark studio integration
                a3 = alpha[:, :, None]
                comp = frame.astype(np.float32) * a3 + backdrop * (1.0 - a3)
                proc.stdin.write(np.clip(comp, 0, 255).astype(np.uint8).tobytes())
                frame_idx += 1
    finally:
        cap.release()
        try:
            proc.stdin.close()
        except Exception:
            pass
        stderr = proc.stderr.read().decode("utf-8", errors="replace") if proc.stderr else ""
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"FFmpeg cutout mux failed ({ret}): {stderr[-800:]}")
    tmp_silent.unlink(missing_ok=True)


def preprocess_talking_head(
    raw_video_path: Path,
    work_dir: Path,
    background_mode: str = "keep",  # keep | blur | cutout
    trim_silence: bool = True,
    cleanup_audio: bool = True,
    style: dict[str, Any] | None = None,
    fmt: str = "9:16",
    custom_width: int | None = None,
    custom_height: int | None = None,
) -> dict[str, Any]:
    """Normalize talking-head recording to target studio aspect@60fps with crisp audio & backdrop handling."""
    ffmpeg_exe, ffprobe_exe = find_ffmpeg_pair()
    if not ffmpeg_exe:
        raise RuntimeError("FFmpeg not found.")

    info = _probe_video_info(raw_video_path, ffprobe_exe)
    orig_dur = float(info.get("duration") or 10.0)
    has_audio = bool(info.get("has_audio", True))

    w, h = resolve_project_dimensions({"format": fmt, "customWidth": custom_width, "customHeight": custom_height})
    fps = 60

    # Determine speech intervals before cutting so captions remain sample-accurate
    intervals = (
        _detect_speech_intervals(ffmpeg_exe, raw_video_path, orig_dur)
        if (trim_silence and has_audio and orig_dur > 2.5)
        else [(0.0, orig_dur)]
    )

    # Framing filter for target resolution (never black bars!)
    if background_mode == "blur":
        frame_vf = (
            f"fps={fps},split=2[bg][fg];"
            f"[bg]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},boxblur=26:4[bg_b];"
            f"[fg]scale={w}:-2:force_original_aspect_ratio=decrease[fg_s];"
            f"[bg_b][fg_s]overlay=(W-w)/2:(H-h)/2,setsar=1"
        )
    else:
        frame_vf = (
            f"fps={fps},scale={w}:{h}:force_original_aspect_ratio=increase,"
            f"crop={w}:{h},setsar=1"
        )

    audio_af = (
        "highpass=f=80,afftdn=nf=-22,acompressor=threshold=-18dB:ratio=2.4:attack=8:release=100,"
        "dynaudnorm=f=150:g=11:p=0.90"
        if cleanup_audio
        else "dynaudnorm=f=150:g=11:p=0.90"
    )

    safe_fmt_tag = f"{w}x{h}"
    normalized_mp4 = work_dir / f"talking_norm_{safe_fmt_tag}.mp4"
    filter_parts: list[str] = []

    if len(intervals) == 1 and intervals[0][0] <= 0.05 and intervals[0][1] >= orig_dur - 0.15:
        if background_mode == "blur":
            filter_parts.append(f"[0:v]{frame_vf}[vout]")
        else:
            filter_parts.append(f"[0:v]{frame_vf}[vout]")
        if has_audio:
            filter_parts.append(f"[0:a]{audio_af}[aout]")
    else:
        v_segs = []
        a_segs = []
        for idx, (s0, s1) in enumerate(intervals):
            filter_parts.append(f"[0:v]trim=start={s0:.3f}:end={s1:.3f},setpts=PTS-STARTPTS[v{idx}]")
            v_segs.append(f"[v{idx}]")
            if has_audio:
                filter_parts.append(f"[0:a]atrim=start={s0:.3f}:end={s1:.3f},asetpts=PTS-STARTPTS[a{idx}]")
                a_segs.append(f"[a{idx}]")
        n_seg = len(intervals)
        filter_parts.append(f"{''.join(v_segs)}concat=n={n_seg}:v=1:a=0[vcat]")
        filter_parts.append(f"[vcat]{frame_vf}[vout]")
        if has_audio:
            filter_parts.append(f"{''.join(a_segs)}concat=n={n_seg}:v=0:a=1[acat]")
            filter_parts.append(f"[acat]{audio_af}[aout]")

    cmd = [
        ffmpeg_exe,
        "-y",
        "-loglevel",
        "error",
        "-i",
        str(raw_video_path),
        "-filter_complex",
        ";".join(filter_parts),
        "-map",
        "[vout]",
    ]
    if has_audio:
        cmd.extend(["-map", "[aout]", "-c:a", "aac", "-b:a", "192k"])
    else:
        cmd.extend(["-an"])
    cmd.extend(
        [
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(normalized_mp4),
        ]
    )
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg talking-head preprocess failed: {res.stderr[-1000:]}")

    final_video = normalized_mp4
    if background_mode == "cutout":
        cutout_mp4 = work_dir / "talking_cutout_9x16.mp4"
        _apply_cutout_backdrop(
            normalized_mp4,
            cutout_mp4,
            w,
            h,
            fps,
            style or DEFAULT_STYLE,
            ffmpeg_exe,
        )
        final_video = cutout_mp4

    clean_dur = probe_audio_duration(final_video, ffprobe_exe) or sum(e - s for s, e in intervals)
    return {
        "processed_video": final_video,
        "duration": round(float(clean_dur), 3),
        "kept_intervals": intervals,
        "has_audio": has_audio,
    }


def _split_words_into_clauses(words: list[dict[str, Any]], fallback_sentences: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Split Whisper words at sentence punctuation so multi-sentence segments still trigger distinct auto overlays."""
    if not words:
        return fallback_sentences
    clauses: list[dict[str, Any]] = []
    cur: list[dict[str, Any]] = []
    for idx, w in enumerate(words):
        cur.append(w)
        txt = str(w.get("text") or "").strip()
        ends = txt.endswith((".", "!", "?", "।"))
        long_gap = idx + 1 < len(words) and (float(words[idx + 1]["start"]) - float(w["end"])) > 0.55
        if (ends or long_gap or len(cur) >= 14) and cur:
            clauses.append(
                {
                    "start": float(cur[0]["start"]),
                    "end": float(cur[-1]["end"]),
                    "text": " ".join(str(x["text"]).strip() for x in cur),
                }
            )
            cur = []
    if cur:
        clauses.append(
            {
                "start": float(cur[0]["start"]),
                "end": float(cur[-1]["end"]),
                "text": " ".join(str(x["text"]).strip() for x in cur),
            }
        )
    return clauses or fallback_sentences


_KEYWORD_RULES: list[dict[str, Any]] = [
    {
        "category": "ai_tech",
        "tokens": (
            "ai", "llm", "agent", "model", "gpt", "claude", "gemini", "automation",
            "api", "code", "cloud", "server", "saas", "software", "app", "workflow",
            "neural", "architecture", "terminal", "gpu", "cluster", "latency", "token",
            "tokens", "inference", "rag", "vector", "transformer", "benchmark", "cli",
            "এআই", "মডেল", "অটোমেশন", "সফটওয়্যার", "অ্যাপ", "কোড", "প্রযুক্তি",
        ),
        "effects": ("ai_3d_neural_brain", "ai_architecture_flow", "ai_gpu_stack_3d", "ai_terminal_trace", "ai_screen_zoom_spot", "was_liquid_ai_core"),
        "icon": "cpu",
        "query_prefix": "artificial intelligence technology",
    },
    {
        "category": "finance_growth",
        "tokens": (
            "growth", "revenue", "profit", "cost", "price", "dollar", "money", "market",
            "million", "billion", "percent", "rate", "speed", "startup", "scale", "users",
            "গ্রোথ", "আয়", "বিক্রি", "টাকা", "ডলার", "লাখ", "কোটি", "শতাংশ", "পার্সেন্ট", "বেড়েছে", "মার্কেট",
        ),
        "effects": ("was_bento_analytics", "ref_countdown_constellation", "was_fintech_orbit", "growth_curve"),
        "icon": "trending-up",
        "query_prefix": "business growth analytics chart",
    },
    {
        "category": "comparison_risk",
        "tokens": (
            "problem", "mistake", "warning", "privacy", "security", "leak", "risk",
            "versus", "vs", "why", "secret", "truth", "wrong", "stop", "hidden",
            "সমস্যা", "ভুল", "সতর্ক", "প্রাইভেসি", "নিরাপত্তা", "কেন", "রহস্য", "ঝুঁকি",
        ),
        "effects": ("was_glass_receipt", "split_versus", "was_radar_crm", "quote_spotlight"),
        "icon": "shield-check",
        "query_prefix": "cybersecurity data concept",
    },
    {
        "category": "process_workflow",
        "tokens": (
            "first", "second", "third", "step", "steps", "system", "plan", "method",
            "tutorial", "design", "video", "content", "dashboard", "pipeline",
            "প্রথম", "দ্বিতীয়", "তৃতীয়", "প্রথমত", "দ্বিতীয়ত", "তৃতীয়ত", "ধাপ", "পদ্ধতি", "ডিজাইন", "ভিডিও", "কনটেন্ট",
        ),
        "effects": ("ai_screen_zoom_spot", "ai_architecture_flow", "was_saas_switcher", "timeline_spine", "checklist_pop"),
        "icon": "layers",
        "query_prefix": "modern creative studio workflow",
    },
]

_MODE_B_TRANSITIONS = ("cross_zoom", "iris_wipe", "slide_up", "flip_3d", "flash_cut")


def _extract_clause_keyword(
    txt: str,
    low: str,
    focus_keywords: list[str],
    idx: int,
) -> tuple[str, dict[str, Any], str]:
    """Identify the most informative spoken keyword + matching category rule & Wikimedia/Wikipedia query."""
    # 1. Explicit user-supplied tracked keywords get first priority
    for fk in focus_keywords:
        fk_clean = fk.strip()
        if fk_clean and fk_clean.lower() in low:
            rule = _KEYWORD_RULES[idx % len(_KEYWORD_RULES)]
            return fk_clean, rule, f"{fk_clean} technology"

    # 2. Domain semantic dictionary match
    for rule in _KEYWORD_RULES:
        for tok in rule["tokens"]:
            if len(tok) <= 3 and tok.isascii():
                if re.search(rf"\b{re.escape(tok)}\b", low):
                    return tok, rule, f"{rule['query_prefix']} {tok}"
            elif tok in low:
                return tok, rule, rule["query_prefix"]

    # 3. Fallback: pick strongest alphanumeric/Bangla content word (>3 chars) so every spoken point tracks cleanly
    tokens = [re.sub(r"[^\w\u0980-\u09FF-]+", "", w) for w in txt.split()]
    candidates = [t for t in tokens if len(t) >= 4]
    chosen = max(candidates, key=len) if candidates else (tokens[0] if tokens else "KEY POINT")
    rule = _KEYWORD_RULES[idx % len(_KEYWORD_RULES)]
    q = f"{chosen} minimal concept" if chosen.isascii() else rule["query_prefix"]
    return chosen, rule, q


def _build_chart_from_sentence(txt: str, num_val: str, idx: int) -> tuple[list[number] | list[float], list[str]]:
    m = re.search(r"(\d+(?:\.\d+)?)", num_val or "")
    if m:
        base = float(m.group(1))
        top = min(98.0, max(25.0, base if base <= 100 else 86.0))
        return [round(top * 0.38, 1), round(top * 0.56, 1), round(top * 0.78, 1), round(top, 1)], ["P1", "P2", "P3", "NOW"]
    presets = [
        ([32, 49, 66, 88], ["S1", "S2", "S3", "NOW"]),
        ([40, 58, 74, 92], ["W1", "W2", "W3", "W4"]),
        ([28, 45, 72, 95], ["BEFORE", "MID", "OPT", "PEAK"]),
    ]
    return presets[idx % len(presets)]


def _tag_keyword_words(words: list[dict[str, Any]], tracked_cues: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Mark spoken words inside captions with isKeyword=True whenever they match tracked keyword cues."""
    kw_set = {c["word"].lower().strip() for c in tracked_cues if c.get("word")}
    tagged: list[dict[str, Any]] = []
    for w in words:
        w_copy = dict(w)
        clean_tok = re.sub(r"[^\w\u0980-\u09FF-]+", "", str(w_copy.get("text") or "")).lower()
        is_kw = bool(clean_tok and any(kw in clean_tok or clean_tok in kw for kw in kw_set if len(kw) >= 2))
        if not is_kw and re.search(r"\d", str(w_copy.get("text") or "")):
            is_kw = True
        if is_kw:
            w_copy["isKeyword"] = True
        tagged.append(w_copy)
    return tagged


def _build_auto_pop_texts(
    words: list[dict[str, Any]],
    clause_list: list[dict[str, Any]],
    duration: float,
    focus_list: list[str],
    accent_hex: str,
    speaker_tag: str = "",
) -> list[dict[str, Any]]:
    """Automatically extract punchy kinetic pop-up text callouts, stat stickers & step badges from speech."""
    pop_texts: list[dict[str, Any]] = []
    positions = ("upper-right", "upper-left", "mid-right", "mid-left", "upper-center")
    last_end = -0.5

    if speaker_tag.strip():
        pop_texts.append(
            {
                "id": "pop_speaker_intro",
                "start": 0.15,
                "end": round(min(duration, 2.7), 2),
                "text": speaker_tag.strip()[:36],
                "badge": "HOST · TOPIC",
                "icon": "mic",
                "position": "upper-center",
                "styleKind": "highlight_banner",
                "accentColor": accent_hex,
            }
        )
        last_end = 2.5

    # Scan word timings for exact-moment numeric callouts, focus keywords & emphasis triggers
    for idx, w in enumerate(words):
        wt = str(w.get("text") or "").strip()
        clean = re.sub(r"[^\w\u0980-\u09FF%$€£৳.+/-]+", "", wt)
        if not clean:
            continue
        t0 = float(w.get("start", 0.0))
        if t0 < last_end + 0.55 or t0 >= duration - 0.6:
            continue

        low = clean.lower()
        is_num = bool(re.search(r"\d", clean))
        is_focus = any(fk.lower() in low or low in fk.lower() for fk in focus_list if len(fk) >= 2)
        is_step = low in ("first", "second", "third", "step", "why", "secret", "warning", "stop", "প্রথম", "প্রথমত", "দ্বিতীয়ত", "তৃতীয়ত", "ধাপ", "কারণ", "মূল")

        if is_num or is_focus or is_step:
            nxt_txt = str(words[idx + 1].get("text") or "").strip() if idx + 1 < len(words) else ""
            phrase = f"{clean} {nxt_txt}".strip(" ,.!?;:।") if (is_num or is_step) and nxt_txt else clean
            if len(phrase) > 26:
                phrase = clean
            pos = positions[len(pop_texts) % len(positions)]
            if is_num:
                sk = "stat_sticker"
                badge = "KEY METRIC"
                ic = "trending-up"
            elif is_step:
                sk = "step_badge"
                badge = "TAKEAWAY"
                ic = "sparkles"
            else:
                sk = "kinetic_pill"
                badge = "FOCUS"
                ic = "zap"
            t_end = round(min(duration, t0 + 2.0), 2)
            pop_texts.append(
                {
                    "id": f"pop_w_{len(pop_texts) + 1}",
                    "start": round(max(0.05, t0 - 0.05), 2),
                    "end": t_end,
                    "text": phrase,
                    "badge": badge,
                    "icon": ic,
                    "position": pos,
                    "styleKind": sk,
                    "accentColor": accent_hex,
                }
            )
            last_end = t_end - 0.15

    # Guarantee regular kinetic pop-up callouts from clauses if speech had few numbers/triggers
    if len(pop_texts) < max(2, int(duration // 5)):
        for c_idx, cl in enumerate(clause_list):
            c0 = float(cl.get("start", 0.0))
            txt = str(cl.get("text") or "").strip()
            if not txt or c0 >= duration - 0.7:
                continue
            if any(not (c0 + 1.8 <= p["start"] or c0 >= p["end"]) for p in pop_texts):
                continue
            toks = [re.sub(r"[^\w\u0980-\u09FF-]+", "", t) for t in txt.split()]
            strong = [t for t in toks if len(t) >= 3][:3]
            if not strong:
                continue
            label = " ".join(strong[:2]) if len(" ".join(strong)) > 20 else " ".join(strong)
            pop_texts.append(
                {
                    "id": f"pop_c_{len(pop_texts) + 1}",
                    "start": round(c0 + 0.1, 2),
                    "end": round(min(duration, c0 + 2.2), 2),
                    "text": label,
                    "badge": f"POINT {c_idx + 1:02d}",
                    "icon": "sparkles" if c_idx % 2 == 0 else "layers",
                    "position": positions[(c_idx + 1) % len(positions)],
                    "styleKind": "highlight_banner" if c_idx == 0 else "kinetic_pill",
                    "accentColor": accent_hex,
                }
            )
    pop_texts.sort(key=lambda p: p["start"])
    return pop_texts


def generate_mode_b_auto_edit(
    words: list[dict[str, Any]],
    sentences: list[dict[str, Any]],
    duration: float,
    existing_overlays: list[dict[str, Any]] | None = None,
    animation_style: str = "smart_mix",  # smart_mix | popup_text_focus | split_presenter | floating_only
    focus_keywords: list[str] | None = None,
    style: dict[str, Any] | None = None,
    resolve_media: bool = True,
    presenter_pip: bool = True,
    auto_pop_text: bool = True,
    speaker_tag: str = "",
) -> dict[str, Any]:
    """Track spoken keywords to generate synced captions, charts, images & modern cutaway/split transitions."""
    clause_list = _split_words_into_clauses(words, sentences)
    focus_list = [k.strip() for k in (focus_keywords or []) if str(k or "").strip()]
    eff_style = style or DEFAULT_STYLE
    accent_hex = str(eff_style.get("accent_color") or DEFAULT_STYLE["accent_color"])
    bg_hex = str(eff_style.get("bg_color") or DEFAULT_STYLE["bg_color"])
    text_hex = str(eff_style.get("text_color") or DEFAULT_STYLE["text_color"])

    preserved_manual = [
        dict(ov) for ov in (existing_overlays or [])
        if ov.get("origin") == "manual" or ov.get("locked")
    ]

    auto_overlays: list[dict[str, Any]] = []
    tracked_keywords: list[dict[str, Any]] = []
    camera_moves: list[dict[str, Any]] = []
    last_ov_end = -1.0

    for idx, sent in enumerate(clause_list):
        s0 = float(sent.get("start", 0.0))
        s1 = min(duration, float(sent.get("end", s0 + 2.5)))
        txt = str(sent.get("text") or "").strip()
        if not txt or (s1 - s0) < 0.65:
            continue

        low = txt.lower()
        num_match = re.search(r"([$€£৳]?\d+(?:[.,]\d+)?(?:\s?(?:%|x|X|K|M|B|\+))?)", txt)

        overlaps_manual = any(
            not (s1 <= float(m.get("start", 0.0)) or s0 >= float(m.get("end", 0.0)))
            for m in preserved_manual
        )
        if overlaps_manual or s0 < last_ov_end - 0.05:
            continue
        if idx > 0 and not num_match and s0 < last_ov_end + 0.15:
            continue

        kw, rule, img_query = _extract_clause_keyword(txt, low, focus_list, idx)
        from config_templates import _split_colon_heading, _is_heading_duplicate_of_item
        c_title, body_txt = _split_colon_heading(txt)

        if idx == 0:
            effect = rule["effects"][0]
            title = c_title or " ".join(body_txt.split()[:5])
            position = "center"
        elif num_match:
            effect = "was_bento_analytics" if idx % 2 == 0 else "growth_curve"
            title = c_title or f"{kw.upper()} METRIC"
            position = "upper-right"
        else:
            effects_pool = rule["effects"]
            effect = effects_pool[idx % len(effects_pool)]
            title = c_title or kw.upper()
            position = "upper-left" if idx % 2 == 1 else "upper-right"

        number = num_match.group(1) if num_match else ""
        parts = [c.strip() for c in re.split(r"[,;—–]+", body_txt) if len(c.strip()) > 3]
        items = parts[:3] if len(parts) >= 2 else [body_txt[:66]]
        if title and items and _is_heading_duplicate_of_item(title, items[0]):
            title = ""

        # Assign modern display mode: smart_mix/3d_floating_hud cycles cutaway, floating, split; screen_zoom_focus forces zoom cutaways
        if animation_style == "split_presenter":
            disp_mode = "split"
        elif animation_style in ("floating_only", "popup_text_focus"):
            disp_mode = "floating"
        elif animation_style == "screen_zoom_focus":
            disp_mode = "cutaway" if idx % 2 == 0 else "floating"
            if disp_mode == "cutaway":
                effect = "ai_screen_zoom_spot" if idx % 4 == 0 else "ai_architecture_flow"
        elif animation_style == "3d_floating_hud":
            disp_mode = "cutaway" if idx % 3 == 0 else "floating"
            if not num_match and effect not in (
                "ai_3d_neural_brain",
                "ai_architecture_flow",
                "ai_gpu_stack_3d",
                "ai_terminal_trace",
                "ai_screen_zoom_spot",
            ):
                hud_cycle = (
                    "ai_3d_neural_brain",
                    "ai_architecture_flow",
                    "ai_gpu_stack_3d",
                    "ai_terminal_trace",
                    "ai_screen_zoom_spot",
                )
                effect = hud_cycle[idx % len(hud_cycle)]
        else:
            pattern = ("cutaway", "floating", "split", "cutaway")
            disp_mode = pattern[idx % len(pattern)]

        transition = _MODE_B_TRANSITIONS[idx % len(_MODE_B_TRANSITIONS)]
        chart_data, chart_labels = _build_chart_from_sentence(txt, number, idx)
        ov_start = round(s0 + 0.04, 2)
        ov_end = round(min(duration, max(ov_start + 1.8, min(s1 + 0.3, ov_start + 3.8))), 2)
        ov_id = f"ov_auto_{len(auto_overlays) + 1}"

        auto_overlays.append(
            {
                "id": ov_id,
                "origin": "auto",
                "locked": False,
                "start": ov_start,
                "end": ov_end,
                "effect": effect,
                "title": title,
                "number": number,
                "textLines": [txt],
                "items": items,
                "position": "center" if disp_mode == "cutaway" else position,
                "displayMode": disp_mode,
                "transition": transition,
                "keyword": kw,
                "icon": rule["icon"],
                "imageQuery": img_query,
                "chartData": chart_data,
                "chartLabels": chart_labels,
                "showPresenterPip": bool(presenter_pip),
                "accentColor": accent_hex,
            }
        )
        tracked_keywords.append(
            {
                "word": kw,
                "start": ov_start,
                "end": ov_end,
                "category": rule["category"],
                "effect": effect,
                "displayMode": disp_mode,
                "transition": transition,
                "overlayId": ov_id,
            }
        )
        if disp_mode == "floating":
            camera_moves.append(
                {
                    "id": f"cam_{idx}",
                    "start": s0,
                    "end": min(duration, s0 + 2.1),
                    "kind": "snap_zoom",
                    "scaleFrom": 1.0,
                    "scaleTo": 1.11,
                }
            )
        last_ov_end = ov_end

    # Concurrent free image resolution for all keyword overlays
    if resolve_media and auto_overlays:
        def _resolve_ov(i_ov: tuple[int, dict[str, Any]]) -> tuple[int, str]:
            i, o = i_ov
            iq = str(o.get("imageQuery") or "").strip()
            if not iq:
                return i, ""
            return i, resolve_scene_media(
                image_query=iq,
                media_src=str(o.get("mediaSrc") or ""),
                bg_hex=bg_hex,
                accent_hex=accent_hex,
                text_hex=text_hex,
                allow_network=True,
            )

        with ThreadPoolExecutor(max_workers=4) as pool:
            for idx_ov, resolved_url in pool.map(_resolve_ov, enumerate(auto_overlays)):
                if resolved_url:
                    auto_overlays[idx_ov]["mediaSrc"] = resolved_url

    # Guarantee smooth zoom-drift spans on speaker segments
    if not camera_moves or duration > 3.0:
        cur_t = 0.0
        step_id = 0
        while cur_t < duration - 0.4:
            nxt_t = min(duration, cur_t + 3.0)
            has_cam = any(not (nxt_t <= c["start"] or cur_t >= c["end"]) for c in camera_moves)
            if not has_cam:
                zoom_in = (step_id % 2 == 0)
                camera_moves.append(
                    {
                        "id": f"cam_drift_{step_id}",
                        "start": round(cur_t, 2),
                        "end": round(nxt_t, 2),
                        "kind": "drift",
                        "scaleFrom": 1.0 if zoom_in else 1.055,
                        "scaleTo": 1.055 if zoom_in else 1.0,
                    }
                )
            cur_t = nxt_t
            step_id += 1
        camera_moves.sort(key=lambda c: c["start"])

    tagged_words = _tag_keyword_words(words, tracked_keywords)
    wt_objs = [
        WordTiming(
            start=float(w["start"]),
            end=float(w["end"]),
            text=str(w["text"]),
            is_keyword=bool(w.get("isKeyword", False)),
        )
        for w in tagged_words
    ]
    caption_chunks = build_kinetic_caption_chunks(wt_objs)
    # Propagate isKeyword flag into serialized chunk words for frontend highlighter
    kw_start_set = {round(float(w["start"]), 3) for w in tagged_words if w.get("isKeyword")}
    for ch in caption_chunks:
        for ln in ch.get("lines") or []:
            for cw in ln:
                if round(float(cw.get("start") or 0.0), 3) in kw_start_set:
                    cw["isKeyword"] = True

    combined_overlays = sorted([*preserved_manual, *auto_overlays], key=lambda o: float(o.get("start", 0.0)))
    # In popup_text_focus keep cards sparse so kinetic pop-up texts shine cleanly
    if animation_style == "popup_text_focus":
        combined_overlays = [ov for idx_o, ov in enumerate(combined_overlays) if ov.get("origin") == "manual" or ov.get("locked") or idx_o % 2 == 0]

    pop_texts = (
        _build_auto_pop_texts(
            words=words,
            clause_list=clause_list,
            duration=duration,
            focus_list=focus_list,
            accent_hex=accent_hex,
            speaker_tag=speaker_tag,
        )
        if auto_pop_text
        else []
    )
    # Hide pop-up texts during full-screen cutaways so they never overlap cutaway cards
    if pop_texts and combined_overlays:
        cut_spans = [
            (float(o.get("start", 0)), float(o.get("end", 0)))
            for o in combined_overlays
            if o.get("displayMode") == "cutaway"
        ]
        pop_texts = [
            pt for pt in pop_texts
            if not any(not (pt["end"] <= cs or pt["start"] >= ce) for cs, ce in cut_spans)
        ]

    return {
        "caption_chunks": caption_chunks,
        "words": tagged_words,
        "overlays": combined_overlays,
        "popTexts": pop_texts,
        "trackedKeywords": tracked_keywords,
        "cameraMoves": camera_moves,
    }
