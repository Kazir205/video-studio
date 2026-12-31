"""Flask API & static studio server for DokkhoLab 60fps Remotion Code Motion Studio."""

from __future__ import annotations

import argparse
import copy
import json
import re
import shutil
import tempfile
import threading
import uuid
from pathlib import Path
from typing import Any

from flask import Flask, Response, jsonify, request, send_file, send_from_directory

from bin_utils import (
    ASSETS_SFX_DIR,
    BASE_DIR,
    FONTS_DIR,
    OUTPUT_DIR,
    PROJECTS_DIR,
    SAMPLES_DIR,
    STATIC_STUDIO_DIR,
    THEMES_DIR,
    UPLOADS_DIR,
    VOICES_DIR,
    ensure_directories,
    ensure_fonts,
    find_ffmpeg_pair,
)
from blueprint_library import (
    BLUEPRINT_CATALOG,
    ICON_CATALOG,
    generate_llm_blueprint_bundle,
    import_and_repair_llm_json,
)
from music_engine import MUSIC_PRESETS
from config_templates import (
    CAMERA_RIGS_CATALOG,
    DEFAULT_STYLE,
    EFFECTS_CATALOG,
    FORMAT_PRESETS,
    PLATFORM_EXPORT_SPECS,
    STAGES_CATALOG,
    TRANSITIONS_CATALOG,
    VOICE_PRESETS,
    build_19_effects_showcase_project,
    build_ai_news_project,
    build_bilingual_voice_scripts,
    build_explanatory_project,
    build_variant_template,
    build_whatastory_styles,
    detect_language,
    load_style_presets,
    parse_script_to_project,
    save_style_preset,
)
from render import render_project, verify_with_ffprobe
from worlds_catalog import (
    ALL_61_SLIDE_SPECS,
    POPUP_STYLES_CATALOG,
    build_worlds_directory_json,
)
from sfx_engine import build_sfx_events, ensure_local_sfx_library
from talking_head_engine import generate_mode_b_auto_edit, preprocess_talking_head
from themes_registry import (
    THEME_CATEGORIES,
    create_theme_from_link,
    get_theme,
    instant_link_to_blueprint,
    list_themes,
    mark_theme_used,
    render_theme_sample,
    toggle_theme_favorite,
)
from tts_engine import prepare_audio_and_captions
from voice_clone_engine import (
    CLONE_CACHE_DIR,
    REQUIRED_CONSENT_STATEMENT,
    analyze_voice_sample,
    clone_engine_status,
    create_voice_profile,
    delete_voice_profile,
    list_voice_profiles,
    set_default_voice_profile,
    synthesize_with_local_clone,
)
from whisper_engine import transcribe_audio_with_words

AUDIO_CACHE_DIR = BASE_DIR / ".audio_cache"
VERIFY_DIR = OUTPUT_DIR / "verify"

app = Flask(__name__, static_folder=None)
_jobs: dict[str, dict[str, Any]] = {}
_jobs_lock = threading.Lock()


def _safe_filename(name: str, fallback: str = "upload.bin") -> str:
    clean = re.sub(r"[^a-zA-Z0-9_.-]+", "_", Path(name or fallback).name).strip("._")
    return clean or fallback


def _run_render_job(job_id: str, project: dict[str, Any], output_dir: str) -> None:
    def _on_progress(pct: float, stage: str) -> None:
        with _jobs_lock:
            job = _jobs.get(job_id)
            if job is not None:
                job["progress"] = pct
                job["stage"] = stage

    try:
        tref = project.get("themeRef") if isinstance(project.get("themeRef"), dict) else {}
        if tref.get("theme_id"):
            mark_theme_used(str(tref["theme_id"]))
        res = render_project(project, output_dir=output_dir, progress_cb=_on_progress)
        with _jobs_lock:
            job = _jobs[job_id]
            job["status"] = "completed"
            job["progress"] = 100.0
            job["stage"] = "Verified & Ready"
            job["result"] = res
    except Exception as exc:
        with _jobs_lock:
            job = _jobs[job_id]
            job["status"] = "failed"
            job["stage"] = f"Error: {exc}"
            job["error"] = str(exc)


def _run_batch_job(job_id: str, project: dict[str, Any], output_dir: str) -> None:
    """Batch render same project in both English and Bangla one-click."""
    try:
        base_stem = Path(str(project.get("output_name") or "dokkholab-reel.mp4")).stem
        results: list[dict[str, Any]] = []

        # English & Bangla variants preserving scene structure or smart templates
        en_proj = copy.deepcopy(project)
        en_proj["language"] = "english"
        v_en = en_proj.get("voice")
        if not v_en or (isinstance(v_en, str) and v_en.startswith("bn-")):
            en_proj["voice"] = "en-US-AndrewMultilingualNeural"
        en_proj["output_name"] = f"{base_stem}-english.mp4"

        bn_proj = copy.deepcopy(project)
        bn_proj["language"] = "bangla"
        v_bn = bn_proj.get("voice")
        if not v_bn or (isinstance(v_bn, str) and v_bn.startswith("en-")):
            bn_proj["voice"] = "bn-BD-PradeepNeural"
        bn_proj["output_name"] = f"{base_stem}-bangla.mp4"

        # If source project matches AI news script language, supply matching translated AI news twin when only one script exists
        if project.get("id", "").startswith("template_ai_news_"):
            en_proj = build_ai_news_project("english")
            en_proj["style"] = copy.deepcopy(project.get("style") or en_proj["style"])
            en_proj["output_name"] = f"{base_stem}-english.mp4"
            bn_proj = build_ai_news_project("bangla")
            bn_proj["style"] = copy.deepcopy(project.get("style") or bn_proj["style"])
            bn_proj["output_name"] = f"{base_stem}-bangla.mp4"

        for idx, (label, target_proj) in enumerate([("English", en_proj), ("Bangla", bn_proj)]):
            base_pct = idx * 50.0

            def _prog(p: float, st: str, lbl: str = label, bp: float = base_pct) -> None:
                with _jobs_lock:
                    _jobs[job_id]["progress"] = round(bp + p * 0.5, 1)
                    _jobs[job_id]["stage"] = f"[{lbl}] {st}"

            res = render_project(target_proj, output_dir=output_dir, progress_cb=_prog)
            results.append({"label": label, **res})

        with _jobs_lock:
            _jobs[job_id]["status"] = "completed"
            _jobs[job_id]["progress"] = 100.0
            _jobs[job_id]["stage"] = "Batch EN + BN Complete"
            _jobs[job_id]["result"] = {"batch": results, **results[-1]}
    except Exception as exc:
        with _jobs_lock:
            _jobs[job_id]["status"] = "failed"
            _jobs[job_id]["stage"] = f"Error: {exc}"
            _jobs[job_id]["error"] = str(exc)


