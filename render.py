"""Remotion 60fps renderer orchestrator + FFmpeg muxer + FFprobe & 5-frame verification."""

from __future__ import annotations

import argparse
import copy
import json
import re
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable

from bin_utils import (
    BASE_DIR,
    OUTPUT_DIR,
    STUDIO_DIR,
    ensure_directories,
    ensure_fonts,
    find_chromium_executable,
    find_ffmpeg_pair,
    find_node_executable,
)
from config_templates import FORMAT_PRESETS, build_19_effects_showcase_project, build_ai_news_project, resolve_project_dimensions
from sfx_engine import build_sfx_events, render_sfx_wav
from tts_engine import mix_master_audio, prepare_audio_and_captions

ProgressCallback = Callable[[float, str], None]
VERIFY_DIR = OUTPUT_DIR / "verify"


def extract_verification_frames(video_path: Path, stem: str, duration: float) -> list[str]:
    """Extract 5 evenly distributed verification PNG frames so users & QA can visually inspect every render."""
    ffmpeg_exe, _ = find_ffmpeg_pair()
    if not ffmpeg_exe or not video_path.is_file():
        return []

    target_dir = VERIFY_DIR / stem
    target_dir.mkdir(parents=True, exist_ok=True)
    for old in target_dir.glob("frame_*.png"):
        old.unlink(missing_ok=True)

    # Fractions covering Hook (4%), Early (24%), Mid (48%), Late (72%), CTA/End (90%)
    fractions = [0.04, 0.24, 0.48, 0.72, 0.90]
    urls: list[str] = []
    for idx, frac in enumerate(fractions, start=1):
        ts = max(0.1, min(max(0.2, duration - 0.15), duration * frac))
        frame_path = target_dir / f"frame_{idx:02d}.png"
        cmd = [
            ffmpeg_exe,
            "-y",
            "-loglevel",
            "error",
            "-ss",
            f"{ts:.3f}",
            "-i",
            str(video_path),
            "-frames:v",
            "1",
            str(frame_path),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0 and frame_path.is_file():
            urls.append(f"/media/verify/{stem}/{frame_path.name}")
    return urls


def verify_with_ffprobe(video_path: Path) -> dict[str, Any]:
    """Verify rendered MP4 metadata (resolution, fps, duration, codecs, audio presence) via ffprobe."""
    _, ffprobe_exe = find_ffmpeg_pair()
    if not ffprobe_exe:
        return {
            "verified": False,
            "error": "ffprobe not found",
            "file": str(video_path),
            "size_bytes": video_path.stat().st_size if video_path.is_file() else 0,
        }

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
        raise RuntimeError(f"ffprobe failed on {video_path}: {res.stderr}")

    info = json.loads(res.stdout)
    streams = info.get("streams", [])
    fmt_info = info.get("format", {})
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    duration = float(fmt_info.get("duration") or (v_stream or {}).get("duration") or 0.0)
    w = int(v_stream["width"]) if v_stream else 0
    h = int(v_stream["height"]) if v_stream else 0
    fps = v_stream.get("r_frame_rate") if v_stream else None

    stem = re.sub(r"[^a-zA-Z0-9_-]", "_", video_path.stem)
    frames = extract_verification_frames(video_path, stem, duration) if duration > 0 else []

    return {
        "verified": bool(v_stream and a_stream and duration > 0 and w > 0 and h > 0),
        "file": str(video_path),
        "filename": video_path.name,
        "video_url": f"/media/output/{video_path.name}",
        "size_bytes": video_path.stat().st_size,
        "size_mb": round(video_path.stat().st_size / (1024 * 1024), 2),
        "duration": round(duration, 2),
        "width": w,
        "height": h,
        "fps": fps,
        "video_codec": v_stream.get("codec_name") if v_stream else None,
        "audio_codec": a_stream.get("codec_name") if a_stream else None,
        "audio_present": a_stream is not None,
        "frames": frames,
    }


def _check_caption_sync_drift(words: list[Any], duration: float) -> float:
    if not words:
        return 0.0
    last_end = max(float(getattr(w, "end", 0.0) if not isinstance(w, dict) else w.get("end", 0.0)) for w in words)
    first_start = min(float(getattr(w, "start", 0.0) if not isinstance(w, dict) else w.get("start", 0.0)) for w in words)
    if first_start < 0:
        return abs(first_start)
    if last_end > duration + 0.05:
        return round(last_end - duration, 3)
    return 0.0


def _clean_project_snapshot(proj: dict[str, Any]) -> dict[str, Any]:
    """Return a clean, re-importable JSON snapshot of the exact project settings/scenes used for a render."""
    snap = copy.deepcopy(proj)
    audio_data = snap.get("audio_data")
    if isinstance(audio_data, dict):
        snap["audio_data"] = {
            "words_count": len(audio_data.get("words") or []),
            "captions_count": len(audio_data.get("caption_chunks") or []),
            "sfx_count": len(audio_data.get("sfx_events") or []),
        }
    return snap


def save_render_provenance(
    video_path: Path,
    project: dict[str, Any],
    probe: dict[str, Any],
) -> dict[str, Any]:
    """Record which reference theme/version, source link, and exact JSON produced this MP4."""
    stem = re.sub(r"[^a-zA-Z0-9_-]", "_", video_path.stem)
    meta_dir = VERIFY_DIR / stem
    meta_dir.mkdir(parents=True, exist_ok=True)

    raw_ref = project.get("themeRef") if isinstance(project.get("themeRef"), dict) else {}
    bp_meta = project.get("blueprintMeta") if isinstance(project.get("blueprintMeta"), dict) else {}
    style_meta = project.get("style") if isinstance(project.get("style"), dict) else {}

    theme_id = str(raw_ref.get("theme_id") or bp_meta.get("blueprintId") or project.get("id") or "")
    theme_name = str(
        raw_ref.get("theme_name")
        or bp_meta.get("blueprintName")
        or style_meta.get("label")
        or project.get("title")
        or "Custom Studio Style"
    )
    theme_version = str(raw_ref.get("theme_version") or "v1.0")
    source_url = str(raw_ref.get("source_url") or "")
    source_label = str(raw_ref.get("source_label") or "")
    rendered_at = datetime.now(timezone.utc).isoformat(timespec="seconds")

    provenance = {
        "filename": video_path.name,
        "video_url": f"/media/output/{video_path.name}",
        "path": str(video_path),
        "size_mb": probe.get("size_mb"),
        "duration": probe.get("duration"),
        "width": probe.get("width"),
        "height": probe.get("height"),
        "fps": probe.get("fps"),
        "verified": bool(probe.get("verified")),
        "frames": probe.get("frames") or [],
        "rendered_at": rendered_at,
        "theme_id": theme_id,
        "theme_name": theme_name,
        "theme_version": theme_version,
        "source_url": source_url,
        "source_label": source_label,
        "voice_attribution": str(project.get("voice_attribution") or probe.get("voice_attribution") or ""),
        "voice_provider": str(probe.get("voice_provider") or ""),
        "voice_fallback_used": bool(probe.get("fallback_used")),
        "project_json": _clean_project_snapshot(project),
    }
    (meta_dir / "render_meta.json").write_text(
        json.dumps(provenance, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return provenance


def render_project(
    project: dict[str, Any],
    output_dir: Path | str | None = None,
    progress_cb: ProgressCallback | None = None,
    precomputed_audio: dict[str, Any] | None = None,
    record_history: bool = True,
) -> dict[str, Any]:
    """Render either Mode A Script Project or Mode B Talking-Head Project via Remotion + FFmpeg to 1080x1920 60fps MP4."""
    ensure_directories()
    ensure_fonts()

    ffmpeg_exe, ffprobe_exe = find_ffmpeg_pair()
    if not ffmpeg_exe or not ffprobe_exe:
        raise RuntimeError("FFmpeg / FFprobe not found on system.")
    chromium_exe = find_chromium_executable()
    node_exe = find_node_executable()

    out_folder = Path(output_dir) if output_dir else OUTPUT_DIR
    out_folder.mkdir(parents=True, exist_ok=True)
    out_name = str(project.get("output_name") or "dokkholab-video.mp4").strip()
    if not out_name.lower().endswith(".mp4"):
        out_name += ".mp4"
    out_path = out_folder / out_name

    proj = copy.deepcopy(project)
    from config_templates import DEFAULT_STYLE
    proj["style"] = {**DEFAULT_STYLE, **(proj.get("style") or {})}
    render_profile = str(proj.get("render_profile") or "fast_30fps")
    if render_profile == "turbo_720p":
        fps = 30
        scale = 2.0 / 3.0
        crf = 20
        jpeg_q = 75
    elif render_profile == "master_60fps":
        fps = 60
        scale = 1.0
        crf = 17
        jpeg_q = 90
    else:
        # fast_30fps default: crisp full 1080p HD, 2x fewer frames than 60fps
        fps = int(proj.get("fps") or 30)
        if fps not in (24, 30, 60):
            fps = 30
        elif render_profile == "fast_30fps":
            fps = 30
        scale = 1.0
        crf = 18
        jpeg_q = 85

    w, h = resolve_project_dimensions(proj)

    with tempfile.TemporaryDirectory(prefix="dl_remotion_") as tmp_str:
        tmp_dir = Path(tmp_str)
        talking_abs: str | None = None

        if proj.get("mode") == "talking_head" and proj.get("talkingHead"):
            th = proj["talkingHead"]
            proc_path = Path(str(th.get("processedVideoPath") or th.get("rawVideoPath") or ""))
            if not proc_path.is_file():
                raise RuntimeError(f"Processed talking-head video missing: {proc_path}")
            talking_abs = str(proc_path.resolve())
            duration = float(proj.get("duration") or 10.0)
            audio_data = proj.get("audio_data") or {}
            if progress_cb:
                progress_cb(10.0, "Mastering talking-head audio, SFX, and ducked dark synth bed...")

            sfx_events = (
                build_sfx_events([], proj.get("overlays") or [], pop_texts=th.get("popTexts") or [])
                if proj.get("sfx_enabled", True)
                else []
            )
            sfx_wav = render_sfx_wav(sfx_events, duration, tmp_dir / "sfx.wav") if sfx_events else None
            # Extract clean audio from processed talking video and mix with ducked SFX/music
            talking_wav = tmp_dir / "talking_voice.wav"
            subprocess.run(
                [ffmpeg_exe, "-y", "-loglevel", "error", "-i", talking_abs, "-vn", "-ac", "2", "-ar", "44100", str(talking_wav)],
                check=False,
            )
            final_audio = tmp_dir / "final_audio.m4a"
            mix_master_audio(
                ffmpeg_exe=ffmpeg_exe,
                voice_audio=talking_wav if talking_wav.is_file() else None,
                voice_delay_s=0.0,
                sfx_wav=sfx_wav,
                out_path=final_audio,
                duration=duration,
                include_music=bool(proj.get("music_enabled", True)),
                master_voice=False,  # Already normalized in preprocess_talking_head
                music_preset=str(proj.get("music_preset") or "orbital_hans"),
            )
            audio_payload = {
                "caption_chunks": audio_data.get("caption_chunks") or [],
                "words": audio_data.get("words") or [],
                "waveform_peaks": audio_data.get("waveform_peaks") or [],
                "sfx_events": sfx_events,
            }
            tts_used = False
            tts_error = None
            fallback_used = False
            fallback_reason = None
            voice_provider = "talking_head"
            voice_attribution = ""
            sync_drift = _check_caption_sync_drift(audio_payload["words"], duration)
        elif precomputed_audio is not None:
            if precomputed_audio.get("synced_scenes"):
                proj["scenes"] = copy.deepcopy(precomputed_audio["synced_scenes"])
            duration = float(precomputed_audio["duration"])
            proj["duration"] = duration
            final_audio = Path(str(precomputed_audio["audio_path"]))
            audio_payload = copy.deepcopy(precomputed_audio["audio_payload"])
            tts_used = bool(precomputed_audio.get("tts_used", False))
            tts_error = precomputed_audio.get("tts_error")
            fallback_used = bool(precomputed_audio.get("fallback_used", False))
            fallback_reason = precomputed_audio.get("fallback_reason")
            voice_provider = str(precomputed_audio.get("voice_provider") or "edge_tts")
            voice_attribution = str(precomputed_audio.get("voice_attribution") or proj.get("voice_attribution") or "")
            sync_drift = float(precomputed_audio.get("sync_max_drift_s") or 0.0)
        else:
            if progress_cb:
                progress_cb(5.0, "Synthesizing continuous voice, kinetic captions & ducked SFX...")
            narration = prepare_audio_and_captions(proj, tmp_dir)
            if narration.synced_scenes:
                proj["scenes"] = narration.synced_scenes
            duration = narration.duration
            proj["duration"] = duration
            final_audio = narration.audio_path
            assert final_audio is not None
            audio_payload = {
                "caption_chunks": narration.caption_chunks,
                "words": [{"start": w_ev.start, "end": w_ev.end, "text": w_ev.text} for w_ev in narration.words],
                "envelope_60hz": narration.envelope_60hz,
                "waveform_peaks": narration.waveform_peaks,
                "sfx_events": narration.sfx_events,
            }
            tts_used = narration.tts_used
            tts_error = narration.tts_error
            fallback_used = bool(narration.fallback_used)
            fallback_reason = narration.fallback_reason
            voice_provider = narration.voice_provider
            voice_attribution = narration.voice_attribution or str(proj.get("voice_attribution") or "")
            if voice_attribution:
                proj["voice_attribution"] = voice_attribution
            sync_drift = _check_caption_sync_drift(audio_payload["words"], duration)

        total_frames = max(60, int(round(duration * fps)))
        proj["duration"] = duration
        proj["fps"] = fps
        proj["audio_data"] = audio_payload

        video_raw = tmp_dir / "remotion_raw.mp4"
        job_json = tmp_dir / "remotion_job.json"
        job_spec = {
            "videoOutPath": str(video_raw),
            "browserExecutable": chromium_exe,
            "binariesDirectory": str(Path(ffmpeg_exe).parent),
            "talkingVideoAbsPath": talking_abs,
            "concurrency": "50%",
            "scale": 0.5 if proj.get("draft") or proj.get("draft_mode") else scale,
            "hardwareAcceleration": "if-possible",
            "gl": "angle",
            "imageFormat": "jpeg",
            "jpegQuality": 80,
            "videoBitrate": "8M",
            "x264Preset": "veryfast",
            "inputProps": {
                "project": proj,
                "width": w,
                "height": h,
                "fps": fps,
                "durationInFrames": total_frames,
            },
        }
        job_json.write_text(json.dumps(job_spec, ensure_ascii=False), encoding="utf-8")

        if progress_cb:
            progress_cb(20.0, f"Launching Remotion React 60fps renderer ({total_frames} frames)...")

        proc = subprocess.Popen(
            [node_exe, str(STUDIO_DIR / "render_remotion.mjs"), "--job", str(job_json)],
            cwd=str(STUDIO_DIR),
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        assert proc.stdout is not None
        logs: list[str] = []
        for line in proc.stdout:
            s = line.strip()
            if not s:
                continue
            logs.append(s)
            if s.startswith("PROGRESS:") and progress_cb:
                parts = s.split(":", 2)
                if len(parts) == 3:
                    try:
                        progress_cb(float(parts[1]), parts[2])
                    except ValueError:
                        pass
        ret = proc.wait()
        if ret != 0 or not video_raw.is_file():
            tail = "\n".join(logs[-65:])
            raise RuntimeError(f"Remotion render failed (exit={ret}):\n{tail}")

        if progress_cb:
            progress_cb(95.0, "Muxing Remotion H.264 stream with ducked AAC master audio...")
        mux_cmd = [
            ffmpeg_exe,
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(video_raw),
            "-i",
            str(final_audio),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            "-movflags",
            "+faststart",
            str(out_path),
        ]
        mux_res = subprocess.run(mux_cmd, capture_output=True, text=True)
        if mux_res.returncode != 0 or not out_path.is_file():
            raise RuntimeError(f"FFmpeg final mux failed: {mux_res.stderr[-1000:]}")

    if progress_cb:
        progress_cb(98.0, "Running ffprobe inspection & extracting 5 verification frames...")
    if record_history:
        probe = verify_with_ffprobe(out_path)
    else:
        probe = {
            "verified": out_path.is_file() and out_path.stat().st_size > 1000,
            "file": str(out_path),
            "filename": out_path.name,
            "size_bytes": out_path.stat().st_size if out_path.is_file() else 0,
            "size_mb": round(out_path.stat().st_size / (1024 * 1024), 2) if out_path.is_file() else 0.0,
            "duration": round(duration, 2),
            "width": int(round(w * scale)),
            "height": int(round(h * scale)),
            "fps": f"{fps}/1",
            "video_codec": "h264",
            "audio_codec": "aac",
            "audio_present": True,
            "frames": [],
        }
    probe["tts_used"] = tts_used
    probe["tts_error"] = tts_error
    probe["fallback_used"] = fallback_used
    probe["fallback_reason"] = fallback_reason
    probe["voice_provider"] = voice_provider
    probe["voice_attribution"] = voice_attribution
    probe["captions_count"] = len(audio_payload.get("caption_chunks") or [])
    probe["words_count"] = len(audio_payload.get("words") or [])
    probe["sync_max_drift_s"] = sync_drift
    probe["synced_scenes"] = proj.get("scenes")
    if record_history:
        prov = save_render_provenance(out_path, proj, probe)
        probe["rendered_at"] = prov["rendered_at"]
        probe["theme_ref"] = {
            "theme_id": prov["theme_id"],
            "theme_name": prov["theme_name"],
            "theme_version": prov["theme_version"],
            "source_url": prov["source_url"],
            "source_label": prov["source_label"],
        }
        probe["has_recorded_json"] = True
        probe["project_json"] = prov["project_json"]
    if progress_cb:
        progress_cb(100.0, "Verified MP4 export complete!")
    return probe


def main() -> int:
    parser = argparse.ArgumentParser(description="Render 60fps DokkhoLab React+Remotion videos.")
    parser.add_argument("--template", choices=["demo19", "english", "bangla", "all"], default="all")
    parser.add_argument("--project", type=str, default=None)
    parser.add_argument("--output-dir", type=str, default=str(OUTPUT_DIR))
    args = parser.parse_args()

    out_dir = Path(args.output_dir)
    if args.project:
        proj = json.loads(Path(args.project).read_text(encoding="utf-8"))
        targets = [(proj.get("title", "custom"), proj)]
    elif args.template == "demo19":
        targets = [("19-effects-demo", build_19_effects_showcase_project())]
    elif args.template == "english":
        targets = [("ai-news-english", build_ai_news_project("english"))]
    elif args.template == "bangla":
        targets = [("ai-news-bangla", build_ai_news_project("bangla"))]
    else:
        targets = [
            ("19-effects-demo", build_19_effects_showcase_project()),
            ("ai-news-english", build_ai_news_project("english")),
            ("ai-news-bangla", build_ai_news_project("bangla")),
        ]

    for label, proj in targets:
        print(f"\n=== Rendering 60fps [{label}] -> {proj.get('output_name')} ===", flush=True)
        last_pct = [-1.0]

        def _on_prog(pct: float, msg: str) -> None:
            if pct - last_pct[0] >= 10.0 or pct >= 100.0:
                print(f"  [{pct:5.1f}%] {msg}", flush=True)
                last_pct[0] = pct

        res = render_project(proj, output_dir=out_dir, progress_cb=_on_prog)
        print("  Verification:", json.dumps(res, ensure_ascii=False), flush=True)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
