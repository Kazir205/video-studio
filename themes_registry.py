"""Curated & Link-Imported Reference Theme Registry for DokkhoLab Studio (sample-first workflow)."""

from __future__ import annotations

import copy
import json
import re
import subprocess
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from bin_utils import OUTPUT_DIR, SAMPLES_DIR, THEMES_DIR, find_ffmpeg_pair
from config_templates import (
    DEFAULT_STYLE,
    EFFECTS_CATALOG,
    STAGES_CATALOG,
    _make_was_template,
    build_ai_news_project,
    build_variant_template,
    build_whatastory_styles,
)
from worlds_catalog import (
    build_scene_popup,
    build_world_showcase_scenes,
    get_world_profile,
    smart_pick_effect_for_text,
)

USER_STATE_FILE = THEMES_DIR / "user_state.json"
CUSTOM_THEMES_FILE = THEMES_DIR / "custom_themes.json"
VERIFY_DIR = OUTPUT_DIR / "verify"

THEME_CATEGORIES: list[str] = [
    "SaaS & Product",
    "AI & Motion",
    "Data & Bento",
    "News & Reels",
    "Editorial & Code",
]

# Reference source metadata & curation mapping for built-in reference videos
_CURATED_SOURCE_META: dict[str, dict[str, Any]] = {
    "was_infinity_saas": {
        "name": "Infinity · Pastel SaaS Switcher",
        "version": "v1.0",
        "category": "SaaS & Product",
        "featured": True,
        "source_url": "https://www.youtube.com/watch?v=ZK-rNEhJIDs",
        "source_channel": "@whatastory",
        "source_label": "Infinity SaaS Explainer (ZK-rNEhJIDs)",
        "pacing_notes": "Smooth 5.0s beats · SaaS UI board switching with ambient orbs",
        "layout_rule": "Centered macOS workspace card + top integration pills + cursor clicker",
    },
    "was_emerald_core": {
        "name": "Showreel · Emerald Liquid AI Core",
        "version": "v1.0",
        "category": "AI & Motion",
        "featured": True,
        "source_url": "https://www.youtube.com/watch?v=FrX2UHnybRM&t=0s",
        "source_channel": "@whatastory",
        "source_label": "WhatAStory Showreel 0:00 (FrX2UHnybRM)",
        "pacing_notes": "Measured 5.2s beats · Neural core glow + sinusoidal spline reveal",
        "layout_rule": "Dark atmospheric canvas with glowing central sphere & floating badges",
    },
    "was_upsend_bento": {
        "name": "UpSend · Contrast Bento BI",
        "version": "v1.0",
        "category": "Data & Bento",
        "featured": True,
        "source_url": "https://www.youtube.com/watch?v=hAP2QF--2Dg",
        "source_channel": "@whatastory",
        "source_label": "UpSend (hAP2QF--2Dg) & Membrain BI (2yL0LhyxOGk)",
        "pacing_notes": "5.2s analytical beats · White chart tiles contrasted with dark KPI cards",
        "layout_rule": "2-column asymmetric Bento analytics grid + live radial progress donut",
    },
    "was_radar_crm_3d": {
        "name": "Showreel · Midnight Radar 3D CRM",
        "version": "v1.0",
        "category": "Data & Bento",
        "featured": False,
        "source_url": "https://www.youtube.com/watch?v=FrX2UHnybRM&t=39s",
        "source_channel": "@whatastory",
        "source_label": "WhatAStory Showreel 0:39 & 0:51 (FrX2UHnybRM)",
        "pacing_notes": "5.2s data beats · Concentric radar target zoom into 3D tilted CRM panel",
        "layout_rule": "3D perspective tilted dark deck with 3 circular KPI donut meters",
    },
    "was_flike_ai_flow": {
        "name": "Flike · Periwinkle AI Bezier Flow",
        "version": "v1.0",
        "category": "AI & Motion",
        "featured": False,
        "source_url": "https://www.youtube.com/watch?v=PTr5T87ViW4",
        "source_channel": "@whatastory",
        "source_label": "Flike AI Product Video (PTr5T87ViW4)",
        "pacing_notes": "5.0s workflow beats · Multi-color Bezier ribbon linking 3 step medallions",
        "layout_rule": "Periwinkle stage with horizontal 3-node workflow & royal-blue step pills",
    },
    "was_viable_lavender": {
        "name": "Viable · Lavender Orbital Convergence",
        "version": "v1.0",
        "category": "SaaS & Product",
        "featured": False,
        "source_url": "https://www.youtube.com/watch?v=2AWzLDFJXjo",
        "source_channel": "@whatastory",
        "source_label": "Viable AI Video (2AWzLDFJXjo)",
        "pacing_notes": "5.2s story beats · Floating signal discs converging toward central core",
        "layout_rule": "Soft lavender-blush ambient halos with orbital icon satellites",
    },
    "was_fintech_lime_orbit": {
        "name": "Fintech · Dark Teal & Lime Orbit",
        "version": "v1.0",
        "category": "AI & Motion",
        "featured": False,
        "source_url": "https://www.youtube.com/@whatastory",
        "source_channel": "@whatastory",
        "source_label": "WhatAStory Fintech Explainers (@whatastory)",
        "pacing_notes": "5.0s punchy fintech beats · Bold uppercase metrics + neon-lime sphere",
        "layout_rule": "Deep forest-teal canvas with neon-lime orbital centerpiece & currency tags",
    },
    "was_blessedroot_glass": {
        "name": "Blessedroot · Frosted Glass Overlay",
        "version": "v1.0",
        "category": "Editorial & Code",
        "featured": False,
        "source_url": "https://www.youtube.com/watch?v=cyRzzAqKdUg",
        "source_channel": "@whatastory",
        "source_label": "Blessedroot Promo (cyRzzAqKdUg)",
        "pacing_notes": "5.4s editorial beats · Blurred backdrop + crisp glassmorphism check rows",
        "layout_rule": "Atmospheric photo/indigo backdrop layered behind frosted glass card",
    },
    "was_editorial_2d": {
        "name": "Showreel · Editorial Bokeh & Ribbons",
        "version": "v1.0",
        "category": "Editorial & Code",
        "featured": False,
        "source_url": "https://www.youtube.com/watch?v=FrX2UHnybRM&t=5s",
        "source_channel": "@whatastory",
        "source_label": "WhatAStory Showreel 0:05 & 0:28 (FrX2UHnybRM)",
        "pacing_notes": "5.4s clean storytelling beats · Curved 3D ribbons around central card",
        "layout_rule": "White bokeh light canvas with 3D orbital ribbons & clean framing",
    },
    "was_kinetic_dark_spline": {
        "name": "Showreel · Dark Kinetic Bezier Spline",
        "version": "v1.0",
        "category": "AI & Motion",
        "featured": False,
        "source_url": "https://www.youtube.com/watch?v=FrX2UHnybRM&t=17s",
        "source_channel": "@whatastory",
        "source_label": "WhatAStory Showreel 0:17 (FrX2UHnybRM)",
        "pacing_notes": "Punchy 4.5s manifesto beats · Mint Bezier splines + kinetic outlined headlines",
        "layout_rule": "Obsidian carbon canvas with neon mint Bezier tracks & outlined bold typography",
    },
}


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _load_user_state() -> dict[str, Any]:
    THEMES_DIR.mkdir(parents=True, exist_ok=True)
    if USER_STATE_FILE.is_file():
        try:
            data = json.loads(USER_STATE_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return {
                    "favorites": list(data.get("favorites") or []),
                    "recent": dict(data.get("recent") or {}),
                }
        except Exception:
            pass
    return {"favorites": ["was_infinity_saas", "ai_news_bangla_v1"], "recent": {}}


def _save_user_state(state: dict[str, Any]) -> None:
    THEMES_DIR.mkdir(parents=True, exist_ok=True)
    USER_STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def _load_custom_themes() -> list[dict[str, Any]]:
    THEMES_DIR.mkdir(parents=True, exist_ok=True)
    if CUSTOM_THEMES_FILE.is_file():
        try:
            data = json.loads(CUSTOM_THEMES_FILE.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return [item for item in data if isinstance(item, dict) and item.get("id")]
        except Exception:
            pass
    return []


def _save_custom_themes(items: list[dict[str, Any]]) -> None:
    THEMES_DIR.mkdir(parents=True, exist_ok=True)
    CUSTOM_THEMES_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")


def extract_style_rules(
    project: dict[str, Any],
    *,
    pacing_notes: str = "",
    layout_rule: str = "",
) -> dict[str, Any]:
    """Extract structured 7-axis style rules (colors, typography, layout, motion, captions, pacing, voice)."""
    style = {**copy.deepcopy(DEFAULT_STYLE), **(project.get("style") or {})}
    scenes = project.get("scenes") or []
    stage_id = str(project.get("stageStyle") or style.get("stage_id") or "dokkholab_grid")
    stage_meta = next((s for s in STAGES_CATALOG if s["id"] == stage_id), None)
    eff_map = {e["id"]: e for e in EFFECTS_CATALOG}

    durations = [max(1.0, float(s.get("end", 0)) - float(s.get("start", 0))) for s in scenes]
    avg_beat = round(sum(durations) / len(durations), 1) if durations else 4.5
    effects_used = list(dict.fromkeys(str(s.get("effect") or "headline_stack") for s in scenes))
    primary_eff = effects_used[0] if effects_used else "headline_stack"
    primary_eff_label = eff_map.get(primary_eff, {}).get("label", primary_eff)

    transitions = list(dict.fromkeys(str(s.get("transition") or "auto") for s in scenes))
    rigs = list(dict.fromkeys(str(s.get("cameraRig") or "auto") for s in scenes))
    lang = str(project.get("language") or "english")
    speed = float(project.get("voice_speed") or 1.0)
    is_light = bool(stage_meta["light"]) if stage_meta else str(style.get("bg_color", "")).upper().startswith(("#F", "#E"))

    return {
        "colors": {
            "mode": "Light" if is_light else "Dark",
            "background": style.get("bg_color", "#0B0F14"),
            "card": style.get("card_bg", "#141A21"),
            "text": style.get("text_color", "#F7F5F0"),
            "muted": style.get("muted_color", "#8E98A8"),
            "accent": style.get("accent_color", "#FF6B1A"),
            "secondary": style.get("accent_secondary", "#FF8A3D"),
        },
        "typography": {
            "display_font": style.get("display_font", "PlusJakartaSansLocal"),
            "body_font": style.get("body_font", "InterLocal"),
            "mono_font": style.get("mono_font", "JetBrainsMonoLocal"),
            "bangla_font": style.get("bangla_font", "HindSiliguriLocal"),
            "headline_style": "Clean Sentence Case" if is_light else "Bold High-Contrast Display",
        },
        "layout": {
            "format": project.get("format", "16:9"),
            "stage_id": stage_id,
            "stage_label": stage_meta["label"] if stage_meta else stage_id,
            "corner_radius": int(style.get("corner_radius") or 28),
            "composition": layout_rule or f"Centered focal stage ({project.get('format', '16:9')}) with crisp safe margins",
        },
        "motion": {
            "primary_effect": primary_eff,
            "primary_effect_label": primary_eff_label,
            "effects_used": effects_used,
            "transition": transitions[0] if transitions else "auto",
            "camera_rig": rigs[0] if rigs else "auto",
        },
        "captions": {
            "style": style.get("caption_style", "word_pill"),
            "animation": style.get("caption_animation", "word_pop"),
            "size_px": int(style.get("caption_size") or 52),
            "bottom_px": int(style.get("caption_bottom_px") or 215),
            "rule": "Active spoken word highlighted in accent pill; 2-line max safe-zone wrap",
        },
        "pacing": {
            "avg_beat_sec": avg_beat,
            "scene_count": len(scenes),
            "target_wpm": round((122 if lang == "bangla" else 142) * speed),
            "notes": pacing_notes or f"~{avg_beat}s average scene beat synced cleanly to voice cadence",
        },
        "voice": {
            "default_voice": (
                f"local_clone:{project['voice'].get('profile_id') or 'default'}"
                if isinstance(project.get("voice"), dict)
                else str(project.get("voice") or "en-US-AndrewMultilingualNeural")
            ),
            "language": lang,
            "speed": speed,
            "natural_flow": bool(project.get("natural_flow", True)),
            "music_preset": project.get("music_preset", "orbital_hans"),
            "sfx_enabled": bool(project.get("sfx_enabled", True)),
        },
    }


def _attach_theme_ref(
    blueprint: dict[str, Any],
    *,
    theme_id: str,
    theme_name: str,
    version: str,
    source_url: str,
    source_label: str,
    category: str,
) -> dict[str, Any]:
    out = copy.deepcopy(blueprint)
    out["themeRef"] = {
        "theme_id": theme_id,
        "theme_name": theme_name,
        "theme_version": version,
        "source_url": source_url,
        "source_label": source_label,
        "category": category,
    }
    return out


def _sample_media_info(theme_id: str) -> dict[str, Any]:
    """Locate pre-rendered MP4 sample & poster PNG inside samples/ (or fallback verify poster)."""
    SAMPLES_DIR.mkdir(parents=True, exist_ok=True)
    mp4 = SAMPLES_DIR / f"{theme_id}.mp4"
    poster = SAMPLES_DIR / f"{theme_id}_poster.png"
    sample_frames = [
        f"/media/samples/{p.name}"
        for p in sorted(SAMPLES_DIR.glob(f"{theme_id}_frame_*.png"))
    ]
    if not sample_frames and poster.is_file():
        sample_frames = [f"/media/samples/{poster.name}"]

    sample_dur = 0.0
    if mp4.is_file():
        _, ffprobe_exe = find_ffmpeg_pair()
        if ffprobe_exe:
            try:
                res = subprocess.run(
                    [
                        ffprobe_exe,
                        "-v",
                        "error",
                        "-show_entries",
                        "format=duration",
                        "-of",
                        "default=noprint_wrappers=1:nokey=1",
                        str(mp4),
                    ],
                    capture_output=True,
                    text=True,
                    timeout=3,
                )
                if res.returncode == 0 and res.stdout.strip():
                    sample_dur = round(float(res.stdout.strip()), 1)
            except Exception:
                sample_dur = 4.5

    return {
        "sample_ready": mp4.is_file(),
        "sample_video_url": f"/media/samples/{mp4.name}" if mp4.is_file() else "",
        "sample_poster_url": f"/media/samples/{poster.name}" if poster.is_file() else "",
        "sample_frames": sample_frames,
        "sample_duration_sec": sample_dur,
    }


def _build_builtin_themes() -> list[dict[str, Any]]:
    themes: list[dict[str, Any]] = []

    # 1. All curated @whatastory reference video themes (including Kinetic Dark Spline)
    for card in build_whatastory_styles():
        tid = card["id"]
        meta = _CURATED_SOURCE_META.get(tid, {})
        name = meta.get("name") or card["name"]
        version = meta.get("version") or "v1.0"
        category = meta.get("category") or "SaaS & Product"
        source_url = meta.get("source_url") or "https://www.youtube.com/@whatastory"
        source_channel = meta.get("source_channel") or "@whatastory"
        source_label = meta.get("source_label") or card["referenceVideo"]

        bp = _attach_theme_ref(
            card["template"],
            theme_id=tid,
            theme_name=name,
            version=version,
            source_url=source_url,
            source_label=source_label,
            category=category,
        )
        rules = extract_style_rules(
            bp,
            pacing_notes=meta.get("pacing_notes", ""),
            layout_rule=meta.get("layout_rule", ""),
        )
        themes.append(
            {
                "id": tid,
                "name": name,
                "version": version,
                "category": category,
                "featured": bool(meta.get("featured", False)),
                "source_url": source_url,
                "source_channel": source_channel,
                "source_label": source_label,
                "description": card["desc"],
                "extracted_rules": rules,
                "blueprint_json": bp,
                "is_custom": False,
            }
        )

    # 2. Core DokkhoLab Reference Formats (English Shorts, Bangla Reels, Dev Terminal)
    ai_en = build_ai_news_project("english")
    ai_en["output_name"] = "ai-news-english.mp4"
    ai_en_bp = _attach_theme_ref(
        ai_en,
        theme_id="ai_news_english_v1",
        theme_name="AI Pulse Daily · Multi-Stage Shorts",
        version="v1.0",
        source_url="https://www.youtube.com/@DokkhoLab",
        source_label="AI Pulse Daily 9:16 Reference",
        category="News & Reels",
    )
    themes.append(
        {
            "id": "ai_news_english_v1",
            "name": "AI Pulse Daily · Multi-Stage Shorts",
            "version": "v1.0",
            "category": "News & Reels",
            "featured": False,
            "source_url": "https://www.youtube.com/@DokkhoLab",
            "source_channel": "@DokkhoLab",
            "source_label": "AI Pulse Daily 9:16 Reference (EN)",
            "description": "High-retention 9:16 vertical news style: 0-3s hook burst, daylight Bento KPIs, dark terminal & kinetic captions.",
            "extracted_rules": extract_style_rules(
                ai_en_bp,
                pacing_notes="Fast 3s opening hook -> 7-8s factual beats -> question -> CTA",
                layout_rule="Vertical 9:16 multi-stage switcher alternating dark grid, editorial ivory & terminal",
            ),
            "blueprint_json": ai_en_bp,
            "is_custom": False,
        }
    )

    ai_bn = build_ai_news_project("bangla")
    ai_bn["output_name"] = "ai-news-bangla.mp4"
    ai_bn_bp = _attach_theme_ref(
        ai_bn,
        theme_id="ai_news_bangla_v1",
        theme_name="AI Pulse বাংলা · Multi-Stage Reels",
        version="v1.0",
        source_url="https://www.youtube.com/@DokkhoLab",
        source_label="AI Pulse বাংলা 9:16 Reference (BN)",
        category="News & Reels",
    )
    themes.append(
        {
            "id": "ai_news_bangla_v1",
            "name": "AI Pulse বাংলা · Multi-Stage Reels",
            "version": "v1.0",
            "category": "News & Reels",
            "featured": True,
            "source_url": "https://www.youtube.com/@DokkhoLab",
            "source_channel": "@DokkhoLab",
            "source_label": "AI Pulse বাংলা 9:16 Reference (BN)",
            "description": "Bangla 9:16 Reels style with Hind Siliguri typography, bn-BD-PradeepNeural voice, growth charts & highlighted pill captions.",
            "extracted_rules": extract_style_rules(
                ai_bn_bp,
                pacing_notes="3.2s Bangla hook -> 8s data/timeline beats -> Bangla community question",
                layout_rule="9:16 mobile vertical with Hind Siliguri bold captions safely above bottom UI",
            ),
            "blueprint_json": ai_bn_bp,
            "is_custom": False,
        }
    )

    dev_term = build_variant_template("dev_terminal_16x9")
    dev_term_bp = _attach_theme_ref(
        dev_term,
        theme_id="dev_terminal_16x9",
        theme_name="Developer Terminal · Emerald 16:9",
        version="v1.0",
        source_url="https://www.youtube.com/@DokkhoLab",
        source_label="DokkhoLab Dev Terminal Walkthrough (16:9)",
        category="Editorial & Code",
    )
    themes.append(
        {
            "id": "dev_terminal_16x9",
            "name": "Developer Terminal · Emerald 16:9",
            "version": "v1.0",
            "category": "Editorial & Code",
            "featured": False,
            "source_url": "https://www.youtube.com/@DokkhoLab",
            "source_channel": "@DokkhoLab",
            "source_label": "DokkhoLab Dev Terminal Walkthrough (16:9)",
            "description": "Widescreen 16:9 emerald terminal walkthrough with live typed CLI lines, control matrix & radial score gauge.",
            "extracted_rules": extract_style_rules(
                dev_term_bp,
                pacing_notes="Steady 5.0s tutorial beats tailored for code walkthroughs",
                layout_rule="16:9 widescreen emerald scanline terminal + JetBrains Mono highlights",
            ),
            "blueprint_json": dev_term_bp,
            "is_custom": False,
        }
    )

    # 3. AISeeKing Crimson Paper & Code Explainer (https://www.youtube.com/watch?v=1J_l1a_elLg)
    stage_map = {s["id"]: s for s in STAGES_CATALOG}
    cp_stage = stage_map["ref_crimson_paper"]
    aiseeking_proj = _make_was_template(
        "ref_aiseeking_blood",
        "Crimson Paper Code & Benchmark Explainer",
        "ref_crimson_paper",
        [
            {
                "effect": "ref_code_benchmark",
                "microLabel": "01 · BENCHMARK",
                "duration": 5.0,
                "text": "The first run took three seconds, then cached tests finished in seven milliseconds!",
                "data": {
                    "title": "Blood Cached Test Run",
                    "number": "7 ms",
                    "unit": "445X FASTER",
                    "textLines": [
                        "$ blood test",
                        "ok listed=0 picked=1 passed=1",
                        "cached=1 · zero rebuild",
                        "Elapsed: 7 ms (vs 3.12 s)",
                    ],
                    "items": ["Incremental Cache", "Zero Rebuild", "AI Agent Ready"],
                    "chartData": [3120, 7],
                    "chartLabels": ["Cold Run (ms)", "Cached Run (ms)"],
                    "icon": "zap",
                },
            },
            {
                "effect": "code_terminal",
                "microLabel": "02 · ARCHITECTURE",
                "duration": 5.0,
                "text": "Clean content-addressed modules keep compiler checks deterministic across every single file.",
                "data": {
                    "title": "Content-Addressed Modules",
                    "number": "20,000+",
                    "textLines": [
                        "$ blood build --target native",
                        "✓ Verified 3.6M lines in 0.2s",
                        "✓ 0 hidden side-effects",
                    ],
                    "items": ["Deterministic AST", "Instant Hot Cache"],
                    "icon": "terminal",
                },
            },
        ],
        {
            "id": "ref_crimson_paper",
            "label": cp_stage["label"],
            "bg_color": cp_stage["bg"],
            "card_bg": cp_stage["cardBg"],
            "card_border": "rgba(225,29,72,0.16)",
            "text_color": cp_stage["text"],
            "muted_color": cp_stage["muted"],
            "accent_color": cp_stage["accent"],
            "accent_secondary": cp_stage["accent2"],
            "caption_style": "word_pill",
            "caption_animation": "word_pop",
        },
    )
    aiseeking_proj["brandTag"] = "AISEEKING · CRIMSON PAPER"
    aiseeking_bp = _attach_theme_ref(
        aiseeking_proj,
        theme_id="ref_aiseeking_blood",
        theme_name="AISeeKing · Crimson Paper & Code Explainer",
        version="v1.0",
        source_url="https://www.youtube.com/watch?v=1J_l1a_elLg",
        source_label="Blood Language for AI Agents (1J_l1a_elLg)",
        category="Editorial & Code",
    )
    themes.append(
        {
            "id": "ref_aiseeking_blood",
            "name": "AISeeKing · Crimson Paper & Code Explainer",
            "version": "v1.0",
            "category": "Editorial & Code",
            "featured": True,
            "source_url": "https://www.youtube.com/watch?v=1J_l1a_elLg",
            "source_channel": "@AISeeKing",
            "source_label": "Blood Language for AI Agents (1J_l1a_elLg)",
            "description": "Warm porcelain paper canvas, crisp white macOS code windows, crimson radial speedup gauges & bar comparisons.",
            "extracted_rules": extract_style_rules(
                aiseeking_bp,
                pacing_notes="5.0s crisp technical explainer beats with side-by-side latency proof",
                layout_rule="16:9 porcelain paper stage + white terminal card + crimson benchmark dial",
            ),
            "blueprint_json": aiseeking_bp,
            "is_custom": False,
        }
    )

    # 4. The Next Shore Dark Countdown Documentary (https://www.youtube.com/watch?v=R_H8tesIhPE&t=61s)
    ns_stage = stage_map["ref_midnight_countdown"]
    nextshore_proj = _make_was_template(
        "ref_nextshore_countdown",
        "Top 10 AI Breakthroughs Countdown Documentary",
        "ref_midnight_countdown",
        [
            {
                "effect": "ref_countdown_constellation",
                "microLabel": "NUMBER 10 · MILESTONE",
                "duration": 5.2,
                "text": "Number ten: exponential AI breakthroughs compressed a thousand lifetimes of research into weeks!",
                "data": {
                    "title": "The Singularity Foothills",
                    "number": "10",
                    "unit": "EXPONENTIAL CURVE",
                    "items": [
                        "Breakthrough milestones crossed in December",
                        "Autonomous reasoning loops verified",
                        "15,000+ parallel experiments accelerated",
                    ],
                    "chartData": [14, 28, 52, 96, 175, 310],
                    "sourceNote": "The Next Shore Documentary Format",
                    "icon": "sparkles",
                },
            },
            {
                "effect": "growth_curve",
                "microLabel": "NUMBER 09 · VELOCITY",
                "duration": 5.0,
                "text": "Once a model improves its own architecture, progress shifts from linear steps into compounding loops.",
                "data": {
                    "title": "SELF-IMPROVING LOOP",
                    "number": "1000X",
                    "unit": "RESEARCH SPEEDUP",
                    "items": ["Read", "Design", "Test", "Loop"],
                    "icon": "cpu",
                },
            },
        ],
        {
            "id": "ref_midnight_countdown",
            "label": ns_stage["label"],
            "bg_color": ns_stage["bg"],
            "card_bg": ns_stage["cardBg"],
            "card_border": "rgba(244,63,94,0.32)",
            "text_color": ns_stage["text"],
            "muted_color": ns_stage["muted"],
            "accent_color": ns_stage["accent"],
            "accent_secondary": ns_stage["accent2"],
            "caption_style": "minimal_glow",
            "caption_animation": "active_slam",
        },
    )
    nextshore_proj["brandTag"] = "THE NEXT SHORE · COUNTDOWN"
    nextshore_proj["voice"] = "en-US-BrianMultilingualNeural"
    nextshore_proj["music_preset"] = "orbital_hans"
    nextshore_bp = _attach_theme_ref(
        nextshore_proj,
        theme_id="ref_nextshore_countdown",
        theme_name="The Next Shore · Dark Countdown Documentary",
        version="v1.0",
        source_url="https://www.youtube.com/watch?v=R_H8tesIhPE&t=61s",
        source_label="Top 10 A.I. Breakthroughs (R_H8tesIhPE)",
        category="AI & Motion",
    )
    themes.append(
        {
            "id": "ref_nextshore_countdown",
            "name": "The Next Shore · Dark Countdown Documentary",
            "version": "v1.0",
            "category": "AI & Motion",
            "featured": True,
            "source_url": "https://www.youtube.com/watch?v=R_H8tesIhPE&t=61s",
            "source_channel": "@THENEXTSHORE",
            "source_label": "Top 10 A.I. Breakthroughs (R_H8tesIhPE)",
            "description": "Midnight indigo documentary stage with 10..1 top progress pills, glowing exponential curves & white headline cutouts.",
            "extracted_rules": extract_style_rules(
                nextshore_bp,
                pacing_notes="5.5s–6.5s dramatic documentary countdown beats (10 -> 1) ideal for 3–10m explainers",
                layout_rule="16:9 deep obsidian grid with top 10..1 rank bar + exponential glow curve + headline card",
            ),
            "blueprint_json": nextshore_bp,
            "is_custom": False,
        }
    )

    # Facebook Reference 1: Ek Kothay — Bengali 3D Cartoon Explainer
    ek_style = {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "fb_cartoon_sky",
        "label": "Ek Kothay · Bengali 3D Cartoon Explainer",
        "stage_id": "fb_cartoon_sky",
        "bg_color": "#0F2454",
        "card_bg": "#16326E",
        "card_border": "rgba(250,204,21,0.36)",
        "accent_color": "#FACC15",
        "accent_secondary": "#38BDF8",
        "text_color": "#FFFFFF",
        "muted_color": "#BAE6FD",
        "bangla_font": "HindSiliguriLocal",
        "caption_style": "bold_outline",
        "caption_animation": "word_pop",
        "caption_size": 46,
        "caption_bottom_px": 74,
    }
    ek_proj: dict[str, Any] = {
        "id": "fb_ek_kothay_bn",
        "schema": "dokkholab_llm_v2",
        "mode": "script",
        "title": "ফ্রিজ কীভাবে ভেতরটা ঠান্ডা রাখে? (Ek Kothay Style)",
        "brandTag": "EK KOTHAY · STYLE DEMO",
        "language": "bangla",
        "output_name": "fb_ek_kothay_bn.mp4",
        "format": "16:9",
        "fps": 30,
        "render_profile": "fast_30fps",
        "voice": "bn-BD-PradeepNeural",
        "voice_speed": 1.0,
        "consistent_voice": True,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "music_preset": "veritasium_curious",
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": "fb_cartoon_sky",
        "style": ek_style,
        "scenes": [
            {
                "id": "ek_hook",
                "start": 0.0,
                "end": 4.8,
                "effect": "fb_cartoon_explainer",
                "stageStyle": "fb_cartoon_sky",
                "transition": "smooth_slide",
                "cameraRig": "slow_push",
                "voiceEnergy": "excited",
                "microLabel": "EK KOTHAY · HOOK",
                "counterLabel": "01 / 05",
                "text": "বিশ্বাস হচ্ছে না? গরম ঘরের ভেতরে ছোট্ট একটা ফ্রিজ কীভাবে খাবার বরফ ঠান্ডা রাখে?",
                "data": {
                    "badge": "hook",
                    "icon": "sparkles",
                    "subtitle": "EK KOTHAY · SCIENCE HOOK",
                    "number": "STEP 01",
                    "title": "বিশ্বাস হচ্ছে না?",
                    "items": ["গরম ঘর, অথচ ভেতরে ৪° সেলসিয়াস!"],
                },
            },
            {
                "id": "ek_step1",
                "start": 4.8,
                "end": 9.8,
                "effect": "fb_cartoon_explainer",
                "stageStyle": "fb_cartoon_sky",
                "transition": "fade",
                "cameraRig": "parallax",
                "voiceEnergy": "normal",
                "microLabel": "রেফ্রিজারেন্ট গ্যাস",
                "counterLabel": "02 / 05",
                "text": "আসলে ফ্রিজ ভেতরে ঠান্ডা তৈরি করে না, বরং বিশেষ গ্যাস ঘুরিয়ে ভেতরের তাপ বাইরে টেনে আনে!",
                "data": {
                    "badge": "explain",
                    "icon": "wind",
                    "subtitle": "STEP 01 · COMPRESSOR",
                    "number": "HEAT PUMP",
                    "title": "ঠান্ডা নয়, তাপ বের করা!",
                    "items": ["কম্প্রেসর গ্যাসে চাপ তৈরি করে", "ভেতরের গরম শুষে নেওয়ার প্রস্তুতি"],
                },
            },
            {
                "id": "ek_diagram",
                "start": 9.8,
                "end": 15.2,
                "effect": "fb_cartoon_explainer",
                "stageStyle": "fb_cartoon_sky",
                "transition": "cross_zoom",
                "cameraRig": "slow_push",
                "voiceEnergy": "normal",
                "microLabel": "তাপ বিনিময় ডায়াগ্রাম",
                "counterLabel": "03 / 05",
                "text": "ভেতরের কয়েলে গ্যাস প্রসারিত হয়ে তাপ শুষে নেয়, আর পেছনের কয়েল দিয়ে গরম বাইরে বের করে দেয়।",
                "data": {
                    "badge": "diagram",
                    "icon": "cpu",
                    "subtitle": "STEP 02 · HEAT COIL",
                    "number": "-18°C → 38°C",
                    "title": "ভেতরের কয়েল বনাম পেছনের গ্রিল",
                    "chartData": [4, -18, 38],
                    "chartLabels": ["Fridge", "Freezer", "Back Coil"],
                    "items": ["হলুদ কয়েল দিয়ে তাপ বের হয়", "ভেতরের বাতাস থাকে সতেজ ও শীতল"],
                },
            },
            {
                "id": "ek_step3",
                "start": 15.2,
                "end": 20.0,
                "effect": "fb_cartoon_explainer",
                "stageStyle": "fb_cartoon_sky",
                "transition": "smooth_slide",
                "cameraRig": "auto",
                "voiceEnergy": "calm",
                "microLabel": "স্মার্ট থার্মোস্ট্যাট",
                "counterLabel": "04 / 05",
                "text": "সঠিক তাপমাত্রা পেলেই স্মার্ট সেন্সর কম্প্রেসর থামিয়ে দেয়, তাই বিদ্যুৎ বিলও অনেক কম আসে!",
                "data": {
                    "badge": "explain",
                    "icon": "zap",
                    "subtitle": "STEP 03 · THERMOSTAT",
                    "number": "AUTO-CUT",
                    "title": "সঠিক ঠান্ডায় অটো-বিরতি",
                    "items": ["৪° সেলসিয়াসে সেন্সর সংকেত দেয়", "শক্তি সাশ্রয়ী স্মার্ট সাইকেল"],
                },
            },
            {
                "id": "ek_cta",
                "start": 20.0,
                "end": 24.2,
                "effect": "fb_cartoon_explainer",
                "stageStyle": "fb_cartoon_sky",
                "transition": "fade",
                "cameraRig": "slow_push",
                "voiceEnergy": "excited",
                "microLabel": "EK KOTHAY · CONCLUSION",
                "counterLabel": "05 / 05",
                "text": "প্রতিদিনের বিজ্ঞানের এমন মজার ব্যাখ্যা পেতে পেজটি ফলো করে আমাদের সাথেই থাকুন!",
                "data": {
                    "badge": "hook",
                    "icon": "heart",
                    "subtitle": "FOLLOW FOR MORE",
                    "number": "4°C LOCKED",
                    "title": "বিজ্ঞান সত্যিই সহজ!",
                    "items": ["ভিডিওটি শেয়ার করুন ও ফলো দিন"],
                },
            },
        ],
    }
    ek_proj["script"] = " ".join(s["text"] for s in ek_proj["scenes"])
    ek_bp = _attach_theme_ref(
        ek_proj,
        theme_id="fb_ek_kothay_bn",
        theme_name="Bengali 3D Cartoon Explainer (Ek Kothay Style)",
        version="v1.0",
        source_url="https://www.facebook.com/share/v/1LAvseh6mD/?mibextid=wwXIfr",
        source_label="Ek Kothay · Bengali 3D Science Explainer (fb.com/reel/1521573296575195)",
        category="AI & Motion",
    )
    ek_prompt = (
        "Generate a dokkholab_llm_v2 JSON video in the 'Bengali 3D Cartoon Explainer (Ek Kothay Style)' format.\n"
        "Reference Style Rules:\n"
        "- Format: 16:9 widescreen (1920x1080), stageStyle='fb_cartoon_sky', Pixar-lit blue/sky backdrop.\n"
        "- Hook: Beat 1 MUST open with a curious Bangla question hook (e.g. 'বিশ্বাস হচ্ছে না?') + data.badge='hook'.\n"
        "- Characters & Diagrams: Use effect='fb_cartoon_explainer' across 4-6 sequential beats; include at least one data.badge='diagram' beat with chartData/chartLabels for yellow-highlighted science schematic.\n"
        "- Voice & Captions: Natural Bangladeshi Bangla (bn-BD-PradeepNeural), conversational আপনি/আপনার tone, HUGE bold white-with-yellow outlined bottom captions (caption_style='bold_outline', accent_color='#FACC15').\n"
        "- Ending: Clear science takeaway + friendly follow CTA.\n"
        "Topic: [ENTER YOUR TOPIC HERE]. Return ONLY valid JSON matching schema 'dokkholab_llm_v2'."
    )
    themes.append(
        {
            "id": "fb_ek_kothay_bn",
            "name": "Bengali 3D Cartoon Explainer (Ek Kothay Style)",
            "version": "v1.0",
            "category": "AI & Motion",
            "featured": True,
            "full_sample": True,
            "source_url": "https://www.facebook.com/share/v/1LAvseh6mD/?mibextid=wwXIfr",
            "source_channel": "Ek Kothay (fb.com/reel/1521573296575195)",
            "source_label": "Ek Kothay · Bengali 3D Cartoon Explainer (fb.com/reel/1521573296575195)",
            "description": "16:9 Pixar-inspired Bengali 3D science/tech explainer: curious question hook ('বিশ্বাস হচ্ছে না?'), recurring bearded mentor & curious youth, yellow-highlighted schematic diagrams, and large crisp white/yellow outlined Bangla subtitles.",
            "reusable_prompt": ek_prompt,
            "extracted_rules": extract_style_rules(
                ek_bp,
                pacing_notes="Curiosity hook -> 3 step-by-step science scenes (incl. yellow diagram) -> clear takeaway & CTA",
                layout_rule="16:9 sky-lit 3D cartoon stage frame, top yellow pill badge, bottom-third huge white/yellow outline Bangla captions",
            ),
            "blueprint_json": ek_bp,
            "is_custom": False,
        }
    )

    # Facebook Reference 2: Sabbir Ahmed — Cinematic Before/After Creator Reel
    ba_style = {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "fb_cinematic_teal_orange",
        "label": "Creator Showcase · Before/After Teal-Orange",
        "stage_id": "fb_cinematic_teal_orange",
        "bg_color": "#04080B",
        "card_bg": "#0B1419",
        "card_border": "rgba(255,107,26,0.38)",
        "accent_color": "#FF6B1A",
        "accent_secondary": "#14B8A6",
        "text_color": "#F8FAFC",
        "muted_color": "#94A3B8",
        "caption_style": "kinetic_bounce",
        "caption_animation": "active_slam",
        "caption_size": 46,
        "caption_bottom_px": 240,
    }
    ba_proj: dict[str, Any] = {
        "id": "fb_creator_before_after",
        "schema": "dokkholab_llm_v2",
        "mode": "script",
        "title": "Cinematic Before/After Showcase (Sabbir Ahmed Style)",
        "brandTag": "CREATOR EDIT · REEL DEMO",
        "language": "english",
        "output_name": "fb_creator_before_after.mp4",
        "format": "9:16",
        "fps": 30,
        "render_profile": "fast_30fps",
        "voice": "en-US-BrianMultilingualNeural",
        "voice_speed": 1.04,
        "consistent_voice": True,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "music_preset": "fireship_cyber",
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": "fb_cinematic_teal_orange",
        "style": ba_style,
        "scenes": [
            {
                "id": "ba_split",
                "start": 0.0,
                "end": 3.4,
                "effect": "fb_before_after_grade",
                "stageStyle": "fb_cinematic_teal_orange",
                "transition": "cross_zoom",
                "cameraRig": "slow_push",
                "voiceEnergy": "excited",
                "microLabel": "01 · BEFORE / AFTER SPLIT",
                "counterLabel": "01 / 04",
                "text": "Raw footage looks flat and forgettable, until precision color grading transforms the vibe.",
                "data": {
                    "badge": "before_after",
                    "icon": "sliders",
                    "title": "Finally",
                    "items": ["BEFORE: Flat Log", "AFTER: Teal + Orange"],
                },
            },
            {
                "id": "ba_grade",
                "start": 3.4,
                "end": 7.4,
                "effect": "fb_before_after_grade",
                "stageStyle": "fb_cinematic_teal_orange",
                "transition": "glitch_cut",
                "cameraRig": "kinetic_shake",
                "voiceEnergy": "excited",
                "microLabel": "02 · ORANGE COLOR ISOLATION",
                "counterLabel": "02 / 04",
                "text": "Push shadows deep into moody teal, ignite selective orange highlights, and lock in a tight vignette.",
                "data": {
                    "badge": "after_hero",
                    "icon": "sparkles",
                    "title": "Finally",
                    "number": "Finally",
                    "unit": "Moody Teal BG · Isolated Orange Subject Pop",
                    "items": ["Dark Teal Grade", "Subject Rim Glow", "Vignette Focus"],
                },
            },
            {
                "id": "ba_pacing",
                "start": 7.4,
                "end": 11.4,
                "effect": "fb_before_after_grade",
                "stageStyle": "fb_cinematic_teal_orange",
                "transition": "whip_pan",
                "cameraRig": "slow_push",
                "voiceEnergy": "excited",
                "microLabel": "03 · PUNCH-IN + WORD CAPTIONS",
                "counterLabel": "03 / 04",
                "text": "Combine giant serif hooks above the head with punch-in zooms, whoosh transitions, and rapid captions.",
                "data": {
                    "badge": "after_hero",
                    "icon": "zap",
                    "title": "Cinematic Retention",
                    "number": "Grade + Motion",
                    "unit": "Beat-Synced Cuts · Zero Dead Air",
                    "items": ["Giant Serif Type", "Whoosh SFX", "Active Word Slam"],
                },
            },
            {
                "id": "ba_cta",
                "start": 11.4,
                "end": 15.2,
                "effect": "fb_before_after_grade",
                "stageStyle": "fb_cinematic_teal_orange",
                "transition": "zoom_in",
                "cameraRig": "auto",
                "voiceEnergy": "excited",
                "microLabel": "04 · CLIENT INQUIRY CTA",
                "counterLabel": "04 / 04",
                "text": "Need this type of video editing for your brand or creator channel? Send DM ME today.",
                "data": {
                    "badge": "cta",
                    "icon": "message-square",
                    "title": "Need this type of video editing?",
                    "number": "DM ME",
                    "items": ["Teal & Orange LUT", "Beat-Synced Cuts", "Kinetic Captions"],
                },
            },
        ],
    }
    ba_proj["script"] = " ".join(s["text"] for s in ba_proj["scenes"])
    ba_bp = _attach_theme_ref(
        ba_proj,
        theme_id="fb_creator_before_after",
        theme_name="Cinematic Before/After Creator Reel (Sabbir Ahmed Style)",
        version="v1.0",
        source_url="https://www.facebook.com/share/r/1F4kgzPPYe/?mibextid=wwXIfr",
        source_label="Sabbir Ahmed · Before/After Creator Reel (fb.com/reel/2387441338678075)",
        category="News & Reels",
    )
    ba_prompt = (
        "Generate a dokkholab_llm_v2 JSON video in the 'Cinematic Before/After Creator Reel (Sabbir Ahmed Style)' format.\n"
        "Reference Style Rules:\n"
        "- Format: 9:16 vertical Reel (1080x1920), stageStyle='fb_cinematic_teal_orange', effect='fb_before_after_grade'.\n"
        "- Scene 1 MUST use data.badge='before_after' showing desaturated flat BEFORE vs dark teal + isolated orange AFTER split + oversized italic Serif hook above head.\n"
        "- Middle beats use data.badge='after_hero' with punchy transitions (glitch_cut/whip_pan), kinetic word-by-word captions (caption_style='kinetic_bounce', caption_animation='active_slam'), and fast punch-in zoom.\n"
        "- Final beat MUST use data.badge='cta' with confident sales CTA ('Need this type of video editing? DM me') & dark cyber beat music ('fireship_cyber').\n"
        "Topic/Offer: [ENTER YOUR EDITING OFFER / TOPIC HERE]. Return ONLY valid JSON matching schema 'dokkholab_llm_v2'."
    )
    themes.append(
        {
            "id": "fb_creator_before_after",
            "name": "Cinematic Before/After Creator Reel (Sabbir Ahmed Style)",
            "version": "v1.0",
            "category": "News & Reels",
            "featured": True,
            "full_sample": True,
            "source_url": "https://www.facebook.com/share/r/1F4kgzPPYe/?mibextid=wwXIfr",
            "source_channel": "Sabbir Ahmed (fb.com/reel/2387441338678075)",
            "source_label": "Sabbir Ahmed · Before/After Creator Reel (fb.com/reel/2387441338678075)",
            "description": "9:16 vertical creator showcase reel: opening raw BEFORE vs teal-orange AFTER split, dark vignette, isolated vibrant orange subject pop, oversized serif hook above subject head, kinetic word captions, and direct 'DM me' CTA.",
            "reusable_prompt": ba_prompt,
            "extracted_rules": extract_style_rules(
                ba_bp,
                pacing_notes="0-2s Before/After split hook -> rapid punch-in graded showcase cuts -> confident DM sales CTA",
                layout_rule="9:16 vertical dark teal-vignette stage, orange color isolation (#FF6B1A), large Serif hook typography + word-slam captions",
            ),
            "blueprint_json": ba_bp,
            "is_custom": False,
        }
    )

    # Facebook Reference 3: Apiary Spark — Dark Waveform Voice-Clone Promo
    wf_style = {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "fb_dark_waveform",
        "label": "Apiary Spark · Dark Waveform Voice Promo",
        "stage_id": "fb_dark_waveform",
        "bg_color": "#04080C",
        "card_bg": "#0A151B",
        "card_border": "rgba(168,85,247,0.34)",
        "accent_color": "#A855F7",
        "accent_secondary": "#2DD4BF",
        "text_color": "#F8FAFC",
        "muted_color": "#94A3B8",
        "bangla_font": "HindSiliguriLocal",
        "caption_style": "bold_outline",
        "caption_animation": "scale_glow",
        "caption_size": 42,
        "caption_bottom_px": 74,
    }
    wf_proj: dict[str, Any] = {
        "id": "fb_apiary_voice_promo",
        "schema": "dokkholab_llm_v2",
        "mode": "script",
        "title": "লোকাল ভয়েস ক্লোনিং প্রোমো (Dark Waveform Style)",
        "brandTag": "DOKKHOLAB · VOICE WAVEFORM DEMO",
        "language": "bangla",
        "output_name": "fb_apiary_voice_promo.mp4",
        "format": "16:9",
        "fps": 30,
        "render_profile": "fast_30fps",
        "voice": "bn-BD-PradeepNeural",
        "voice_speed": 1.0,
        "consistent_voice": True,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "music_preset": "dokkho_ambient",
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": "fb_dark_waveform",
        "style": wf_style,
        "scenes": [
            {
                "id": "wf_problem",
                "start": 0.0,
                "end": 4.8,
                "effect": "fb_waveform_promo",
                "stageStyle": "fb_dark_waveform",
                "transition": "fade",
                "cameraRig": "slow_push",
                "voiceEnergy": "calm",
                "microLabel": "01 · সমস্যা",
                "counterLabel": "01 / 04",
                "text": "প্রতিটি ভিডিওর ভয়েসওভারের জন্য কি এখনো দামি বিদেশি টুলে মাসিক খরচ করছেন?",
                "data": {
                    "icon": "mic",
                    "subtitle": "PROBLEM · HIGH VOICE COST",
                    "title": "ব্যয়বহুল ভয়েসওভার সাবস্ক্রিপশন?",
                    "number": "0 TK / MONTH",
                    "items": ["ক্লাউড সীমাবদ্ধতা নয়", "সহজ স্থানীয় সমাধান"],
                },
            },
            {
                "id": "wf_solution",
                "start": 4.8,
                "end": 10.0,
                "effect": "fb_waveform_promo",
                "stageStyle": "fb_dark_waveform",
                "transition": "fade",
                "cameraRig": "auto",
                "voiceEnergy": "normal",
                "microLabel": "02 · সমাধান",
                "counterLabel": "02 / 04",
                "text": "এখন আপনার নিজের কণ্ঠের একটি পরিষ্কার নমুনা দিয়েই নিজের পিসিতে স্থায়ী ভয়েস প্রোফাইল তৈরি করুন।",
                "data": {
                    "icon": "audio-waveform",
                    "subtitle": "SOLUTION · CONSENT CLONING",
                    "title": "নিজের কণ্ঠেই স্মার্ট ভয়েস প্রোফাইল",
                    "number": "YOUR OWN VOICE",
                    "items": ["শুধুমাত্র নিজের সম্মতিতে", "১০০% অফলাইন ও প্রাইভেট"],
                },
            },
            {
                "id": "wf_benefit",
                "start": 10.0,
                "end": 15.0,
                "effect": "fb_waveform_promo",
                "stageStyle": "fb_dark_waveform",
                "transition": "smooth_slide",
                "cameraRig": "slow_push",
                "voiceEnergy": "normal",
                "microLabel": "03 · সুবিধা",
                "counterLabel": "03 / 04",
                "text": "বাংলা কিংবা ইংরেজি যেকোনো স্ক্রিপ্ট লিখুন, সাথে সাথে প্রিভিউ শুনুন এবং হাই-কোয়ালিটি রেন্ডার নিন।",
                "data": {
                    "icon": "sparkles",
                    "subtitle": "BENEFIT · UNLIMITED SCRIPTS",
                    "title": "বাংলা ও ইংরেজিতে আনলিমিটেড ভয়েসওভার",
                    "number": "EN + BN READY",
                    "items": ["তাৎক্ষণিক অডিও প্রিভিউ", "অটো এজ-টিটিএস ব্যাকআপ"],
                },
            },
            {
                "id": "wf_cta",
                "start": 15.0,
                "end": 19.6,
                "effect": "fb_waveform_promo",
                "stageStyle": "fb_dark_waveform",
                "transition": "fade",
                "cameraRig": "auto",
                "voiceEnergy": "excited",
                "microLabel": "04 · শুরু করুন",
                "counterLabel": "04 / 04",
                "text": "কোনো পেইড সাবস্ক্রিপশন ছাড়াই আজই ডকখোল্যাব স্টুডিওতে আপনার প্রথম ভিডিও তৈরি করুন!",
                "data": {
                    "icon": "play",
                    "subtitle": "CTA · TRY NOW",
                    "title": "আজই আপনার নিজের কণ্ঠে শুরু করুন",
                    "number": "START FREE",
                    "items": ["জিরো পেইড এপিআই", "ডকখোল্যাব স্টুডিও"],
                },
            },
        ],
    }
    wf_proj["script"] = " ".join(s["text"] for s in wf_proj["scenes"])
    wf_bp = _attach_theme_ref(
        wf_proj,
        theme_id="fb_apiary_voice_promo",
        theme_name="Dark Waveform Voice-Clone Promo (Apiary Spark Style)",
        version="v1.0",
        source_url="https://www.facebook.com/share/v/1F4mv2Peqx/?mibextid=wwXIfr",
        source_label="Apiary Spark · Dark Waveform Voice Promo (fb.com/reel/1213034694623014)",
        category="SaaS & Product",
    )
    wf_prompt = (
        "Generate a dokkholab_llm_v2 JSON video in the 'Dark Waveform Voice-Clone Promo (Apiary Spark Style)' format.\n"
        "Reference Style Rules:\n"
        "- Format: 16:9 widescreen (1920x1080), stageStyle='fb_dark_waveform', dark teal-to-black backdrop with subtle drifting starfield particles & generous negative space.\n"
        "- Visual Focus: All scenes use effect='fb_waveform_promo' showing a centered glowing violet audio waveform (#A855F7) above one bold, sparse claim headline + 1-2 minimal tags.\n"
        "- Pacing & Narrative: Calm 4-stage product arc: 01 Problem -> 02 Solution -> 03 Benefit/Cost -> 04 Clear CTA, soft 'fade' transitions, ambient music ('dokkho_ambient').\n"
        "- Voice & Captions: Natural Bangladeshi Bangla (bn-BD-PradeepNeural), clean outlined bottom captions.\n"
        "Product/Feature: [ENTER YOUR TOOL OR OFFER HERE]. Return ONLY valid JSON matching schema 'dokkholab_llm_v2'."
    )
    themes.append(
        {
            "id": "fb_apiary_voice_promo",
            "name": "Dark Waveform Voice-Clone Promo (Apiary Spark Style)",
            "version": "v1.0",
            "category": "SaaS & Product",
            "featured": True,
            "full_sample": True,
            "source_url": "https://www.facebook.com/share/v/1F4mv2Peqx/?mibextid=wwXIfr",
            "source_channel": "Apiary Spark (fb.com/reel/1213034694623014)",
            "source_label": "Apiary Spark · Dark Waveform Voice Promo (fb.com/reel/1213034694623014)",
            "description": "16:9 minimalist dark-teal/black tech promo with starry micro-particles, calm generous negative space, a glowing purple pulsing center audio waveform, sparse large Bangla claims, and Problem -> Solution -> Benefit -> CTA storytelling.",
            "reusable_prompt": wf_prompt,
            "extracted_rules": extract_style_rules(
                wf_bp,
                pacing_notes="Calm 4-step Problem -> Solution -> Benefit -> CTA arc with gentle fades & high negative space",
                layout_rule="Dark teal-black gradient + star particles, centered glowing purple audio waveform, sparse large Bangla key claims",
            ),
            "blueprint_json": wf_bp,
            "is_custom": False,
        }
    )

    # Pro 3D AI & Tech Flagship Theme (WebGL Three.js + GLSL Shaders + @remotion/paths)
    pro3d_style = {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "ai_cyber_obsidian",
        "label": "DokkhoLab Pro · AI Cyber Obsidian (WebGL 3D)",
        "stage_id": "ai_cyber_obsidian",
        "bg_color": "#040711",
        "card_bg": "#080E1C",
        "card_border": "rgba(6,182,212,0.40)",
        "accent_color": "#06B6D4",
        "accent_secondary": "#8B5CF6",
        "text_color": "#F8FAFC",
        "muted_color": "#94A3B8",
        "caption_style": "minimal_glow",
        "caption_animation": "active_slam",
        "caption_size": 44,
        "caption_bottom_px": 74,
    }
    pro3d_proj: dict[str, Any] = {
        "id": "ai_3d_tech_explainer",
        "schema": "dokkholab_llm_v2",
        "mode": "script",
        "title": "How Modern AI Agents Think in 3D (Pro Studio Showcase)",
        "brandTag": "DOKKHOLAB · PRO 3D ENGINE",
        "language": "english",
        "output_name": "ai_3d_tech_explainer.mp4",
        "format": "16:9",
        "fps": 30,
        "render_profile": "fast_30fps",
        "voice": "en-US-AndrewMultilingualNeural",
        "voice_speed": 1.0,
        "consistent_voice": True,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "music_preset": "orbital_hans",
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": "ai_cyber_obsidian",
        "style": pro3d_style,
        "scenes": [
            {
                "id": "pro3d_1",
                "start": 0.0,
                "end": 4.5,
                "effect": "ai_3d_neural_brain",
                "stageStyle": "ai_cyber_obsidian",
                "transition": "cross_zoom",
                "cameraRig": "push_in",
                "voiceEnergy": "hook",
                "microLabel": "01 · 3D NEURAL ATTENTION",
                "counterLabel": "01 / 05",
                "text": "Modern AI agents don't just guess the next word — they route vectors across live 3D attention layers.",
                "data": {
                    "icon": "brain",
                    "subtitle": "WEBGL THREE.JS CORE",
                    "title": "Live 3D Neural Attention Mesh",
                    "number": "128K CTX",
                    "unit": "MULTI-HEAD VECTOR ROUTING",
                    "items": ["Real-Time 3D Synaptic Topology", "Sparse Attention Weight Activation", "Zero-Latency Shader Glow"],
                },
            },
            {
                "id": "pro3d_2",
                "start": 4.5,
                "end": 9.0,
                "effect": "ai_architecture_flow",
                "stageStyle": "spatial_glass_prism",
                "transition": "slide_left",
                "cameraRig": "orbit_tilt",
                "voiceEnergy": "normal",
                "microLabel": "02 · AGENT TOOL PIPELINE",
                "counterLabel": "02 / 05",
                "text": "Every prompt travels through memory lookup, semantic routing, tool execution, and strict output verification.",
                "data": {
                    "icon": "cpu",
                    "subtitle": "REMOTION PATHS · PHOTON FLOW",
                    "title": "Autonomous Multi-Stage Pipeline",
                    "number": "4 STAGE",
                    "items": ["Prompt Parse", "Vector RAG Memory", "Tool Execution", "Verified Render"],
                },
            },
            {
                "id": "pro3d_3",
                "start": 9.0,
                "end": 13.5,
                "effect": "ai_screen_zoom_spot",
                "stageStyle": "ai_cyber_obsidian",
                "transition": "zoom_in",
                "cameraRig": "slow_push",
                "voiceEnergy": "lesson",
                "microLabel": "03 · UI SCREEN SPOTLIGHT",
                "counterLabel": "03 / 05",
                "text": "Zoom right inside the active studio viewport to spotlight the exact workflow control that drives results.",
                "data": {
                    "icon": "search",
                    "subtitle": "2.5D CAMERA ZOOM SPOTLIGHT",
                    "title": "Live Cursor & Focus Panning",
                    "number": "2.4X ZOOM",
                    "items": ["Semantic Keyword Tracking", "Auto Camera Zoom + Blur Vignette", "One-Click Verified Export"],
                },
            },
            {
                "id": "pro3d_4",
                "start": 13.5,
                "end": 18.0,
                "effect": "ai_gpu_stack_3d",
                "stageStyle": "spatial_glass_prism",
                "transition": "flip_3d",
                "cameraRig": "orbit_tilt",
                "voiceEnergy": "normal",
                "microLabel": "04 · LOCAL COMPUTE STACK",
                "counterLabel": "04 / 05",
                "text": "And the whole visual-audio stack runs locally on your machine with Three.js shaders and free open voices.",
                "data": {
                    "icon": "layers",
                    "subtitle": "EXPLODED 3D STACK",
                    "title": "Full-Stack Zero-API Studio",
                    "number": "$0 CLOUD",
                    "unit": "100% LOCAL EXECUTION",
                    "items": ["GLSL + Three.js 3D Engine", "Whisper Exact Word Alignment", "Local Coqui Voice Cloning", "60fps Remotion + FFmpeg Mux"],
                },
            },
            {
                "id": "pro3d_5",
                "start": 18.0,
                "end": 22.5,
                "effect": "ai_terminal_trace",
                "stageStyle": "ai_cyber_obsidian",
                "transition": "fade",
                "cameraRig": "push_in",
                "voiceEnergy": "cta",
                "microLabel": "05 · AGENT REASONING TRACE",
                "counterLabel": "05 / 05",
                "text": "Paste any script or JSON blueprint and watch your 3D tech explainer render cleanly in seconds.",
                "data": {
                    "icon": "terminal",
                    "subtitle": "REALTIME TRACE + CURVE",
                    "title": "Ready for Every AI Explainer",
                    "number": "142 TOK/S",
                    "textLines": [
                        "[PLAN] Initializing GLSL WebGL + Three.js 3D scenes",
                        "[TOOL] Tracking spoken keywords + neural diagrams",
                        "[EXEC] Composing 60fps transitions + synced audio",
                        "[DONE] Verified MP4 built at zero API cost",
                    ],
                },
            },
        ],
    }
    pro3d_proj["script"] = " ".join(s["text"] for s in pro3d_proj["scenes"])
    pro3d_bp = _attach_theme_ref(
        pro3d_proj,
        theme_id="ai_3d_tech_explainer",
        theme_name="DokkhoLab Pro · WebGL 3D AI & Tech Explainer",
        version="v1.0",
        source_url="http://127.0.0.1:5055/#pro-3d-ai",
        source_label="DokkhoLab Built-In Pro 3D AI Engine (Three.js + GLSL)",
        category="AI & Motion",
    )
    pro3d_prompt = (
        "Generate a dokkholab_llm_v2 JSON video in the 'DokkhoLab Pro · WebGL 3D AI & Tech Explainer' world (`ai_3d_tech_explainer`).\n"
        "Use all 5 high-tech 3D & path-morphing effects without repeating consecutively:\n"
        "- `ai_3d_neural_brain` (3D rotating neural network + KPI telemetry)\n"
        "- `ai_architecture_flow` (self-drawing curved Bezier AI agent pipeline)\n"
        "- `ai_screen_zoom_spot` (Apple/Fireship camera pan & cursor zoom spotlight)\n"
        "- `ai_gpu_stack_3d` (3D exploded compute wafers + layered callouts)\n"
        "- `ai_terminal_trace` (live CLI reasoning log + velocity sparkline)\n"
        "Topic: [ENTER ANY AI / SOFTWARE / TECH CONCEPT HERE]. Return ONLY valid dokkholab_llm_v2 JSON."
    )
    themes.append(
        {
            "id": "ai_3d_tech_explainer",
            "name": "DokkhoLab Pro · WebGL 3D AI & Tech Explainer",
            "version": "v1.0",
            "category": "AI & Motion",
            "featured": True,
            "full_sample": True,
            "preserve_scenes": True,
            "source_url": "http://127.0.0.1:5055/#pro-3d-ai",
            "source_channel": "DokkhoLab Pro 3D Engine",
            "source_label": "Built-In Three.js WebGL + GLSL + @remotion/paths Suite",
            "description": "Flagship 16:9 WebGL 3D + custom GLSL shader showcase combining interactive 3D neural meshes, self-drawing Bezier architecture graphs, 2.5D UI screen-zoom spotlights, exploded 3D GPU stacks, and live agent traces.",
            "reusable_prompt": pro3d_prompt,
            "extracted_rules": extract_style_rules(
                pro3d_bp,
                pacing_notes="Fast 4.5s high-tech beats alternating WebGL 3D hardware/neural visuals with evolving path architecture & IDE traces",
                layout_rule="Custom GLSL aurora obsidian & spatial glass 3D terrain backdrops paired with crisp cyan/violet UI telemetry cards",
            ),
            "blueprint_json": pro3d_bp,
            "is_custom": False,
        }
    )

    # Funny Game Clip Explainer (Reels 9:16 Arcade Chaos & Mechanic Breakdown)
    game_style = {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "arcade_chaos_grid",
        "label": "Game Clip · Arcade Chaos & Funny Explainer",
        "stage_id": "arcade_chaos_grid",
        "world_chrome": "arcade_hud",
        "bg_color": "#070913",
        "card_bg": "#101426",
        "card_border": "rgba(250,204,21,0.55)",
        "accent_color": "#FACC15",
        "accent_secondary": "#FF3B6B",
        "text_color": "#FFFFFF",
        "muted_color": "#CBD5E1",
        "caption_style": "kinetic_bounce",
        "caption_animation": "word_reveal_pop",
        "caption_size": 56,
        "caption_bottom_px": 230,
    }
    game_proj: dict[str, Any] = {
        "id": "funny_game_clip_explainer",
        "schema": "dokkholab_llm_v2",
        "mode": "script",
        "title": "1 HP vs Boss Physics (Funny Game Clip Explainer)",
        "brandTag": "DOKKHOLAB · GAME CLIP REELS",
        "language": "english",
        "output_name": "funny_game_clip_explainer.mp4",
        "format": "9:16",
        "fps": 30,
        "render_profile": "fast_30fps",
        "voice": "en-US-AndrewMultilingualNeural",
        "voice_speed": 1.06,
        "consistent_voice": True,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "music_preset": "arcade_chaos",
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": "arcade_chaos_grid",
        "worldChrome": "arcade_hud",
        "style": game_style,
        "scenes": [
            {
                "id": "game_hook",
                "start": 0.0,
                "end": 4.2,
                "effect": "snap_zoom",
                "stageStyle": "arcade_chaos_grid",
                "worldChrome": "arcade_hud",
                "transition": "cross_zoom",
                "cameraRig": "punch_beat",
                "voiceEnergy": "hook",
                "microLabel": "01 · HOOK",
                "counterLabel": "01 / 05",
                "text": "Nobody survives a final boss at one HP — unless game physics completely forgets how hitboxes work.",
                "data": {
                    "icon": "gamepad-2",
                    "subtitle": "IMPOSSIBLE CLUTCH HOOK",
                    "title": "1 HP vs Boss Physics",
                    "number": "1% HP",
                    "unit": "ZERO HEALS · MAX CHAOS",
                    "items": ["100% Overconfidence", "Zero Potions Left", "Watch Until Beat 4"],
                    "sfxCue": "BOOM",
                },
                "popups": [
                    {
                        "id": "pu_game_hook",
                        "text": "WAIT WHAT?!",
                        "subtext": "SFX · VINE BOOM HOOK",
                        "badge": "CLIP HOOK",
                        "icon": "zap",
                        "position": "upper-right",
                        "styleKind": "warning_tag",
                        "delaySec": 0.45,
                        "durationSec": 3.2,
                    }
                ],
            },
            {
                "id": "game_setup",
                "start": 4.2,
                "end": 8.6,
                "effect": "split_versus",
                "stageStyle": "arcade_chaos_grid",
                "worldChrome": "arcade_hud",
                "transition": "whip_pan",
                "cameraRig": "kinetic_shake",
                "voiceEnergy": "normal",
                "microLabel": "02 · SETUP",
                "counterLabel": "02 / 05",
                "text": "Here was the match state: untouched raid boss at ninety-eight percent armor versus pure player greed.",
                "data": {
                    "icon": "crosshair",
                    "subtitle": "MATCH SETUP · LVL 99",
                    "title": "Noob Confidence vs Boss",
                    "number": "98% VS 1%",
                    "items": [
                        "Player: 1 HP · Panic Energy · Greedy Swing",
                        "Boss: 98% Armor · Lethal Slam Queued",
                    ],
                    "sfxCue": "WHOOSH",
                },
            },
            {
                "id": "game_funny_moment",
                "start": 8.6,
                "end": 13.8,
                "effect": "game_clip_reaction",
                "stageStyle": "arcade_chaos_grid",
                "worldChrome": "arcade_hud",
                "transition": "glitch_cut",
                "cameraRig": "punch_beat",
                "voiceEnergy": "hook",
                "microLabel": "03 · FUNNY MOMENT",
                "counterLabel": "03 / 05",
                "text": "Then a panic roll clipped one corner pixel, launched the boss skyward, and completely broke reality.",
                "data": {
                    "icon": "flame",
                    "subtitle": "MEME FREEZE · PUNCH-IN ZOOM",
                    "title": "Panic Dodge = Orbit Launch",
                    "number": "+9,999 XP",
                    "unit": "PHYSICS BUG",
                    "memeEmoji": "💀",
                    "reactionTag": "ZERO IQ MIRACLE",
                    "sfxCue": "BOOM + BONK",
                    "scoreLabel": "SCORE 99,420 · LUCK 100%",
                    "hpPercent": 1,
                    "items": ["14x Panic Roll", "Corner Pixel Clip", "SFX · BONK!"],
                },
                "popups": [
                    {
                        "id": "pu_game_bonk",
                        "text": "BONK! 💀",
                        "subtext": "SFX · COMEDIC FAIL REACTION",
                        "badge": "MEME BEAT",
                        "icon": "flame",
                        "position": "upper-right",
                        "styleKind": "warning_tag",
                        "delaySec": 1.05,
                        "durationSec": 3.5,
                    }
                ],
            },
            {
                "id": "game_explanation",
                "start": 13.8,
                "end": 19.2,
                "effect": "game_clip_breakdown",
                "stageStyle": "arcade_chaos_grid",
                "worldChrome": "arcade_hud",
                "transition": "slide_up",
                "cameraRig": "push_in",
                "voiceEnergy": "lesson",
                "microLabel": "04 · MECHANIC EXPLAINED",
                "counterLabel": "04 / 05",
                "text": "Why did it work? Invincibility frames beat the shockwave while wall collision flung the boss out.",
                "data": {
                    "icon": "sparkles",
                    "subtitle": "HOW THE CLIP ACTUALLY WORKED",
                    "title": "Hitbox Math vs Accidental Luck",
                    "number": "+5,000 XP",
                    "unit": "CLUTCH PROBABILITY METER",
                    "chartData": [4, 99],
                    "memeEmoji": "🎯",
                    "reactionTag": "CALCULATED? NOPE.",
                    "sfxCue": "COIN + LEVELUP",
                    "items": [
                        "0.15s dodge I-frames canceled slam damage",
                        "Sloped corner pillar multiplied upward momentum",
                        "Boss fell past arena floor -> instant clear",
                    ],
                },
            },
            {
                "id": "game_punchline_cta",
                "start": 19.2,
                "end": 24.0,
                "effect": "rank_ladder",
                "stageStyle": "arcade_chaos_grid",
                "worldChrome": "arcade_hud",
                "transition": "iris_wipe",
                "cameraRig": "punch_beat",
                "voiceEnergy": "cta",
                "microLabel": "05 · POINTE & CTA",
                "counterLabel": "05 / 05",
                "text": "Zero tactical skill, one hundred percent engine chaos — comment your luckiest accidental win below!",
                "data": {
                    "icon": "trophy",
                    "subtitle": "FINAL VERDICT · DROP A COMMENT",
                    "title": "Skill Issue or Pure Genius?",
                    "number": "S-TIER",
                    "items": [
                        "Engine Chaos: 100% — Physics Took Over",
                        "Accidental Clutch: 96% — Pure Comedy",
                        "Actual Aim Skill: 4% — Comment Your Rank!",
                    ],
                    "chartData": [100, 96, 4],
                    "sfxCue": "LEVELUP",
                },
                "popups": [
                    {
                        "id": "pu_game_cta",
                        "text": "COMMENT 1-10!",
                        "subtext": "SFX · ARCADE LEVEL UP",
                        "badge": "S-TIER CHAOS",
                        "icon": "trophy",
                        "position": "upper-right",
                        "styleKind": "stat_chip",
                        "delaySec": 0.45,
                        "durationSec": 3.5,
                    }
                ],
            },
        ],
    }
    game_proj["script"] = " ".join(s["text"] for s in game_proj["scenes"])
    game_bp = _attach_theme_ref(
        game_proj,
        theme_id="funny_game_clip_explainer",
        theme_name="Funny Game Clip Explainer (Arcade Chaos & Breakdown)",
        version="v1.0",
        source_url="https://www.instagram.com/reel/DhO8UVYpTWK/",
        source_label="Instagram Reel Style Reference (DhO8UVYpTWK · Independent Interpretation)",
        category="News & Reels",
    )
    game_prompt = (
        "Generate a dokkholab_llm_v2 JSON vertical 9:16 video in the 'Funny Game Clip Explainer (Arcade Chaos & Breakdown)' world (`funny_game_clip_explainer`).\n"
        "Structure the reel in 5 fast comedic beats without repeating effects consecutively:\n"
        "1. `snap_zoom` (01 · HOOK — punch-in curiosity hook with bold stat & `sfxCue: 'BOOM'`)\n"
        "2. `split_versus` (02 · SETUP — player handicap vs boss/opponent setup with `sfxCue: 'WHOOSH'`)\n"
        "3. `game_clip_reaction` (03 · FUNNY MOMENT — gameplay HUD + HP/score bar + mid-scene zoom punch + memeEmoji + reactionTag + `sfxCue: 'BOOM + BONK'`)\n"
        "4. `game_clip_breakdown` (04 · EXPLANATION — animated XP/clutch progress meter + 3 crisp game-mechanic points + `sfxCue: 'COIN + LEVELUP'`)\n"
        "5. `rank_ladder` (05 · PUNCHLINE & CTA — funny leaderboard verdict + comment CTA popup with `sfxCue: 'LEVELUP'`)\n"
        "Topic / Game Moment: [DESCRIBE YOUR FUNNY GAMEPLAY CLIP OR BUG HERE]. Return ONLY valid dokkholab_llm_v2 JSON."
    )
    themes.append(
        {
            "id": "funny_game_clip_explainer",
            "name": "Funny Game Clip Explainer (Arcade Chaos & Breakdown)",
            "version": "v1.0",
            "category": "News & Reels",
            "featured": True,
            "full_sample": True,
            "preserve_scenes": True,
            "source_url": "https://www.instagram.com/reel/DhO8UVYpTWK/",
            "source_channel": "Arcade Reel Interpretation (DhO8UVYpTWK)",
            "source_label": "Instagram Reel Inspiration (DhO8UVYpTWK · Independent Style)",
            "description": "9:16 high-energy gaming explainer reel: Hook -> Match Setup -> Meme Freeze Zoom Punch-In -> Physics/Mechanic XP Breakdown -> Funny Scoreboard CTA with bold kinetic captions & arcade SFX cues.",
            "reusable_prompt": game_prompt,
            "extracted_rules": extract_style_rules(
                game_bp,
                pacing_notes="Snappy ~4.5s comedic beats: quick hook punch -> VS setup -> zoom reaction freeze -> clear XP breakdown -> playful CTA",
                layout_rule="9:16 obsidian arcade stage (#070913) with meme gold (#FACC15) & chaos coral (#FF3B6B), HP/XP meters, oversized captions (56px) & synthesized SFX cues",
            ),
            "blueprint_json": game_bp,
            "is_custom": False,
        }
    )

    # Facebook Reference 4 (Tech With Monish Style): System Design · CDN, Edge Servers & Caching
    cdn_style = {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "cloud_blueprint_grid",
        "label": "System Design · CDN & Cloud Blueprint",
        "stage_id": "cloud_blueprint_grid",
        "world_chrome": "system_blueprint",
        "bg_color": "#060B16",
        "card_bg": "#0A1120",
        "card_border": "rgba(56,189,248,0.42)",
        "accent_color": "#38BDF8",
        "accent_secondary": "#22C55E",
        "text_color": "#F8FAFC",
        "muted_color": "#94A3B8",
        "caption_style": "word_pill",
        "caption_animation": "word_pop",
        "caption_size": 42,
        "caption_bottom_px": 68,
    }
    cdn_proj: dict[str, Any] = {
        "id": "sysdesign_cdn_explainer",
        "schema": "dokkholab_llm_v2",
        "mode": "script",
        "title": "Why Websites Load Slowly Without a CDN (System Design Explained)",
        "brandTag": "DOKKHOLAB · SYSTEM DESIGN",
        "language": "english",
        "output_name": "sysdesign_cdn_explainer.mp4",
        "format": "16:9",
        "fps": 30,
        "render_profile": "fast_30fps",
        "voice": "en-US-AndrewMultilingualNeural",
        "voice_speed": 1.0,
        "consistent_voice": True,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "music_preset": "veritasium_curious",
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": "cloud_blueprint_grid",
        "worldChrome": "system_blueprint",
        "style": cdn_style,
        "scenes": [
            {
                "id": "cdn_hook",
                "start": 0.0,
                "end": 5.2,
                "effect": "snap_zoom",
                "stageStyle": "cloud_blueprint_grid",
                "worldChrome": "system_blueprint",
                "transition": "cross_zoom",
                "cameraRig": "push_in",
                "voiceEnergy": "hook",
                "microLabel": "01 · PROBLEM HOOK",
                "counterLabel": "01 / 05",
                "text": "Why can the exact same website load smoothly in one country yet feel painfully slow everywhere else?",
                "data": {
                    "icon": "globe",
                    "subtitle": "WEB PERFORMANCE BOTTLENECK",
                    "title": "Why Websites Feel Slow Globally",
                    "number": "HIGH RTT",
                    "unit": "PHYSICAL DISTANCE & HOPS",
                    "items": [
                        "Packets Travel Across Continents",
                        "Multiple Network Hops Add Delay",
                        "One Origin Answers Every User",
                    ],
                },
                "popups": [
                    {
                        "id": "pu_cdn_hook",
                        "text": "LATENCY PENALTY",
                        "subtext": "Distance + hops delay every response",
                        "badge": "BOTTLENECK",
                        "icon": "clock",
                        "position": "upper-right",
                        "styleKind": "warning_tag",
                        "delaySec": 0.6,
                        "durationSec": 4.2,
                    }
                ],
            },
            {
                "id": "cdn_origin_bottleneck",
                "start": 5.2,
                "end": 11.4,
                "effect": "sys_cdn_topology",
                "stageStyle": "cloud_blueprint_grid",
                "worldChrome": "system_blueprint",
                "transition": "slide_left",
                "cameraRig": "slow_push",
                "voiceEnergy": "normal",
                "microLabel": "02 · WITHOUT A CDN",
                "counterLabel": "02 / 05",
                "text": "Without a CDN, every user request travels all the way to one central origin server, driving up latency and server load.",
                "data": {
                    "icon": "server",
                    "subtitle": "DIRECT ORIGIN ROUTING",
                    "title": "Single Origin Handles Global Traffic",
                    "number": "NO CDN · SINGLE ORIGIN",
                    "unit": "HIGH LATENCY & ORIGIN LOAD",
                    "items": [
                        "Far visitors wait for long round-trip packets",
                        "Repeated static files keep hitting origin",
                        "Traffic spikes risk slowing or overloading origin",
                    ],
                    "sourceNote": "Source: Cloudflare Learning Center (CDN Basics)",
                },
            },
            {
                "id": "cdn_edge_routing",
                "start": 11.4,
                "end": 17.8,
                "effect": "orbital_solar_system",
                "stageStyle": "cloud_blueprint_grid",
                "worldChrome": "system_blueprint",
                "transition": "zoom_in",
                "cameraRig": "orbit_tilt",
                "voiceEnergy": "lesson",
                "microLabel": "03 · CDN & EDGE SERVERS",
                "counterLabel": "03 / 05",
                "text": "A Content Delivery Network solves this by placing proxy edge servers inside regional Points of Presence closest to your users.",
                "data": {
                    "icon": "network",
                    "subtitle": "ANYCAST · NEAREST EDGE POP",
                    "title": "Global Edge Network Around Origin",
                    "number": "EDGE POPS",
                    "items": [
                        "Europe PoP",
                        "Asia PoP",
                        "Americas PoP",
                        "Origin Core",
                    ],
                },
                "popups": [
                    {
                        "id": "pu_cdn_edge",
                        "text": "ANYCAST ROUTING",
                        "subtext": "Nearest Edge PoP serves request",
                        "badge": "CLOUDFLARE DOCS",
                        "icon": "network",
                        "position": "upper-left",
                        "styleKind": "proof_badge",
                        "delaySec": 0.6,
                        "durationSec": 4.4,
                    }
                ],
            },
            {
                "id": "cdn_caching_flow",
                "start": 17.8,
                "end": 25.0,
                "effect": "sys_cache_flow",
                "stageStyle": "cloud_blueprint_grid",
                "worldChrome": "system_blueprint",
                "transition": "smooth_slide",
                "cameraRig": "auto",
                "voiceEnergy": "normal",
                "microLabel": "04 · CACHING HIT vs MISS",
                "counterLabel": "04 / 05",
                "text": "On a first cache miss, the edge server fetches and stores assets once; every cache hit after delivers locally without contacting origin.",
                "data": {
                    "icon": "layers",
                    "subtitle": "SHARED EDGE CACHE · HTTP RFC 9111",
                    "title": "Cache Miss Fetches Once · Cache Hit Flies",
                    "number": "HIT vs MISS",
                    "items": [
                        "1st Visit (Cache Miss): Edge fetches Origin once & caches a copy",
                        "Next Visits (Cache Hit): Nearest Edge responds directly to user",
                        "Controlled via HTTP Cache-Control (e.g. public, s-maxage)",
                    ],
                    "sourceNote": "Source: MDN HTTP Caching (RFC 9111) · Cloudflare Docs",
                },
                "popups": [
                    {
                        "id": "pu_cdn_cache",
                        "text": "EDGE CACHE HIT",
                        "subtext": "Origin bypassed on cached assets",
                        "badge": "RFC 9111",
                        "icon": "shield-check",
                        "position": "upper-right",
                        "styleKind": "proof_badge",
                        "delaySec": 0.7,
                        "durationSec": 4.8,
                    }
                ],
            },
            {
                "id": "cdn_payoff_cta",
                "start": 25.0,
                "end": 31.8,
                "effect": "before_after_slider",
                "stageStyle": "cloud_blueprint_grid",
                "worldChrome": "system_blueprint",
                "transition": "cross_zoom",
                "cameraRig": "push_in",
                "voiceEnergy": "cta",
                "microLabel": "05 · PERFORMANCE GAIN & CTA",
                "counterLabel": "05 / 05",
                "text": "The result is lower latency worldwide, far less load on your origin server, and smoother website performance. Try adding proper Cache-Control headers today!",
                "data": {
                    "icon": "zap",
                    "subtitle": "ARCHITECTURE RESULT",
                    "title": "Without CDN vs With Edge Caching",
                    "number": "LOW RTT",
                    "items": [
                        "Without CDN: Cross-continent hops · Repeated origin reads · Higher load",
                        "With CDN Edge: Nearest PoP reply · Origin shielded · Faster global loads",
                    ],
                },
                "popups": [
                    {
                        "id": "pu_cdn_cta",
                        "text": "ADD CACHE-CONTROL",
                        "subtext": "Save bandwidth & cut latency",
                        "badge": "ACTION STEP",
                        "icon": "rocket",
                        "position": "upper-right",
                        "styleKind": "stat_chip",
                        "delaySec": 0.65,
                        "durationSec": 4.2,
                    }
                ],
            },
        ],
    }
    cdn_proj["script"] = " ".join(s["text"] for s in cdn_proj["scenes"])
    cdn_bp = _attach_theme_ref(
        cdn_proj,
        theme_id="sysdesign_cdn_explainer",
        theme_name="System Design · CDN & Edge Routing Explainer (Monish Style)",
        version="v1.0",
        source_url="https://www.facebook.com/share/v/1ARspZeMLf/",
        source_label="Tech With Monish · CDN & Edge Server System Design (fb.com/share/v/1ARspZeMLf)",
        category="AI & Motion",
    )
    cdn_prompt = (
        "Generate a dokkholab_llm_v2 JSON video in the 'System Design · CDN & Edge Routing Explainer (Monish Style)' world (`sysdesign_cdn_explainer`).\n"
        "Use clear, factually verified engineering visuals without invented metrics:\n"
        "1. `snap_zoom` (01 · PROBLEM HOOK — real-world user latency symptom)\n"
        "2. `sys_cdn_topology` (02 · BOTTLENECK — direct cross-continent origin routing vs nearest PoP)\n"
        "3. `orbital_solar_system` (03 · ARCHITECTURE — central origin surrounded by regional edge nodes)\n"
        "4. `sys_cache_flow` (04 · CACHE LIFECYCLE — Cache Miss origin fetch vs Cache Hit + Cache-Control header)\n"
        "5. `before_after_slider` (05 · IMPACT & CTA — Without CDN vs With CDN + actionable takeaway)\n"
        "Topic: [ENTER SYSTEM DESIGN / CLOUD ARCHITECTURE TOPIC HERE]. Return ONLY valid dokkholab_llm_v2 JSON."
    )
    themes.append(
        {
            "id": "sysdesign_cdn_explainer",
            "name": "System Design · CDN & Edge Routing Explainer (Monish Style)",
            "version": "v1.0",
            "category": "AI & Motion",
            "featured": True,
            "full_sample": True,
            "preserve_scenes": True,
            "source_url": "https://www.facebook.com/share/v/1ARspZeMLf/",
            "source_channel": "Tech With Monish (Reference Topic)",
            "source_label": "Tech With Monish · CDN & Edge Caching Reference (fb.com/share/v/1ARspZeMLf)",
            "description": "16:9 system-design blueprint explainer illustrating slow direct-to-origin loading, CDN Anycast routing to the nearest Edge Server (PoP), Cache Hit vs. Cache Miss flows with Cache-Control headers, reduced latency/origin load, and actionable CTA.",
            "reusable_prompt": cdn_prompt,
            "extracted_rules": extract_style_rules(
                cdn_bp,
                pacing_notes="Clear 5-7s engineering explanation beats: symptom hook -> origin bottleneck topology -> global PoP ring -> cache hit/miss lifecycle -> before/after CTA",
                layout_rule="Dark cloud-blueprint stage (#060B16) with sky-cyan routing lines (#38BDF8) and cache-hit emerald (#22C55E), verified source footers & crisp word-pill captions",
            ),
            "blueprint_json": cdn_bp,
            "is_custom": False,
        }
    )

    for th in themes:
        tid = str(th["id"])
        bp = th.get("blueprint_json") or {}
        st_id = str(bp.get("stageStyle") or (bp.get("style") or {}).get("stage_id") or "dokkholab_grid")
        wp = get_world_profile(tid, st_id)
        chrome = str(wp.get("world_chrome") or "neon_cyber")

        bp["worldChrome"] = chrome
        if isinstance(bp.get("style"), dict):
            bp["style"]["world_chrome"] = chrome

        orig_scenes = list(bp.get("scenes") or [])
        target_count = len(orig_scenes) if th.get("preserve_scenes") else 20
        lang = str(bp.get("language") or "english")
        topic_hint = str(bp.get("title") or th.get("name") or "Core Concept")

        # Keep signature handcrafted copy/scene0, upgrade repeated effects to distinct world slides + add chrome & popups
        merged_scenes: list[dict[str, Any]] = []
        used_effects: list[str] = []
        world_seq = list(wp.get("slide_sequence") or [])
        for idx_s, sc in enumerate(orig_scenes):
            sc_copy = copy.deepcopy(sc)
            sc_copy["worldChrome"] = chrome
            eff_cur = str(sc_copy.get("effect") or "snap_zoom")
            if idx_s > 0 and eff_cur in used_effects:
                unused_pool = [e for e in world_seq if e not in used_effects] or [e for e in world_seq if e != eff_cur]
                if unused_pool:
                    eff_cur = smart_pick_effect_for_text(
                        f"{sc_copy.get('text', '')} {(sc_copy.get('data') or {}).get('title', '')}",
                        idx_s,
                        target_count,
                        unused_pool,
                        used_effects[-1] if used_effects else "",
                    )
                    sc_copy["effect"] = eff_cur
            if not sc_copy.get("popups") and (idx_s == 0 or idx_s % 2 == 0):
                dt = sc_copy.get("data") or {}
                sc_copy["popups"] = [
                    build_scene_popup(
                        idx_s,
                        text=str(dt.get("number") or sc_copy.get("microLabel") or f"BEAT {idx_s + 1:02d}"),
                        subtext=str(dt.get("unit") or dt.get("title") or "")[:30],
                        badge="FEATURE" if lang == "english" else "হাইলাইট",
                        icon=str(dt.get("icon") or "zap"),
                        style_kind="stat_chip",
                        delay_sec=0.55,
                    )
                ]
            merged_scenes.append(sc_copy)
            used_effects.append(eff_cur)

        if len(merged_scenes) < target_count:
            extra_pool = build_world_showcase_scenes(
                tid,
                topic_label=topic_hint,
                stage_id=st_id,
                lang=lang,
                style=bp.get("style"),
            )
            cursor = float(merged_scenes[-1]["end"]) if merged_scenes else 0.0
            # Prioritize slides whose effect hasn't been seen yet in this theme so every slide feels fresh
            unseen = [s for s in extra_pool if s["effect"] not in used_effects]
            remainder = [s for s in extra_pool if s["effect"] in used_effects]
            ordered_extras = unseen + remainder
            for extra in ordered_extras:
                if len(merged_scenes) >= target_count:
                    break
                if used_effects and extra["effect"] == used_effects[-1]:
                    continue
                ex_copy = copy.deepcopy(extra)
                span = max(3.5, round(float(ex_copy["end"]) - float(ex_copy["start"]), 2))
                ex_copy["id"] = f"scene_{len(merged_scenes) + 1}"
                ex_copy["start"] = round(cursor, 2)
                ex_copy["end"] = round(cursor + span, 2)
                cursor += span
                used_effects.append(str(ex_copy["effect"]))
                merged_scenes.append(ex_copy)

        total_n = len(merged_scenes)
        for idx_n, sc in enumerate(merged_scenes, start=1):
            sc["counterLabel"] = f"{idx_n:02d} / {total_n:02d}"
        if merged_scenes:
            bp["scenes"] = merged_scenes
            bp["duration"] = round(float(merged_scenes[-1]["end"]), 2)
            bp["script"] = " ".join((s.get("text") or "").strip() for s in merged_scenes)

        th["blueprint_json"] = bp
        th["world_profile"] = wp
        th["extracted_rules"] = extract_style_rules(
            bp,
            pacing_notes=(th.get("extracted_rules") or {}).get("pacing", {}).get("notes", ""),
            layout_rule=(th.get("extracted_rules") or {}).get("layout", {}).get("composition", ""),
        )
        if not th.get("reusable_prompt"):
            eff_list = ", ".join((wp.get("slide_sequence") or [])[:12])
            th["reusable_prompt"] = (
                f"Generate a dokkholab_llm_v2 JSON video in the '{th['name']}' world (`target_theme_id`: '{tid}').\n"
                f"World Identity: {wp['visual_identity']}\n"
                f"Format: {bp.get('format', '16:9')}, language: {bp.get('language', 'english')}, stageStyle: '{st_id}', worldChrome: '{chrome}'.\n"
                f"Create 15 to 28 non-repeating scenes rotating across this world's slide designs: [{eff_list}].\n"
                f"Include world-styled `popups[]` on key scenes, real `chartData`/`chartLabels` on data slides, concrete `data.imageQuery` phrases, and keep `themeRef` & `style` intact.\n"
                "Topic: [ENTER YOUR TOPIC HERE]. Return ONLY valid dokkholab_llm_v2 JSON."
            )

    return themes


def list_themes() -> list[dict[str, Any]]:
    """Return all curated + user-added reference themes enriched with sample MP4 state, favorites, and recency."""
    state = _load_user_state()
    fav_set = set(state.get("favorites") or [])
    recent_map: dict[str, str] = state.get("recent") or {}

    combined = _build_builtin_themes() + _load_custom_themes()
    enriched: list[dict[str, Any]] = []
    for item in combined:
        tid = str(item["id"])
        entry = copy.deepcopy(item)
        entry.update(_sample_media_info(tid))
        entry["is_favorite"] = tid in fav_set
        entry["last_used_at"] = recent_map.get(tid, "")
        enriched.append(entry)
    return enriched


def get_theme(theme_id: str) -> dict[str, Any] | None:
    for t in list_themes():
        if t["id"] == theme_id:
            return t
    return None


def toggle_theme_favorite(theme_id: str) -> dict[str, Any]:
    state = _load_user_state()
    favs = list(state.get("favorites") or [])
    if theme_id in favs:
        favs = [x for x in favs if x != theme_id]
        is_fav = False
    else:
        favs.append(theme_id)
        is_fav = True
    state["favorites"] = favs
    _save_user_state(state)
    return {"theme_id": theme_id, "is_favorite": is_fav}


def mark_theme_used(theme_id: str) -> None:
    if not theme_id:
        return
    state = _load_user_state()
    recent = dict(state.get("recent") or {})
    recent[theme_id] = _now_iso()
    state["recent"] = recent
    _save_user_state(state)


def _parse_reference_url(url: str) -> dict[str, str]:
    raw = (url or "").strip()
    if not raw:
        raise ValueError("Reference video or channel URL is required.")
    if not raw.startswith(("http://", "https://")):
        raw = f"https://{raw}"
    parsed = urllib.parse.urlparse(raw)
    host = (parsed.netloc or "").lower()

    video_id = ""
    channel = ""
    if "youtu.be" in host:
        video_id = parsed.path.strip("/").split("/")[0]
    elif "youtube.com" in host:
        qs = urllib.parse.parse_qs(parsed.query)
        if qs.get("v"):
            video_id = qs["v"][0]
        elif "/shorts/" in parsed.path:
            video_id = parsed.path.split("/shorts/")[-1].split("/")[0]
        elif "/@" in parsed.path:
            channel = "@" + parsed.path.split("/@")[-1].split("/")[0]
    elif "facebook.com" in host or "fb.watch" in host:
        if "/reel/" in parsed.path:
            video_id = parsed.path.split("/reel/")[-1].strip("/").split("/")[0]
        elif "/share/v/" in parsed.path:
            video_id = parsed.path.split("/share/v/")[-1].strip("/").split("/")[0]
        elif "/share/r/" in parsed.path:
            video_id = parsed.path.split("/share/r/")[-1].strip("/").split("/")[0]

    label = raw
    author = channel or ("Facebook Reel" if ("facebook.com" in host or "fb.watch" in host) else parsed.netloc or "Reference Link")
    if ("facebook.com" in host or "fb.watch" in host) and video_id:
        label = f"Facebook Reel ({video_id})"
    # Best-effort public oEmbed title lookup (fast 2.5s timeout; never blocks offline)
    if "youtube.com" in host or "youtu.be" in host:
        try:
            oembed_url = f"https://www.youtube.com/oembed?url={urllib.parse.quote(raw, safe='')}&format=json"
            req = urllib.request.Request(oembed_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=2.5) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                if data.get("title"):
                    label = f"{data['title']} ({video_id})" if video_id else str(data["title"])
                if data.get("author_name"):
                    author = str(data["author_name"])
        except Exception:
            if video_id:
                label = f"YouTube Video ({video_id})"
            elif channel:
                label = f"YouTube Channel ({channel})"

    return {"url": raw, "video_id": video_id, "channel": author, "label": label}


def _extract_thumbnail_palette(thumbnail_url: str) -> dict[str, str] | None:
    """Best-effort color palette extraction from public video thumbnail (no fabrication on failure)."""
    if not thumbnail_url:
        return None
    try:
        import io
        from PIL import Image

        req = urllib.request.Request(thumbnail_url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=2.5) as resp:
            raw_bytes = resp.read(1_200_000)
        img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
        img.thumbnail((96, 96))
        # Crop outer black bars often present on YouTube letterboxed thumbnails
        w, h = img.size
        if w > 32 and h > 32:
            img = img.crop((int(w * 0.08), int(h * 0.12), int(w * 0.92), int(h * 0.88)))
        q = img.quantize(colors=8, method=Image.Quantize.MEDIANCUT)
        palette = q.getpalette() or []
        counts = sorted(q.getcolors() or [], key=lambda x: -x[0])
        candidates: list[tuple[int, tuple[int, int, int], float, float]] = []
        for cnt, idx in counts:
            base = idx * 3
            if base + 2 >= len(palette):
                continue
            r, g, b = palette[base], palette[base + 1], palette[base + 2]
            lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
            cmax = max(r, g, b) / 255.0
            cmin = min(r, g, b) / 255.0
            sat = (cmax - cmin) / cmax if cmax > 0 else 0.0
            candidates.append((cnt, (r, g, b), lum, sat))
        if not candidates:
            return None

        def _hex(rgb: tuple[int, int, int]) -> str:
            return f"#{rgb[0]:02X}{rgb[1]:02X}{rgb[2]:02X}"

        # Dominant background tone & most vibrant accent color
        dom_cnt, dom_rgb, dom_lum, _ = candidates[0]
        is_light = dom_lum > 0.62
        vibrant = sorted(candidates, key=lambda c: (c[3] * (0.4 + 0.6 * abs(c[2] - (0.85 if is_light else 0.2)))), reverse=True)
        acc_rgb = vibrant[0][1] if vibrant and vibrant[0][3] >= 0.22 else ((255, 107, 26) if not is_light else (79, 70, 229))
        sec_rgb = vibrant[1][1] if len(vibrant) > 1 and vibrant[1][3] >= 0.18 else ((56, 189, 248) if not is_light else (14, 165, 233))

        bg_hex = _hex(dom_rgb) if (dom_lum < 0.24 or dom_lum > 0.80) else ("#F6F7FB" if is_light else "#0B0F17")
        card_hex = "#FFFFFF" if is_light else "#121926"
        return {
            "is_light": "1" if is_light else "0",
            "bg_color": bg_hex,
            "card_bg": card_hex,
            "accent_color": _hex(acc_rgb),
            "accent_secondary": _hex(sec_rgb),
            "text_color": "#0F172A" if is_light else "#F8FAFC",
            "muted_color": "#475569" if is_light else "#94A3B8",
        }
    except Exception:
        return None


def _inspect_video_link_metadata(url: str) -> dict[str, Any]:
    """Fetch honest metadata (title, author, aspect ratio, description, optional thumbnail colors) from a link."""
    ref = _parse_reference_url(url)
    raw = ref["url"]
    parsed = urllib.parse.urlparse(raw)
    host = (parsed.netloc or "").lower()
    path_l = (parsed.path or "").lower()

    signals: list[str] = [f"Parsed URL ({parsed.netloc or 'link'})"]
    title = ref["label"]
    author = ref["channel"]
    description = ""
    thumb_url = ""
    inferred_format = "9:16" if any(k in path_l or k in host for k in ("/shorts/", "/reel/", "/reels/", "fb.watch", "tiktok.com")) else "16:9"

    if "youtube.com" in host or "youtu.be" in host:
        try:
            oembed_url = f"https://www.youtube.com/oembed?url={urllib.parse.quote(raw, safe='')}&format=json"
            req = urllib.request.Request(oembed_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=2.5) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            if data.get("title"):
                title = str(data["title"]).strip()
                ref["label"] = f"{title} ({ref['video_id']})" if ref["video_id"] else title
            if data.get("author_name"):
                author = str(data["author_name"]).strip()
                ref["channel"] = author
            if data.get("thumbnail_url"):
                thumb_url = str(data["thumbnail_url"]).strip()
            w = int(data.get("width") or 0)
            h = int(data.get("height") or 0)
            if w > 0 and h > 0 and h > w:
                inferred_format = "9:16"
            signals.append("YouTube oEmbed metadata fetched")
        except Exception:
            signals.append("YouTube oEmbed unavailable — using URL pattern inference")
    else:
        # Lightweight public HTML meta lookup (capped at 64KB, 2.5s timeout)
        try:
            req = urllib.request.Request(raw, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=2.5) as resp:
                html_txt = resp.read(65536).decode("utf-8", errors="ignore")
            m_og = re.search(r'<meta[^>]+property=["\']og:title["\'][^>]+content=["\']([^"\']+)["\']', html_txt, re.I)
            m_desc = re.search(r'<meta[^>]+(?:property=["\']og:description["\']|name=["\']description["\'])[^>]+content=["\']([^"\']+)["\']', html_txt, re.I)
            m_img = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html_txt, re.I)
            if m_og and m_og.group(1).strip():
                title = m_og.group(1).strip()
                ref["label"] = title[:80]
                signals.append("Page OpenGraph title extracted")
            if m_desc and m_desc.group(1).strip():
                description = m_desc.group(1).strip()[:240]
            if m_img and m_img.group(1).strip().startswith("http"):
                thumb_url = m_img.group(1).strip()
        except Exception:
            signals.append("Target page metadata unavailable/restricted — using link & topic heuristics")

    palette = _extract_thumbnail_palette(thumb_url) if thumb_url else None
    if palette:
        signals.append("Sampled dominant & accent colors from thumbnail")

    # Language detection across title + author + description
    combined_txt = f"{title} {author} {description}"
    is_bangla = bool(re.search(r"[\u0980-\u09FF]", combined_txt)) or any(
        k in combined_txt.lower() for k in ("bangla", "bengali", "ek kothay", "বাংলা")
    )

    return {
        "ref": ref,
        "title": title,
        "author": author,
        "description": description,
        "thumbnail_url": thumb_url,
        "palette": palette,
        "inferred_format": inferred_format,
        "inferred_language": "bangla" if is_bangla else "english",
        "signals": signals,
    }


def _classify_world_for_link(
    *,
    title: str,
    author: str,
    description: str,
    inferred_format: str,
    inferred_language: str,
    style_hint: str = "",
    topic_override: str = "",
    is_light_thumb: bool | None = None,
) -> tuple[str, str]:
    """Match extracted video signals & user hint to the best curated 16-slide Studio world."""
    hay = f"{title} {author} {description} {style_hint} {topic_override}".lower()

    if any(k in hay for k in ("before/after", "before after", "color grade", "teal", "creator reel", "dm me", "video editing")):
        return "fb_creator_before_after", "Detected before/after creator showcase / editing reel pattern."
    if any(k in hay for k in ("waveform", "voice clone", "podcast", "audio essay", "spoken word")):
        return "fb_apiary_voice_promo", "Matched audio waveform & minimal narrative voice world."
    if any(k in hay for k in ("ek kothay", "cartoon", "physics", "fridge", "how does", "biology", "science for", "স্বাস্থ্য", "বিজ্ঞান")):
        return "fb_ek_kothay_bn", "Matched 3D cartoon educational explainer with analogy diagrams."
    if any(k in hay for k in ("top 10", "countdown", "breakthrough", "singularity", "next shore", "exponential", "documentary", "space")):
        return "ref_nextshore_countdown", "Matched dark countdown documentary constellation world."
    if any(k in hay for k in ("aiseeking", "arxiv", "paper", "benchmark", "latency", "research", "llm", "distill", "model")):
        return "ref_aiseeking_blood", "Matched editorial paper + crimson technical benchmark world."
    if any(k in hay for k in ("terminal", "cli", "docker", "git", "python", "coding", "developer", "bug", "debug", "api")):
        return "dev_terminal_16x9", "Matched developer matrix terminal & architecture HUD world."
    if any(k in hay for k in ("fintech", "finance", "bank", "money", "pricing", "fee", "salary", "roi", "scholarship", "budget", "টাকা")):
        return "was_fintech_lime_orbit", "Matched deep-teal fintech & numeric economics world."
    if any(k in hay for k in ("bento", "analytics", "metric", "report", "growth chart", "kpi", "dashboard")):
        return "was_upsend_bento", "Matched high-contrast Bento analytics & KPI world."
    if any(k in hay for k in ("receipt", "transparent", "audit", "breakdown", "fact check", "glass")):
        return "was_blessedroot_glass", "Matched frosted glass proof & transparent breakdown world."
    if any(k in hay for k in ("news", "breaking", "trend", "weekly", "update")) and inferred_language == "bangla":
        return "ai_news_bangla_v1", "Matched Bangladeshi Bangla high-tempo news & insight reels world."
    if any(k in hay for k in ("news", "breaking", "trend", "ai ")) and inferred_format == "9:16":
        return "ai_news_english_v1", "Matched vertical viral AI news & breakdown reels world."
    if is_light_thumb is True:
        return "was_infinity_saas", "Matched clean light editorial/SaaS frosted-window visual world."
    if is_light_thumb is False and inferred_format == "9:16":
        return "was_kinetic_dark_spline", "Matched dark neon kinetic motion-spline world."
    if any(k in hay for k in ("workflow", "agent", "pipeline", "automation")):
        return "was_flike_ai_flow", "Matched cobalt node-flow pipeline explainer world."
    return "was_editorial_2d", "Matched warm orbital studio explainer world with 16 diverse slide designs."


def instant_link_to_blueprint(
    *,
    source_url: str,
    topic_override: str = "",
    style_hint: str = "",
    format_override: str = "",
    language_override: str = "",
    duration_minutes: float = 1.0,
    sample_thumbnail_colors: bool = True,
) -> dict[str, Any]:
    """Analyze a video link, infer its visual world & 15-30 slide structure, and return copyable JSON + AI Remix Prompt."""
    from config_templates import build_explanatory_project

    meta = _inspect_video_link_metadata(source_url)
    ref = meta["ref"]
    fmt = format_override if format_override in ("16:9", "9:16", "4:5", "1:1") else meta["inferred_format"]
    lang = language_override if language_override in ("english", "bangla") else meta["inferred_language"]
    pal = meta["palette"] if sample_thumbnail_colors else None
    is_light_thumb = (pal["is_light"] == "1") if pal else None

    world_id, match_reason = _classify_world_for_link(
        title=meta["title"],
        author=meta["author"],
        description=meta["description"],
        inferred_format=fmt,
        inferred_language=lang,
        style_hint=style_hint,
        topic_override=topic_override,
        is_light_thumb=is_light_thumb,
    )
    base_theme = get_theme(world_id) or get_theme("was_infinity_saas") or list_themes()[0]
    base_bp = copy.deepcopy(base_theme["blueprint_json"])
    wp = copy.deepcopy(base_theme.get("world_profile") or get_world_profile(base_theme["id"], str(base_bp.get("stageStyle") or "")))

    style = copy.deepcopy(base_bp.get("style") or DEFAULT_STYLE)
    colors_source = "Matched curated world palette"
    if pal:
        bg_hex = str(style.get("bg_color") or "#0B0F14").lstrip("#")
        base_lum = 0.2
        if len(bg_hex) == 6:
            try:
                base_lum = (0.299 * int(bg_hex[0:2], 16) + 0.587 * int(bg_hex[2:4], 16) + 0.114 * int(bg_hex[4:6], 16)) / 255.0
            except Exception:
                base_lum = 0.2
        base_is_light = base_lum > 0.55
        style["accent_color"] = pal["accent_color"]
        style["accent_secondary"] = pal["accent_secondary"]
        if bool(is_light_thumb) == base_is_light:
            style["bg_color"] = pal["bg_color"]
            style["card_bg"] = pal["card_bg"]
            style["text_color"] = pal["text_color"]
            style["muted_color"] = pal["muted_color"]
            colors_source = "Extracted palette (surface + accent) from video thumbnail"
        else:
            colors_source = "Extracted thumbnail accent applied onto world-calibrated surface"

    topic_seed = (
        topic_override.strip()
        or meta["description"].strip()
        or f"{meta['title']}. Explain clearly with hook, mechanism anatomy, myth-busting comparison, benchmark proof, equation, timeline, debate, and clear summary."
    )
    vid_title = (topic_override.strip()[:60] if topic_override.strip() else meta["title"][:64]) or "Link-Inspired Video"
    mins = max(1.0, min(10.0, float(duration_minutes or 1.0)))

    slug = re.sub(r"[^a-z0-9]+", "_", vid_title.lower()).strip("_")[:28] or "instant_link"
    generated_id = f"link_{slug}_{int(time.time()) % 10000}"

    proj = build_explanatory_project(
        topic_seed,
        title=vid_title,
        duration_minutes=mins,
        lang_override=lang,
        style=style,
        fmt=fmt,
        music_preset=str(base_bp.get("music_preset") or "orbital_hans"),
        preferred_effects=list(wp.get("slide_sequence") or []),
        theme_id=base_theme["id"],
    )
    proj["id"] = generated_id
    proj["output_name"] = f"{generated_id}.mp4"
    proj["worldChrome"] = wp["world_chrome"]
    proj.setdefault("style", {})["world_chrome"] = wp["world_chrome"]
    proj = _attach_theme_ref(
        proj,
        theme_id=base_theme["id"],
        theme_name=f"Link-Matched: {vid_title[:42]} ({base_theme['name']})",
        version="v1.0-link",
        source_url=ref["url"],
        source_label=ref["label"],
        category=base_theme["category"],
    )

    sig_effects = [s.get("effect_id") for s in (wp.get("signature_slides_and_designs") or [])]
    ai_modify_prompt = "\n".join(
        [
            "You are adapting an extracted DokkhoLab Studio video design structure to a brand-new topic.",
            f"REFERENCE LINK: {ref['url']} ({ref['label']} · {ref['channel']})",
            f"EXTRACTED WORLD: {base_theme['id']} (`worldChrome`: '{wp['world_chrome']}', `stageStyle`: '{proj.get('stageStyle')}', `format`: '{fmt}', `language`: '{lang}')",
            "INSTRUCTIONS:",
            "1. KEEP `schema`, `worldChrome`, `stageStyle`, `style` palette/typography/captions, `themeRef`, and `voice` intact so the exact visual structure & framing is preserved.",
            f"2. Replace `title` and `scenes[]` with a complete {int(round(mins * 15))}-{int(round(mins * 20))} non-repeating slide script about MY NEW TOPIC below.",
            f"3. Rotate diverse slide types from this world's repertoire: [{', '.join(sig_effects[:14])}] — NEVER repeat the same `effect` two scenes in a row.",
            "4. Include rich `data` (`title`, `number`, `items[]`, `chartData[]`, `chartLabels[]`, `icon`, `imageQuery`) + world-matched timed `popups[]` on alternating scenes.",
            "5. If Language is Bangla, write pure conversational Bangladeshi Bangla (`আপনি/আপনার`, `পার্সেন্ট` not `শতাংশ`, voice `bn-BD-PradeepNeural`).",
            "6. Return ONLY valid JSON ready to paste directly into DokkhoLab Studio ('Paste AI JSON').",
            "",
            "MY NEW TOPIC: [REPLACE THIS WITH YOUR TOPIC / SCRIPT IDEA]",
            "",
            json.dumps(proj, ensure_ascii=False, indent=2),
        ]
    )

    unique_effs = len({s.get("effect") for s in (proj.get("scenes") or [])})
    return {
        "analysis": {
            "source_url": ref["url"],
            "video_id": ref["video_id"],
            "title": meta["title"],
            "channel": meta["author"],
            "thumbnail_url": meta["thumbnail_url"],
            "detected_format": fmt,
            "detected_language": lang,
            "matched_world_id": base_theme["id"],
            "matched_world_name": base_theme["name"],
            "world_chrome": wp["world_chrome"],
            "match_reason": match_reason,
            "colors_source": colors_source,
            "signals": meta["signals"],
            "scene_count": len(proj.get("scenes") or []),
            "unique_slides": unique_effs,
            "popup_design_style": wp.get("popup_design_style", ""),
            "signature_slides": sig_effects,
        },
        "blueprint_json": proj,
        "ai_modify_prompt": ai_modify_prompt,
        "suggested_theme": {
            "name": meta["title"][:48] if meta["title"] and not meta["title"].startswith("http") else f"{meta['author']} Style",
            "version": "v1.0",
            "category": base_theme["category"],
            "base_theme_id": base_theme["id"],
            "format": fmt,
            "description": f"Instant link-extracted style ({wp['world_chrome']}) from {ref['label']}. {match_reason}",
        },
    }


def create_theme_from_link(
    *,
    source_url: str,
    name: str = "",
    version: str = "v1.0",
    category: str = "SaaS & Product",
    base_theme_id: str = "was_infinity_saas",
    description: str = "",
    custom_json: str | dict[str, Any] | None = None,
    format_override: str = "",
    accent_override: str = "",
    bg_override: str = "",
) -> dict[str, Any]:
    """Create a named Theme/Version entry from a channel/video reference link + optional extracted JSON."""
    ref_info = _parse_reference_url(source_url)
    base = get_theme(base_theme_id) or get_theme("was_infinity_saas") or list_themes()[0]

    clean_name = name.strip() or ref_info["label"][:56]
    clean_ver = (version or "v1.0").strip()
    if not clean_ver.startswith("v"):
        clean_ver = f"v{clean_ver}"
    clean_cat = category if category in THEME_CATEGORIES else base["category"]

    slug = re.sub(r"[^a-z0-9]+", "_", clean_name.lower()).strip("_")[:32] or "custom_ref"
    ver_slug = re.sub(r"[^a-z0-9]+", "_", clean_ver.lower()).strip("_")
    tid = f"ref_{slug}_{ver_slug}_{int(time.time()) % 10000}"

    if custom_json:
        from blueprint_library import import_and_repair_llm_json

        bp, _ = import_and_repair_llm_json(
            custom_json,
            format_override=format_override or None,
            resolve_media=False,
        )
    else:
        bp = copy.deepcopy(base["blueprint_json"])
        if format_override in ("9:16", "16:9", "4:5", "1:1"):
            bp["format"] = format_override

    if accent_override.strip():
        bp.setdefault("style", {})["accent_color"] = accent_override.strip()
    if bg_override.strip():
        bp.setdefault("style", {})["bg_color"] = bg_override.strip()

    bp["id"] = tid
    bp["title"] = clean_name
    bp["output_name"] = f"{tid}.mp4"
    wp = get_world_profile(base["id"], str(bp.get("stageStyle") or ""))
    bp["worldChrome"] = wp["world_chrome"]
    bp = _attach_theme_ref(
        bp,
        theme_id=tid,
        theme_name=clean_name,
        version=clean_ver,
        source_url=ref_info["url"],
        source_label=ref_info["label"],
        category=clean_cat,
    )

    rules = extract_style_rules(
        bp,
        pacing_notes=f"Reference style extracted from {ref_info['channel']}",
        layout_rule=f"{bp.get('format', '16:9')} template modeled after {ref_info['label']}",
    )

    entry = {
        "id": tid,
        "name": clean_name,
        "version": clean_ver,
        "category": clean_cat,
        "featured": True,
        "source_url": ref_info["url"],
        "source_channel": ref_info["channel"],
        "source_label": ref_info["label"],
        "description": description.strip() or f"Style reference extracted from {ref_info['label']}. Ready JSON blueprint.",
        "world_profile": wp,
        "extracted_rules": rules,
        "blueprint_json": bp,
        "is_custom": True,
        "created_at": _now_iso(),
    }

    existing = _load_custom_themes()
    existing.insert(0, entry)
    _save_custom_themes(existing)
    mark_theme_used(tid)
    return {**entry, **_sample_media_info(tid), "is_favorite": False, "last_used_at": _now_iso()}


def render_theme_sample(theme_id: str, fast: bool = True) -> dict[str, Any]:
    """Render a playable MP4 sample + crisp poster PNG for a theme (full multi-scene narrative for full_sample themes)."""
    from render import render_project

    theme = get_theme(theme_id)
    if not theme:
        raise ValueError(f"Theme '{theme_id}' not found.")

    SAMPLES_DIR.mkdir(parents=True, exist_ok=True)
    bp = copy.deepcopy(theme["blueprint_json"])
    scenes = copy.deepcopy(bp.get("scenes") or [])
    if not scenes:
        raise ValueError(f"Theme '{theme_id}' has no scenes.")

    use_full_narrative = bool(theme.get("full_sample"))
    # Always preview 5 genuinely distinct slide scenes (~8.5-15s) so gallery samples never look like a 2-slide loop!
    sample_scenes: list[dict[str, Any]] = []
    seen_sample_effs: set[str] = set()
    picked_raw: list[dict[str, Any]] = []
    for sc in scenes:
        ef = str(sc.get("effect") or "")
        if ef not in seen_sample_effs:
            picked_raw.append(sc)
            seen_sample_effs.add(ef)
        if len(picked_raw) >= 5:
            break
    if len(picked_raw) < min(5, len(scenes)):
        picked_raw = scenes[:5]

    cursor = 0.0
    for sc in picked_raw:
        orig_span = max(1.6, min(3.4 if use_full_narrative else 1.8, float(sc.get("end", 2.0)) - float(sc.get("start", 0.0))))
        sc_copy = copy.deepcopy(sc)
        sc_copy["start"] = round(cursor, 2)
        sc_copy["end"] = round(cursor + orig_span, 2)
        cursor += orig_span
        sample_scenes.append(sc_copy)
    total_dur = max(4.0, round(cursor, 2))

    sample_proj = copy.deepcopy(bp)
    sample_proj["id"] = f"sample_{theme_id}"
    sample_proj["output_name"] = f"{theme_id}.mp4"
    sample_proj["scenes"] = sample_scenes
    sample_proj["duration"] = total_dur
    sample_proj["script"] = " ".join((s.get("text") or "").strip() for s in sample_scenes)
    sample_proj["auto_sync_scenes"] = use_full_narrative
    sample_proj["render_profile"] = "fast_30fps" if (use_full_narrative or not fast) else "turbo_720p"
    sample_proj["fps"] = 30
    # Drop external network queries in fast sample renders if already resolved or keep clean icons
    for s in sample_proj["scenes"]:
        d = s.get("data") or {}
        if isinstance(d, dict):
            d.pop("imageQuery", None)

    probe = render_project(sample_proj, output_dir=SAMPLES_DIR, record_history=False)
    mp4_path = SAMPLES_DIR / f"{theme_id}.mp4"
    poster_path = SAMPLES_DIR / f"{theme_id}_poster.png"

    ffmpeg_exe, _ = find_ffmpeg_pair()
    if ffmpeg_exe and mp4_path.is_file():
        ts = min(max(0.8, float(probe.get("duration") or 4.0) * 0.22), 2.5)
        subprocess.run(
            [
                ffmpeg_exe,
                "-y",
                "-loglevel",
                "error",
                "-ss",
                f"{ts:.2f}",
                "-i",
                str(mp4_path),
                "-frames:v",
                "1",
                str(poster_path),
            ],
            capture_output=True,
            text=True,
        )

    return {
        "theme_id": theme_id,
        "probe": probe,
        **_sample_media_info(theme_id),
    }


def render_all_missing_samples() -> list[dict[str, Any]]:
    """Pre-render playable sample MP4s for any theme missing its sample file."""
    results: list[dict[str, Any]] = []
    for theme in list_themes():
        if not theme.get("sample_ready"):
            results.append(render_theme_sample(theme["id"], fast=True))
    return results