def _run_platforms_job(
    job_id: str,
    project: dict[str, Any],
    platforms: list[str],
    output_dir: str,
) -> None:
    """Render ready-to-upload MP4 files tailored for YouTube, Instagram & Facebook (sharing audio synthesis once)."""
    try:
        spec_map = {s["id"]: s for s in PLATFORM_EXPORT_SPECS}
        chosen = [spec_map[pid] for pid in platforms if pid in spec_map]
        if not chosen:
            chosen = [spec_map["youtube_landscape"], spec_map["instagram_reels"], spec_map["facebook_feed"]]

        base_stem = Path(str(project.get("output_name") or project.get("title") or "dokkholab-video")).stem
        base_stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", base_stem).strip("-") or "dokkholab-video"
        results: list[dict[str, Any]] = []

        with tempfile.TemporaryDirectory(prefix="dl_platforms_") as shared_tmp_str:
            shared_tmp = Path(shared_tmp_str)
            precomputed: dict[str, Any] | None = None
            base_proj = copy.deepcopy(project)
            base_proj["style"] = {**DEFAULT_STYLE, **(base_proj.get("style") or {})}

            if base_proj.get("mode") != "talking_head":
                with _jobs_lock:
                    _jobs[job_id]["progress"] = 4.0
                    _jobs[job_id]["stage"] = "Synthesizing continuous voice, captions & music once for all platforms..."
                narration = prepare_audio_and_captions(base_proj, shared_tmp)
                audio_payload = {
                    "caption_chunks": narration.caption_chunks,
                    "words": [{"start": w_ev.start, "end": w_ev.end, "text": w_ev.text} for w_ev in narration.words],
                    "envelope_60hz": narration.envelope_60hz,
                    "waveform_peaks": narration.waveform_peaks,
                    "sfx_events": narration.sfx_events,
                }
                from render import _check_caption_sync_drift
                precomputed = {
                    "audio_path": str(narration.audio_path),
                    "duration": narration.duration,
                    "audio_payload": audio_payload,
                    "synced_scenes": narration.synced_scenes,
                    "tts_used": narration.tts_used,
                    "tts_error": narration.tts_error,
                    "sync_max_drift_s": _check_caption_sync_drift(audio_payload["words"], narration.duration),
                }

            total_p = len(chosen)
            for idx, spec in enumerate(chosen):
                p_proj = copy.deepcopy(base_proj)
                p_proj["format"] = spec["format"]
                p_proj.pop("customWidth", None)
                p_proj.pop("customHeight", None)
                p_proj["output_name"] = f"{base_stem}-{spec['suffix']}.mp4"
                p_proj.setdefault("style", {})
                p_proj["style"]["caption_bottom_px"] = spec["caption_bottom_px"]
                if precomputed and precomputed.get("synced_scenes"):
                    p_proj["scenes"] = copy.deepcopy(precomputed["synced_scenes"])
                    p_proj["duration"] = precomputed["duration"]

                base_pct = (idx / max(1, total_p)) * 100.0
                span_pct = 100.0 / max(1, total_p)

                def _prog(p: float, st: str, lbl: str = spec["label"], n: int = idx + 1, tot: int = total_p, bp: float = base_pct, sp: float = span_pct) -> None:
                    with _jobs_lock:
                        _jobs[job_id]["progress"] = round(min(99.5, bp + (p / 100.0) * sp), 1)
                        _jobs[job_id]["stage"] = f"[{n}/{tot} · {lbl}] {st}"

                res = render_project(p_proj, output_dir=output_dir, progress_cb=_prog, precomputed_audio=precomputed)
                results.append(
                    {
                        "platform": spec["id"],
                        "platform_label": spec["label"],
                        "format": spec["format"],
                        **res,
                    }
                )

        with _jobs_lock:
            _jobs[job_id]["status"] = "completed"
            _jobs[job_id]["progress"] = 100.0
            _jobs[job_id]["stage"] = f"Ready for {', '.join(s['platform'] for s in chosen)} ({len(results)} MP4s)"
            _jobs[job_id]["result"] = {"platforms": results, **results[-1]}
    except Exception as exc:
        with _jobs_lock:
            _jobs[job_id]["status"] = "failed"
            _jobs[job_id]["stage"] = f"Error: {exc}"
            _jobs[job_id]["error"] = str(exc)


@app.route("/")
def index() -> Response:
    idx_file = STATIC_STUDIO_DIR / "index.html"
    if idx_file.is_file():
        return send_file(str(idx_file))
    return Response(
        "<h2>DokkhoLab Studio bundle missing</h2><p>Run <code>npm run build</code> inside <code>video-studio/studio</code>.</p>",
        status=500,
        mimetype="text/html",
    )


@app.route("/assets/<path:filename>")
def serve_studio_assets(filename: str) -> Response:
    return send_from_directory(str(STATIC_STUDIO_DIR / "assets"), filename)


@app.route("/fonts/<path:filename>")
def serve_font(filename: str) -> Response:
    return send_from_directory(str(FONTS_DIR), Path(filename).name)


@app.route("/media/<kind>/<path:filename>")
def serve_media(kind: str, filename: str) -> Response:
    if kind == "output":
        return send_from_directory(str(OUTPUT_DIR), Path(filename).name, conditional=True)
    if kind == "uploads":
        return send_from_directory(str(UPLOADS_DIR), Path(filename).name, conditional=True)
    if kind == "audio":
        return send_from_directory(str(AUDIO_CACHE_DIR), Path(filename).name, conditional=True)
    if kind == "sfx":
        return send_from_directory(str(ASSETS_SFX_DIR), Path(filename).name, conditional=True)
    if kind == "samples":
        return send_from_directory(str(SAMPLES_DIR), Path(filename).name, conditional=True)
    if kind == "voices":
        safe_v = (VOICES_DIR / filename).resolve()
        if str(safe_v).startswith(str(VOICES_DIR.resolve())) and safe_v.is_file():
            return send_file(str(safe_v), conditional=True)
    if kind == "voice-preview":
        return send_from_directory(str(CLONE_CACHE_DIR), Path(filename).name, conditional=True)
    if kind == "verify":
        safe = (VERIFY_DIR / filename).resolve()
        if str(safe).startswith(str(VERIFY_DIR.resolve())) and safe.is_file():
            return send_file(str(safe), conditional=True)
    return jsonify({"error": "Media not found"}), 404


@app.route("/api/meta", methods=["GET"])
def api_meta() -> Response:
    ensure_directories()
    ensure_local_sfx_library()
    saved_projects = sorted(p.name for p in PROJECTS_DIR.glob("*.json"))
    presets = load_style_presets()

    recent_renders: list[dict[str, Any]] = []
    for mp4 in sorted(OUTPUT_DIR.glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True)[:24]:
        stem = re.sub(r"[^a-zA-Z0-9_-]", "_", mp4.stem)
        vdir = VERIFY_DIR / stem
        frames = (
            [f"/media/verify/{stem}/{fp.name}" for fp in sorted(vdir.glob("frame_*.png"))]
            if vdir.is_dir()
            else []
        )
        rmeta_file = vdir / "render_meta.json"
        rmeta: dict[str, Any] = {}
        if rmeta_file.is_file():
            try:
                rmeta = json.loads(rmeta_file.read_text(encoding="utf-8"))
            except Exception:
                rmeta = {}
        recent_renders.append(
            {
                "filename": mp4.name,
                "path": str(mp4),
                "video_url": f"/media/output/{mp4.name}",
                "size_mb": round(mp4.stat().st_size / (1024 * 1024), 2),
                "mtime": round(mp4.stat().st_mtime),
                "frames": frames,
                "theme_id": rmeta.get("theme_id", ""),
                "theme_name": rmeta.get("theme_name", ""),
                "theme_version": rmeta.get("theme_version", ""),
                "source_url": rmeta.get("source_url", ""),
                "source_label": rmeta.get("source_label", ""),
                "rendered_at": rmeta.get("rendered_at", ""),
                "has_recorded_json": bool(rmeta.get("project_json")),
            }
        )

    return jsonify(
        {
            "formats": [{"id": k, "label": f"{k} ({w}x{h})"} for k, (w, h) in FORMAT_PRESETS.items()],
            "platform_presets": PLATFORM_EXPORT_SPECS,
            "effects": EFFECTS_CATALOG,
            "slide_specs": ALL_61_SLIDE_SPECS,
            "popup_styles": POPUP_STYLES_CATALOG,
            "stages": STAGES_CATALOG,
            "transitions": TRANSITIONS_CATALOG,
            "camera_rigs": CAMERA_RIGS_CATALOG,
            "icons": ICON_CATALOG,
            "blueprints_count": len(BLUEPRINT_CATALOG),
            "voices": VOICE_PRESETS,
            "voice_profiles": list_voice_profiles(),
            "voice_clone_status": clone_engine_status(),
            "music_presets": MUSIC_PRESETS,
            "presets": presets,
            "themes": list_themes(),
            "theme_categories": THEME_CATEGORIES,
            "default_output_dir": str(OUTPUT_DIR),
            "saved_projects": saved_projects,
            "recent_renders": recent_renders,
            "whatastory_styles": build_whatastory_styles(),
            "templates": {
                "demo_34_variations": build_19_effects_showcase_project(),
                "demo_19_effects": build_19_effects_showcase_project(),
                "ai_news_english": build_ai_news_project("english"),
                "ai_news_bangla": build_ai_news_project("bangla"),
                "saas_light_16x9": build_variant_template("saas_light_16x9"),
                "editorial_mag_4x5": build_variant_template("editorial_mag_4x5"),
                "dev_terminal_16x9": build_variant_template("dev_terminal_16x9"),
            },
        }
    )


@app.route("/api/parse", methods=["POST"])
def api_parse() -> Response:
    payload = request.get_json(force=True) or {}
    raw_text = str(payload.get("raw_text") or "")
    title = str(payload.get("title") or "Dynamic Multi-Style Motion Reel")
    lang_override = payload.get("language")
    style = payload.get("style")
    fmt = str(payload.get("format") or "9:16")
    custom_w = payload.get("customWidth") or payload.get("custom_width")
    custom_h = payload.get("customHeight") or payload.get("custom_height")
    lang = detect_language(raw_text)
    project = parse_script_to_project(raw_text, title=title, lang_override=lang_override, style=style, fmt=fmt)
    if custom_w and custom_h:
        project["customWidth"] = int(custom_w)
        project["customHeight"] = int(custom_h)
    return jsonify({"detected_language": lang, "project": project})


@app.route("/api/build-explanatory", methods=["POST"])
def api_build_explanatory() -> Response:
    """Build or scale a theme-matched explanatory video storyboard for Auto, 1, 2, 3, 5, or 10 minutes."""
    payload = request.get_json(force=True) or {}
    raw_text = str(payload.get("raw_text") or "")
    title = str(payload.get("title") or "Explanatory Video")
    duration_minutes = float(payload.get("duration_minutes") or 0.0)
    lang_override = payload.get("language")
    style = payload.get("style")
    fmt = str(payload.get("format") or "16:9")
    voice = str(payload.get("voice") or "")
    music_preset = str(payload.get("music_preset") or "")
    custom_w = payload.get("customWidth") or payload.get("custom_width")
    custom_h = payload.get("customHeight") or payload.get("custom_height")
    theme_ref = payload.get("themeRef")
    theme_id = str(payload.get("theme_id") or (theme_ref.get("theme_id") if isinstance(theme_ref, dict) else "") or "")
    preferred_effects: list[str] | None = None
    if theme_id:
        t_entry = get_theme(theme_id)
        if t_entry:
            preferred_effects = list((t_entry.get("extracted_rules") or {}).get("motion", {}).get("effects_used") or [])
            if not style:
                style = copy.deepcopy(t_entry["blueprint_json"].get("style"))
            if not theme_ref:
                theme_ref = t_entry["blueprint_json"].get("themeRef")
    project = build_explanatory_project(
        raw_text,
        title=title,
        duration_minutes=duration_minutes,
        lang_override=str(lang_override) if lang_override else None,
        style=style,
        fmt=fmt,
        voice=voice,
        music_preset=music_preset,
        preferred_effects=preferred_effects,
        theme_ref=theme_ref if isinstance(theme_ref, dict) else None,
        theme_id=theme_id,
    )
    if custom_w and custom_h:
        project["customWidth"] = int(custom_w)
        project["customHeight"] = int(custom_h)
    return jsonify({"project": project})


@app.route("/api/teleprompter-script", methods=["POST"])
def api_teleprompter_script() -> Response:
    """Generate duration-matched English & Bangla voiceover scripts per scene for manual recording."""
    payload = request.get_json(force=True) or {}
    project = payload.get("project")
    if not isinstance(project, dict):
        return jsonify({"error": "Invalid project payload"}), 400
    return jsonify(build_bilingual_voice_scripts(project))


@app.route("/api/worlds-catalog", methods=["GET", "POST"])
def api_worlds_catalog() -> Response:
    """Return full AI-ready JSON directory of all 18 video worlds, chrome systems, pop-up styles, and 61 slide designs."""
    payload = request.get_json(silent=True) or {}
    topic = str(payload.get("topic") or request.args.get("topic") or "").strip()
    language = str(payload.get("language") or request.args.get("language") or "auto").strip()
    fmt = str(payload.get("format") or request.args.get("format") or "auto").strip()
    directory = build_worlds_directory_json(
        themes=list_themes(),
        effects=EFFECTS_CATALOG,
        stages=STAGES_CATALOG,
        icons=ICON_CATALOG,
        music_presets=MUSIC_PRESETS,
        voices=VOICE_PRESETS,
        topic=topic,
        language=language,
        fmt=fmt,
    )
    return jsonify(directory)


@app.route("/api/blueprints", methods=["GET"])
def api_blueprints() -> Response:
    """List curated 2,400+ style/theme/animation blueprints for 1-5 min LLM video generation."""
    q = str(request.args.get("q") or "").strip().lower()
    stage = str(request.args.get("stage") or "").strip()
    arch = str(request.args.get("archetype") or "").strip()
    items = BLUEPRINT_CATALOG
    if stage:
        items = [b for b in items if b["stageStyle"] == stage]
    if arch:
        items = [b for b in items if b["archetype"] == arch]
    if q:
        items = [b for b in items if q in b["name"].lower() or q in b["desc"].lower()]
    return jsonify({"total": len(BLUEPRINT_CATALOG), "blueprints": items, "icons": ICON_CATALOG})


@app.route("/api/blueprint/export", methods=["POST"])
def api_blueprint_export() -> Response:
    """Export theme JSON skeleton + strict Master AI Prompt with icons, charts, subtitle styles & imageQuery slots."""
    payload = request.get_json(force=True) or {}
    bp_id = str(payload.get("blueprint_id") or "")
    mins = float(payload.get("duration_minutes") or 2.0)
    fmt = str(payload.get("format") or "9:16")
    lang_mode = str(payload.get("language_mode") or "english")
    topic = str(payload.get("topic") or "")
    allow_mix = bool(payload.get("allow_stage_mix", True))
    cap_style = str(payload.get("caption_style") or "")
    cap_anim = str(payload.get("caption_animation") or "")
    prompt_prof = str(payload.get("prompt_profile") or "standard")
    music_pres = str(payload.get("music_preset") or "orbital_hans")
    bundle = generate_llm_blueprint_bundle(
        blueprint_id=bp_id,
        duration_minutes=mins,
        fmt=fmt,
        language_mode=lang_mode,
        topic=topic,
        allow_stage_mix=allow_mix,
        caption_style=cap_style,
        caption_animation=cap_anim,
        prompt_profile=prompt_prof,
        music_preset=music_pres,
    )
    return jsonify(bundle)


@app.route("/api/blueprint/import", methods=["POST"])
def api_blueprint_import() -> Response:
    """Validate/repair external LLM JSON (incl. markdown fences), resolve images/icons, and return ready project."""
    payload = request.get_json(force=True) or {}
    raw_json = payload.get("raw_json")
    if raw_json is None:
        raw_json = payload.get("project")
    if raw_json is None:
        return jsonify({"error": "No JSON provided"}), 400
    fmt_override = payload.get("format")
    resolve_media = bool(payload.get("resolve_media", True))
    try:
        project, report = import_and_repair_llm_json(
            raw_json,
            format_override=str(fmt_override) if fmt_override else None,
            resolve_media=resolve_media,
        )
        return jsonify({"project": project, "report": report})
    except Exception as exc:
        return jsonify({"error": f"Blueprint JSON import error: {exc}"}), 400


@app.route("/api/synthesize", methods=["POST"])
def api_synthesize() -> Response:
    """Synthesize live voice (Edge-TTS or custom audio) + ducked SFX/music + synced timings."""
    payload = request.get_json(force=True) or {}
    project = payload.get("project")
    if not isinstance(project, dict):
        return jsonify({"error": "Invalid project payload"}), 400

    AUDIO_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    audio_id = uuid.uuid4().hex[:12]
    out_audio = AUDIO_CACHE_DIR / f"{audio_id}.m4a"

    with tempfile.TemporaryDirectory(prefix="dl_synth_") as tmp_str:
        narration = prepare_audio_and_captions(project, Path(tmp_str))
        if narration.audio_path and narration.audio_path.is_file():
            shutil.copyfile(narration.audio_path, out_audio)

    cached = sorted(AUDIO_CACHE_DIR.glob("*.m4a"), key=lambda p: p.stat().st_mtime)
    for old in cached[:-16]:
        old.unlink(missing_ok=True)

    return jsonify(
        {
            "audio_url": f"/media/audio/{audio_id}.m4a",
            "duration": round(narration.duration, 3),
            "tts_used": narration.tts_used,
            "tts_error": narration.tts_error,
            "fallback_used": bool(narration.fallback_used),
            "fallback_reason": narration.fallback_reason,
            "voice_provider": narration.voice_provider,
            "voice_attribution": narration.voice_attribution,
            "synced_scenes": narration.synced_scenes,
            "audio_data": {
                "caption_chunks": narration.caption_chunks,
                "words": [{"start": w.start, "end": w.end, "text": w.text} for w in narration.words],
                "envelope_60hz": narration.envelope_60hz,
                "waveform_peaks": narration.waveform_peaks,
                "sfx_events": narration.sfx_events,
            },
        }
    )


@app.route("/api/upload-voice", methods=["POST"])
def api_upload_voice() -> Response:
    """Upload user's recorded voiceover for Mode A, transcribe with Whisper, and return path."""
    f = request.files.get("file")
    if not f:
        return jsonify({"error": "No voice file provided"}), 400
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex[:8]}_{_safe_filename(f.filename or 'voice.mp3', 'voice.mp3')}"
    dest = UPLOADS_DIR / name
    f.save(str(dest))

    lang_hint = request.form.get("language")
    tx = transcribe_audio_with_words(dest, language_hint=lang_hint)
    return jsonify(
        {
            "path": str(dest),
            "url": f"/media/uploads/{name}",
            "filename": f.filename or name,
            "transcript": tx,
        }
    )


@app.route("/api/upload-media", methods=["POST"])
def api_upload_media() -> Response:
    """Upload custom image/video B-roll or phone screen screenshot for any scene effect."""
    f = request.files.get("file")
    if not f:
        return jsonify({"error": "No media file provided"}), 400
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex[:8]}_{_safe_filename(f.filename or 'media.png', 'media.png')}"
    dest = UPLOADS_DIR / name
    f.save(str(dest))
    return jsonify({"path": str(dest), "url": f"/media/uploads/{name}", "filename": name})


@app.route("/api/mode-b/process", methods=["POST"])
def api_mode_b_process() -> Response:
    """Upload talking-head phone video -> cleanup/trim -> background mode -> Whisper -> auto-edit project."""
    f = request.files.get("file")
    if not f:
        return jsonify({"error": "No video file provided"}), 400
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    raw_name = f"raw_{uuid.uuid4().hex[:8]}_{_safe_filename(f.filename or 'talking.mp4', 'talking.mp4')}"
    raw_path = UPLOADS_DIR / raw_name
    f.save(str(raw_path))

    bg_mode = str(request.form.get("background_mode") or "keep")
    trim_silence = str(request.form.get("trim_silence") or "true").lower() == "true"
    cleanup_audio = str(request.form.get("cleanup_audio") or "true").lower() == "true"
    lang_hint = str(request.form.get("language_hint") or "auto")
    fmt = str(request.form.get("format") or "9:16")
    raw_cw = request.form.get("custom_width")
    raw_ch = request.form.get("custom_height")
    custom_w = int(raw_cw) if raw_cw and str(raw_cw).isdigit() else None
    custom_h = int(raw_ch) if raw_ch and str(raw_ch).isdigit() else None
    anim_style = str(request.form.get("animation_style") or "smart_mix")
    presenter_pip = str(request.form.get("presenter_pip") or "true").lower() == "true"
    auto_pop_text = str(request.form.get("auto_pop_text") or "true").lower() == "true"
    speaker_tag = str(request.form.get("speaker_tag") or "").strip()
    raw_kw = str(request.form.get("focus_keywords") or "")
    focus_keywords = [k.strip() for k in re.split(r"[,;\n]+", raw_kw) if k.strip()]
    style_raw = request.form.get("style")
    style = json.loads(style_raw) if style_raw else None

    proc_dir = UPLOADS_DIR / f"proc_{uuid.uuid4().hex[:8]}"
    proc_dir.mkdir(parents=True, exist_ok=True)

    prep = preprocess_talking_head(
        raw_video_path=raw_path,
        work_dir=proc_dir,
        background_mode=bg_mode,
        trim_silence=trim_silence,
        cleanup_audio=cleanup_audio,
        style=style,
        fmt=fmt,
        custom_width=custom_w,
        custom_height=custom_h,
    )
    proc_video: Path = prep["processed_video"]
    # Move processed MP4 cleanly to top uploads directory so /media/uploads/<file> serves it directly
    final_proc_name = f"proc_{uuid.uuid4().hex[:8]}_{proc_video.name}"
    final_proc_path = UPLOADS_DIR / final_proc_name
    shutil.move(str(proc_video), str(final_proc_path))
    shutil.rmtree(proc_dir, ignore_errors=True)

    tx = transcribe_audio_with_words(
        final_proc_path,
        language_hint=None if lang_hint == "auto" else lang_hint,
    )
    duration = float(prep["duration"] or tx.get("duration") or 10.0)
    plan = generate_mode_b_auto_edit(
        tx["words"],
        tx["sentences"],
        duration,
        animation_style=anim_style,
        focus_keywords=focus_keywords,
        style=style,
        resolve_media=True,
        presenter_pip=presenter_pip,
        auto_pop_text=auto_pop_text,
        speaker_tag=speaker_tag,
    )
    tagged_words = plan.get("words") or tx["words"]

    ffmpeg_exe, _ = find_ffmpeg_pair()
    from tts_engine import _extract_audio_envelopes
    peaks: list[float] = []
    if ffmpeg_exe:
        with tempfile.TemporaryDirectory() as td:
            _, peaks = _extract_audio_envelopes(ffmpeg_exe, final_proc_path, duration, Path(td))

    return jsonify(
        {
            "duration": duration,
            "format": fmt,
            "language": tx["language"],
            "talkingHead": {
                "rawVideoPath": str(raw_path),
                "rawVideoUrl": f"/media/uploads/{raw_name}",
                "processedVideoPath": str(final_proc_path),
                "processedVideoUrl": f"/media/uploads/{final_proc_name}",
                "backgroundMode": bg_mode,
                "trimSilence": trim_silence,
                "cleanupAudio": cleanup_audio,
                "languageHint": lang_hint,
                "format": fmt,
                "animationStyle": anim_style,
                "presenterPip": presenter_pip,
                "autoPopText": auto_pop_text,
                "speakerTag": speaker_tag,
                "focusKeywords": focus_keywords,
                "trackedKeywords": plan.get("trackedKeywords") or [],
                "popTexts": plan.get("popTexts") or [],
                "transcriptText": tx["text"],
                "words": tagged_words,
                "sentences": tx["sentences"],
                "cameraMoves": plan["cameraMoves"],
            },
            "overlays": plan["overlays"],
            "audio_data": {
                "caption_chunks": plan["caption_chunks"],
                "words": tagged_words,
                "waveform_peaks": peaks,
                "sfx_events": build_sfx_events([], plan["overlays"], pop_texts=plan.get("popTexts") or []),
            },
        }
    )


@app.route("/api/mode-b/reprocess", methods=["POST"])
def api_mode_b_reprocess() -> Response:
    """Regenerate auto-edit preserving manual/locked blocks, OR re-render background mode on existing raw video."""
    payload = request.get_json(force=True) or {}
    th = payload.get("talkingHead") or {}
    action = str(payload.get("action") or "regenerate_overlays")
    anim_style = str(th.get("animationStyle") or payload.get("animation_style") or "smart_mix")
    presenter_pip = bool(th.get("presenterPip", payload.get("presenter_pip", True)))
    auto_pop_text = bool(th.get("autoPopText", payload.get("auto_pop_text", True)))
    speaker_tag = str(th.get("speakerTag") or payload.get("speaker_tag") or "").strip()
    focus_keywords = th.get("focusKeywords") or payload.get("focus_keywords") or []
    fmt = str(th.get("format") or payload.get("format") or "9:16")
    custom_w = th.get("customWidth") or payload.get("customWidth")
    custom_h = th.get("customHeight") or payload.get("customHeight")
    custom_w_int = int(custom_w) if custom_w else None
    custom_h_int = int(custom_h) if custom_h else None
    style = payload.get("style")

    if action == "reprocess_video":
        raw_path = Path(str(th.get("rawVideoPath") or ""))
        if not raw_path.is_file():
            return jsonify({"error": "Raw video not found"}), 404
        bg_mode = str(th.get("backgroundMode") or "keep")
        trim_silence = bool(th.get("trimSilence", True))
        cleanup_audio = bool(th.get("cleanupAudio", True))
        lang_hint = str(th.get("languageHint") or "auto")

        proc_dir = UPLOADS_DIR / f"reproc_{uuid.uuid4().hex[:8]}"
        proc_dir.mkdir(parents=True, exist_ok=True)
        prep = preprocess_talking_head(
            raw_video_path=raw_path,
            work_dir=proc_dir,
            background_mode=bg_mode,
            trim_silence=trim_silence,
            cleanup_audio=cleanup_audio,
            style=style,
            fmt=fmt,
            custom_width=custom_w_int,
            custom_height=custom_h_int,
        )
        proc_video: Path = prep["processed_video"]
        final_proc_name = f"proc_{uuid.uuid4().hex[:8]}_{proc_video.name}"
        final_proc_path = UPLOADS_DIR / final_proc_name
        shutil.move(str(proc_video), str(final_proc_path))
        shutil.rmtree(proc_dir, ignore_errors=True)

        tx = transcribe_audio_with_words(
            final_proc_path,
            language_hint=None if lang_hint == "auto" else lang_hint,
        )
        duration = float(prep["duration"] or tx.get("duration") or 10.0)
        plan = generate_mode_b_auto_edit(
            tx["words"],
            tx["sentences"],
            duration,
            existing_overlays=payload.get("overlays") or [],
            animation_style=anim_style,
            focus_keywords=focus_keywords,
            style=style,
            resolve_media=True,
            presenter_pip=presenter_pip,
            auto_pop_text=auto_pop_text,
            speaker_tag=speaker_tag,
        )
        tagged_words = plan.get("words") or tx["words"]
        return jsonify(
            {
                "duration": duration,
                "format": fmt,
                "language": tx["language"],
                "talkingHead": {
                    **th,
                    "format": fmt,
                    "animationStyle": anim_style,
                    "presenterPip": presenter_pip,
                    "autoPopText": auto_pop_text,
                    "speakerTag": speaker_tag,
                    "focusKeywords": focus_keywords,
                    "trackedKeywords": plan.get("trackedKeywords") or [],
                    "popTexts": plan.get("popTexts") or [],
                    "processedVideoPath": str(final_proc_path),
                    "processedVideoUrl": f"/media/uploads/{final_proc_name}",
                    "transcriptText": tx["text"],
                    "words": tagged_words,
                    "sentences": tx["sentences"],
                    "cameraMoves": plan["cameraMoves"],
                },
                "overlays": plan["overlays"],
                "audio_data": {
                    "caption_chunks": plan["caption_chunks"],
                    "words": tagged_words,
                    "sfx_events": build_sfx_events([], plan["overlays"], pop_texts=plan.get("popTexts") or []),
                },
            }
        )

    # Fast action: regenerate automated overlays & camera moves preserving manual/locked blocks
    duration = float(payload.get("duration") or 15.0)
    words = th.get("words") or []
    sentences = th.get("sentences") or []
    plan = generate_mode_b_auto_edit(
        words,
        sentences,
        duration,
        existing_overlays=payload.get("overlays") or [],
        animation_style=anim_style,
        focus_keywords=focus_keywords,
        style=style,
        resolve_media=True,
        presenter_pip=presenter_pip,
        auto_pop_text=auto_pop_text,
        speaker_tag=speaker_tag,
    )
    tagged_words = plan.get("words") or words
    return jsonify(
        {
            "overlays": plan["overlays"],
            "trackedKeywords": plan.get("trackedKeywords") or [],
            "popTexts": plan.get("popTexts") or [],
            "cameraMoves": plan["cameraMoves"],
            "words": tagged_words,
            "audio_data": {
                "caption_chunks": plan["caption_chunks"],
                "words": tagged_words,
                "sfx_events": build_sfx_events([], plan["overlays"], pop_texts=plan.get("popTexts") or []),
            },
        }
    )


@app.route("/api/render", methods=["POST"])
def api_render() -> Response:
    payload = request.get_json(force=True) or {}
    project = payload.get("project")
    output_dir = str(payload.get("output_dir") or OUTPUT_DIR).strip() or str(OUTPUT_DIR)
    if not isinstance(project, dict):
        return jsonify({"error": "Invalid project payload"}), 400

    job_id = uuid.uuid4().hex[:10]
    with _jobs_lock:
        _jobs[job_id] = {
            "job_id": job_id,
            "status": "running",
            "progress": 0.0,
            "stage": "Queued...",
            "result": None,
            "error": None,
        }
    t = threading.Thread(target=_run_render_job, args=(job_id, project, output_dir), daemon=True)
    t.start()
    return jsonify({"job_id": job_id})


@app.route("/api/render-batch", methods=["POST"])
def api_render_batch() -> Response:
    """One-click batch render generating both English and Bangla MP4 outputs."""
    payload = request.get_json(force=True) or {}
    project = payload.get("project")
    output_dir = str(payload.get("output_dir") or OUTPUT_DIR).strip() or str(OUTPUT_DIR)
    if not isinstance(project, dict):
        return jsonify({"error": "Invalid project payload"}), 400

    job_id = uuid.uuid4().hex[:10]
    with _jobs_lock:
        _jobs[job_id] = {
            "job_id": job_id,
            "status": "running",
            "progress": 0.0,
            "stage": "Starting EN + BN batch...",
            "result": None,
            "error": None,
        }
    t = threading.Thread(target=_run_batch_job, args=(job_id, project, output_dir), daemon=True)
    t.start()
    return jsonify({"job_id": job_id})


@app.route("/api/render-platforms", methods=["POST"])
def api_render_platforms() -> Response:
    """One-click export tailored MP4 files for YouTube (16:9 / Shorts), Instagram (Reels/4:5), and Facebook (4:5/Reels)."""
    payload = request.get_json(force=True) or {}
    project = payload.get("project")
    platforms = payload.get("platforms") or ["youtube_landscape", "instagram_reels", "facebook_feed"]
    output_dir = str(payload.get("output_dir") or OUTPUT_DIR).strip() or str(OUTPUT_DIR)
    if not isinstance(project, dict):
        return jsonify({"error": "Invalid project payload"}), 400
    if not isinstance(platforms, list) or not platforms:
        platforms = ["youtube_landscape", "instagram_reels", "facebook_feed"]

    job_id = uuid.uuid4().hex[:10]
    with _jobs_lock:
        _jobs[job_id] = {
            "job_id": job_id,
            "status": "running",
            "progress": 0.0,
            "stage": "Preparing YouTube + Instagram + Facebook export...",
            "result": None,
            "error": None,
        }
    t = threading.Thread(target=_run_platforms_job, args=(job_id, project, platforms, output_dir), daemon=True)
    t.start()
    return jsonify({"job_id": job_id})


@app.route("/api/jobs/<job_id>", methods=["GET"])
def api_job_status(job_id: str) -> Response:
    with _jobs_lock:
        job = _jobs.get(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404
    return jsonify(job)


@app.route("/api/verify-file", methods=["POST"])
def api_verify_file() -> Response:
    payload = request.get_json(force=True) or {}
    raw_path = str(payload.get("path") or "")
    p = Path(raw_path).resolve()
    if not p.is_file():
        return jsonify({"error": "MP4 file not found"}), 404
    return jsonify(verify_with_ffprobe(p))


@app.route("/api/presets/save", methods=["POST"])
def api_save_preset() -> Response:
    payload = request.get_json(force=True) or {}
    preset = payload.get("preset")
    if not isinstance(preset, dict):
        return jsonify({"error": "Invalid preset payload"}), 400
    saved = save_style_preset(preset)
    return jsonify({"saved": saved, "presets": load_style_presets()})


@app.route("/api/themes", methods=["GET"])
def api_themes_list() -> Response:
    return jsonify({"themes": list_themes(), "categories": THEME_CATEGORIES})


@app.route("/api/instant-link-analyze", methods=["POST"])
def api_instant_link_analyze() -> Response:
    """Analyze a video link, infer its visual world & 15-30 slide design structure, and return copyable JSON."""
    payload = request.get_json(force=True) or {}
    try:
        res = instant_link_to_blueprint(
            source_url=str(payload.get("source_url") or ""),
            topic_override=str(payload.get("topic_override") or ""),
            style_hint=str(payload.get("style_hint") or ""),
            format_override=str(payload.get("format_override") or ""),
            language_override=str(payload.get("language_override") or ""),
            duration_minutes=float(payload.get("duration_minutes") or 1.0),
            sample_thumbnail_colors=bool(payload.get("sample_thumbnail_colors", True)),
        )
        return jsonify(res)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400


@app.route("/api/themes/from-link", methods=["POST"])
def api_themes_from_link() -> Response:
    payload = request.get_json(force=True) or {}
    try:
        created = create_theme_from_link(
            source_url=str(payload.get("source_url") or ""),
            name=str(payload.get("name") or ""),
            version=str(payload.get("version") or "v1.0"),
            category=str(payload.get("category") or "SaaS & Product"),
            base_theme_id=str(payload.get("base_theme_id") or "was_infinity_saas"),
            description=str(payload.get("description") or ""),
            custom_json=payload.get("custom_json"),
            format_override=str(payload.get("format") or ""),
            accent_override=str(payload.get("accent_color") or ""),
            bg_override=str(payload.get("bg_color") or ""),
        )
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400

    render_sample_now = bool(payload.get("render_sample", False))
    job_id = ""
    if render_sample_now:
        job_id = uuid.uuid4().hex[:10]
        with _jobs_lock:
            _jobs[job_id] = {
                "job_id": job_id,
                "status": "running",
                "progress": 10.0,
                "stage": f"Rendering sample for {created['name']}...",
                "result": None,
                "error": None,
            }

        def _run_sample() -> None:
            try:
                res = render_theme_sample(created["id"], fast=True)
                with _jobs_lock:
                    _jobs[job_id]["status"] = "completed"
                    _jobs[job_id]["progress"] = 100.0
                    _jobs[job_id]["stage"] = "Sample ready!"
                    _jobs[job_id]["result"] = res
            except Exception as exc:
                with _jobs_lock:
                    _jobs[job_id]["status"] = "failed"
                    _jobs[job_id]["error"] = str(exc)
                    _jobs[job_id]["stage"] = f"Sample error: {exc}"

        threading.Thread(target=_run_sample, daemon=True).start()

    return jsonify({"theme": created, "themes": list_themes(), "sample_job_id": job_id})


@app.route("/api/themes/<theme_id>/favorite", methods=["POST"])
def api_theme_favorite(theme_id: str) -> Response:
    res = toggle_theme_favorite(theme_id)
    return jsonify({**res, "themes": list_themes()})


@app.route("/api/themes/<theme_id>/use", methods=["POST"])
def api_theme_use(theme_id: str) -> Response:
    mark_theme_used(theme_id)
    return jsonify({"ok": True, "theme": get_theme(theme_id), "themes": list_themes()})


@app.route("/api/themes/<theme_id>/render-sample", methods=["POST"])
def api_theme_render_sample(theme_id: str) -> Response:
    payload = request.get_json(silent=True) or {}
    if payload.get("sync"):
        try:
            res = render_theme_sample(theme_id, fast=True)
            return jsonify({"ok": True, **res, "themes": list_themes()})
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    job_id = uuid.uuid4().hex[:10]
    with _jobs_lock:
        _jobs[job_id] = {
            "job_id": job_id,
            "status": "running",
            "progress": 10.0,
            "stage": f"Rendering theme sample ({theme_id})...",
            "result": None,
            "error": None,
        }

    def _run_sample() -> None:
        try:
            res = render_theme_sample(theme_id, fast=True)
            with _jobs_lock:
                _jobs[job_id]["status"] = "completed"
                _jobs[job_id]["progress"] = 100.0
                _jobs[job_id]["stage"] = "Sample ready!"
                _jobs[job_id]["result"] = res
        except Exception as exc:
            with _jobs_lock:
                _jobs[job_id]["status"] = "failed"
                _jobs[job_id]["error"] = str(exc)
                _jobs[job_id]["stage"] = f"Sample error: {exc}"

    threading.Thread(target=_run_sample, daemon=True).start()
    return jsonify({"job_id": job_id})


# ─── Consent-Gated Local Voice Cloning Routes (Kazi Own Voice Only) ──────────


@app.route("/api/voice-clone/status", methods=["GET"])
def api_voice_clone_status() -> Response:
    return jsonify({**clone_engine_status(), "profiles": list_voice_profiles()})


@app.route("/api/voice-clone/profiles", methods=["GET"])
def api_voice_clone_profiles() -> Response:
    return jsonify({"profiles": list_voice_profiles(), "status": clone_engine_status()})


@app.route("/api/voice-clone/analyze", methods=["POST"])
def api_voice_clone_analyze() -> Response:
    f = request.files.get("file")
    if not f:
        return jsonify({"error": "Bitte eine Audio-Datei (WAV/MP3/WebM) übermitteln."}), 400
    suffix = Path(f.filename or "sample.webm").suffix or ".webm"
    with tempfile.NamedTemporaryFile(prefix="dl_va_", suffix=suffix, delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        f.save(str(tmp_path))
        report = analyze_voice_sample(tmp_path)
        return jsonify({"ok": True, "quality": report})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400
    finally:
        tmp_path.unlink(missing_ok=True)


@app.route("/api/voice-clone/create", methods=["POST"])
def api_voice_clone_create() -> Response:
    consent_raw = request.form.get("consent_confirmed")
    consent_ok = str(consent_raw or "").strip().lower() in ("true", "1", "yes", "on")
    if not consent_ok and request.is_json:
        js = request.get_json(silent=True) or {}
        consent_ok = bool(js.get("consent_confirmed"))
    if not consent_ok:
        return (
            jsonify(
                {
                    "error": f"Einwilligung fehlt: Bitte aktivieren Sie die Checkbox '{REQUIRED_CONSENT_STATEMENT}'.",
                    "code": "CONSENT_REQUIRED",
                }
            ),
            400,
        )

    name = str(request.form.get("name") or (request.get_json(silent=True) or {}).get("name") or "Kazi Own Voice").strip()
    is_test = str(request.form.get("is_test_sample") or (request.get_json(silent=True) or {}).get("is_test_sample") or "").lower() in (
        "true",
        "1",
        "yes",
    )
    set_def = str(request.form.get("set_default") or (request.get_json(silent=True) or {}).get("set_default") or "true").lower() in (
        "true",
        "1",
        "yes",
    )
    consent_stmt = str(request.form.get("consent_statement") or REQUIRED_CONSENT_STATEMENT)

    f = request.files.get("file")
    tmp_path: Path | None = None
    try:
        if f:
            suffix = Path(f.filename or "sample.webm").suffix or ".webm"
            with tempfile.NamedTemporaryFile(prefix="dl_vc_", suffix=suffix, delete=False) as tmp:
                tmp_path = Path(tmp.name)
            f.save(str(tmp_path))
            src_path = tmp_path
            orig_name = f.filename or tmp_path.name
        else:
            raw_path = str((request.get_json(silent=True) or {}).get("sample_path") or "").strip()
            src_path = Path(raw_path)
            orig_name = src_path.name
            if not raw_path or not src_path.is_file():
                return jsonify({"error": "Kein gültiges Stimm-Sample gefunden (WAV/MP3/WebM hochladen oder aufnehmen)."}), 400

        profile = create_voice_profile(
            src_path,
            name=name,
            consent_confirmed=consent_ok,
            consent_statement=consent_stmt,
            set_default=set_def,
            is_test_sample=is_test,
            original_filename=orig_name,
        )
        return jsonify({"ok": True, "profile": profile, "profiles": list_voice_profiles()})
    except PermissionError as exc:
        return jsonify({"error": str(exc), "code": "CONSENT_REQUIRED"}), 400
    except Exception as exc:
        return jsonify({"error": str(exc), "code": "QUALITY_FAILED"}), 400
    finally:
        if tmp_path is not None:
            tmp_path.unlink(missing_ok=True)


@app.route("/api/voice-clone/profile/<profile_id>/default", methods=["POST"])
def api_voice_clone_set_default(profile_id: str) -> Response:
    try:
        updated = set_default_voice_profile(profile_id)
        return jsonify({"ok": True, "profile": updated, "profiles": list_voice_profiles()})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 404


@app.route("/api/voice-clone/profile/<profile_id>", methods=["DELETE"])
def api_voice_clone_delete(profile_id: str) -> Response:
    deleted = delete_voice_profile(profile_id)
    if not deleted:
        return jsonify({"error": "Profile not found"}), 404
    return jsonify({"ok": True, "profiles": list_voice_profiles()})


@app.route("/api/voice-clone/preview", methods=["POST"])
def api_voice_clone_preview() -> Response:
    payload = request.get_json(force=True) or {}
    lang = str(payload.get("language") or "english").strip().lower()
    if lang not in ("english", "bangla"):
        lang = "english"
    default_txt = (
        "আসসালামু আলাইকুম, আমি কাজী। ডকখোল্যাব স্টুডিওতে এখন আমার নিজের সম্মতিতে তৈরি ভয়েস চলছে।"
        if lang == "bangla"
        else "Hello, this is Kazi testing my locally cloned Studio voice with full consent."
    )
    text = str(payload.get("text") or default_txt).strip()
    profile_id = str(payload.get("profile_id") or "").strip() or None
    speed = float(payload.get("speed") or 1.0)
    simulate_fail = bool(payload.get("simulate_failure", False))

    CLONE_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    prev_wav = CLONE_CACHE_DIR / f"prev_{uuid.uuid4().hex[:10]}.wav"
    res = synthesize_with_local_clone(
        text,
        language=lang,
        profile_id=profile_id,
        out_wav=prev_wav,
        speed=speed,
        allow_fallback=True,
        simulate_failure=simulate_fail,
    )
    old_prevs = sorted(CLONE_CACHE_DIR.glob("prev_*.wav"), key=lambda p: p.stat().st_mtime)
    for old in old_prevs[:-20]:
        old.unlink(missing_ok=True)

    return jsonify(
        {
            "ok": True,
            "audio_url": f"/media/voice-preview/{prev_wav.name}",
            "wav_path": str(prev_wav),
            "language": res["language"],
            "provider": res["provider"],
            "model": res["model"],
            "fallback_used": bool(res["fallback_used"]),
            "fallback_reason": res["fallback_reason"],
            "fallback_voice": res["fallback_voice"],
            "attribution": res["attribution"],
            "profile_id": res["profile_id"],
            "profile_name": res["profile_name"],
        }
    )


@app.route("/api/renders/json", methods=["GET"])
def api_render_json() -> Response:
    filename = str(request.args.get("filename") or "").strip()
    if not filename:
        return jsonify({"error": "filename query parameter required"}), 400
    stem = re.sub(r"[^a-zA-Z0-9_-]", "_", Path(filename).stem)
    meta_file = VERIFY_DIR / stem / "render_meta.json"
    if not meta_file.is_file():
        return jsonify({"error": "No recorded provenance JSON found for this render"}), 404
    return jsonify(json.loads(meta_file.read_text(encoding="utf-8")))


@app.route("/api/projects/save", methods=["POST"])
def api_save_project() -> Response:
    PROJECTS_DIR.mkdir(parents=True, exist_ok=True)
    payload = request.get_json(force=True) or {}
    project = payload.get("project")
    filename = str(payload.get("filename") or "project.json").strip()
    safe_name = "".join(c for c in filename if c.isalnum() or c in ("-", "_", ".")) or "project.json"
    if not safe_name.lower().endswith(".json"):
        safe_name += ".json"
    target = PROJECTS_DIR / safe_name
    target.write_text(json.dumps(project, ensure_ascii=False, indent=2), encoding="utf-8")
    return jsonify({"path": str(target), "filename": safe_name, "saved_projects": sorted(p.name for p in PROJECTS_DIR.glob("*.json"))})


@app.route("/api/projects/load", methods=["GET"])
def api_load_project() -> Response:
    name = request.args.get("name", "")
    target = (PROJECTS_DIR / Path(name).name).resolve()
    if not target.is_file():
        return jsonify({"error": "Project not found"}), 404
    return jsonify({"project": json.loads(target.read_text(encoding="utf-8")), "filename": target.name})


@app.route("/api/pick-folder", methods=["POST"])
def api_pick_folder() -> Response:
    initial = str((request.get_json(silent=True) or {}).get("initial") or OUTPUT_DIR)
    try:
        import tkinter as tk
        from tkinter import filedialog

        root = tk.Tk()
        root.withdraw()
        root.attributes("-topmost", True)
        selected = filedialog.askdirectory(initialdir=initial, title="Choose Video Output Folder")
        root.destroy()
        return jsonify({"path": selected or initial, "cancelled": not bool(selected)})
    except Exception as exc:
        return jsonify({"path": initial, "error": str(exc)})


def main() -> int:
    parser = argparse.ArgumentParser(description="Run DokkhoLab Code Motion Video Studio.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=5055)
    args = parser.parse_args()

    ensure_directories()
    ensure_fonts()
    ensure_local_sfx_library()
    print(f"DokkhoLab Code Motion Studio running at http://{args.host}:{args.port}", flush=True)
    app.run(host=args.host, port=args.port, debug=False, threaded=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
