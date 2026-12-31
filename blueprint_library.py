"""2,400 curated Style & Animation Blueprints + LLM JSON Export/Import validator for 1-to-10 min videos."""

from __future__ import annotations

import copy
import json
import re
from typing import Any

from config_templates import (
    DEFAULT_STYLE,
    EFFECTS_CATALOG,
    FORMAT_PRESETS,
    STAGES_CATALOG,
    VALID_EFFECT_IDS,
    detect_language,
    split_sentences,
)
from media_resolver import resolve_project_media
from worlds_catalog import build_scene_popup, get_world_profile

ICON_CATALOG: list[str] = [
    "sparkles", "rocket", "trending-up", "cpu", "bot", "code-2", "terminal", "shield-check",
    "lock", "globe", "graduation-cap", "book-open", "landmark", "wallet", "banknote", "clock",
    "calendar", "check-circle-2", "alert-triangle", "flame", "zap", "award", "briefcase", "building-2",
    "file-check-2", "plane", "train", "home", "heart-pulse", "search", "filter", "star",
    "bar-chart-3", "pie-chart", "layers", "target", "compass", "video", "mic", "headphones",
    "brain", "database", "cloud", "smartphone",
    "wind", "heart", "sliders", "message-square", "audio-waveform", "play",
    "scale", "git-compare", "newspaper", "globe-2", "map-pin", "stamp", "message-circle",
    "split-horizontal", "trophy", "check-square",
]

VALID_ICON_SET = set(ICON_CATALOG)
VALID_STAGES = {s["id"] for s in STAGES_CATALOG}
VALID_WORLD_CHROMES = {
    "auto", "pastel_macos", "editorial_paper", "terminal_hud", "neon_cyber",
    "midnight_constellation", "pixar_cartoon", "cinematic_reel", "dark_waveform",
    "bento_contrast", "swiss_brutalist",
}
VALID_TRANSITIONS = {
    "auto", "cross_zoom", "slide_up", "slide_left", "iris_wipe", "flip_3d", "flash_cut", "smooth_dissolve",
    "fade", "smooth_slide", "glitch_cut", "whip_pan", "zoom_in",
}
VALID_RIGS = {
    "auto", "push_in", "pull_out", "handheld_drift", "orbit_tilt", "punch_beat",
    "slow_push", "parallax", "kinetic_shake",
}
VALID_ENERGIES = {"hook", "normal", "lesson", "question", "cta", "calm"}

_ARCHETYPES: list[dict[str, Any]] = [
    {
        "id": "viral_pulse",
        "label": "Viral High-Retention (60s-90s)",
        "avg_beat_sec": 4.2,
        "effects": [
            "countdown_burst", "snap_zoom", "myth_vs_fact", "before_after_slider",
            "benchmark_bars", "anatomy_diagram", "concept_equation", "glitch_reveal",
            "growth_curve", "rank_ladder", "dialogue_debate", "notification_waterfall",
            "step_carousel_3d", "split_versus", "checklist_pop", "broll_overlay",
            "chat_takeover", "phone_mockup",
        ],
        "transitions": ["cross_zoom", "flash_cut", "whip_pan", "zoom_in", "iris_wipe"],
        "rigs": ["punch_beat", "handheld_drift", "orbit_tilt", "kinetic_shake"],
        "desc": "Fast 4s punchy non-repeating cuts built for hooks, myth-busting, charts & retention.",
    },
    {
        "id": "ai_pulse_news",
        "label": "AI News Breakdown (Hook -> Proof -> CTA)",
        "avg_beat_sec": 4.8,
        "effects": [
            "snap_zoom", "news_clipping", "myth_vs_fact", "benchmark_bars",
            "growth_curve", "anatomy_diagram", "map_global_network", "code_terminal",
            "kpi_trio", "concept_equation", "pros_cons_scale", "before_after_slider",
            "rank_ladder", "timeline_spine", "quote_spotlight", "checklist_pop",
            "chat_takeover", "phone_mockup",
        ],
        "transitions": ["cross_zoom", "slide_up", "slide_left", "iris_wipe"],
        "rigs": ["punch_beat", "push_in", "handheld_drift"],
        "desc": "Structured news cadence combining clippings, benchmarks, diagrams, myths & polls.",
    },
    {
        "id": "doc_explainer",
        "label": "Documentary Explainer (1-10 Min)",
        "avg_beat_sec": 5.2,
        "effects": [
            "magazine_cover", "ref_countdown_constellation", "map_global_network", "news_clipping",
            "anatomy_diagram", "timeline_spine", "myth_vs_fact", "pros_cons_scale",
            "benchmark_bars", "growth_curve", "document_contract", "concept_equation",
            "dolly_zoom", "pyramid_funnel", "quote_spotlight", "rank_ladder",
            "checklist_pop", "chat_takeover",
        ],
        "transitions": ["smooth_dissolve", "fade", "slide_up", "cross_zoom", "iris_wipe"],
        "rigs": ["push_in", "slow_push", "pull_out", "parallax"],
        "desc": "Deep documentary storytelling with maps, evidence clippings, timelines & scales.",
    },
    {
        "id": "saas_tutorial",
        "label": "SaaS & Tech Walkthrough",
        "avg_beat_sec": 4.8,
        "effects": [
            "was_saas_switcher", "before_after_slider", "concept_equation", "anatomy_diagram",
            "step_carousel_3d", "browser_window", "code_terminal", "studio_reveal",
            "benchmark_bars", "kpi_trio", "matrix_grid", "radial_gauge",
            "pros_cons_scale", "notification_waterfall", "checklist_pop", "document_contract",
            "phone_mockup", "chat_takeover",
        ],
        "transitions": ["slide_left", "iris_wipe", "flip_3d", "cross_zoom"],
        "rigs": ["push_in", "orbit_tilt", "pull_out"],
        "desc": "UI portals, Bento metrics, anatomy diagrams, step carousels & workflow demos.",
    },
    {
        "id": "editorial_issue",
        "label": "Editorial Magazine & Whitepaper Brief",
        "avg_beat_sec": 5.0,
        "effects": [
            "magazine_cover", "news_clipping", "ref_code_benchmark", "myth_vs_fact",
            "quote_spotlight", "highlight_zoom", "document_contract", "anatomy_diagram",
            "pros_cons_scale", "concept_equation", "card_fan", "split_versus",
            "paper_cutout", "timeline_spine", "rank_ladder", "checklist_pop",
            "dialogue_debate", "phone_mockup",
        ],
        "transitions": ["smooth_dissolve", "fade", "flip_3d", "slide_left", "slide_up"],
        "rigs": ["pull_out", "slow_push", "orbit_tilt", "push_in"],
        "desc": "Editorial mastheads, highlighted clippings, stamps, debates & contrast callouts.",
    },
    {
        "id": "data_research",
        "label": "Data Research & Live Benchmarks",
        "avg_beat_sec": 5.0,
        "effects": [
            "benchmark_bars", "was_bento_analytics", "growth_curve", "kpi_trio",
            "radial_gauge", "was_radar_crm", "pyramid_funnel", "rank_ladder",
            "pros_cons_scale", "matrix_grid", "map_global_network", "news_clipping",
            "document_contract", "myth_vs_fact", "split_versus", "timeline_spine",
            "quote_spotlight", "checklist_pop",
        ],
        "transitions": ["slide_up", "iris_wipe", "cross_zoom", "flip_3d"],
        "rigs": ["push_in", "pull_out", "orbit_tilt"],
        "desc": "Quantitative comparisons, bar races, curves, funnels & verified evidence cards.",
    },
    {
        "id": "was_saas_demo",
        "label": "@whatastory SaaS Product World",
        "avg_beat_sec": 4.6,
        "effects": [
            "was_saas_switcher", "was_bezier_flow", "before_after_slider", "concept_equation",
            "step_carousel_3d", "was_bento_analytics", "was_radar_crm", "benchmark_bars",
            "anatomy_diagram", "was_orbital_ribbons", "was_pastel_orbit", "pros_cons_scale",
            "myth_vs_fact", "browser_window", "checklist_pop", "was_glass_receipt",
            "phone_mockup", "chat_takeover",
        ],
        "transitions": ["cross_zoom", "slide_up", "iris_wipe", "smooth_dissolve"],
        "rigs": ["push_in", "orbit_tilt", "handheld_drift"],
        "desc": "WhatAStory SaaS showcase expanded with interactive diagrams, carousels & charts.",
    },
    {
        "id": "was_ai_explainer",
        "label": "@whatastory AI Motion Storytelling",
        "avg_beat_sec": 4.8,
        "effects": [
            "was_liquid_ai_core", "was_kinetic_spline", "anatomy_diagram", "was_bezier_flow",
            "concept_equation", "map_global_network", "was_fintech_orbit", "was_pastel_orbit",
            "benchmark_bars", "myth_vs_fact", "was_radar_crm", "was_glass_receipt",
            "was_orbital_ribbons", "dialogue_debate", "rank_ladder", "checklist_pop",
            "quote_spotlight", "phone_mockup",
        ],
        "transitions": ["iris_wipe", "cross_zoom", "flip_3d", "flash_cut"],
        "rigs": ["punch_beat", "push_in", "orbit_tilt"],
        "desc": "AI storytelling: neural cores, glowing splines, network maps & mechanism slides.",
    },
    {
        "id": "science_diagram",
        "label": "How-It-Works Science & Systems Diagram",
        "avg_beat_sec": 4.8,
        "effects": [
            "snap_zoom", "anatomy_diagram", "concept_equation", "myth_vs_fact",
            "before_after_slider", "dialogue_debate", "step_carousel_3d", "benchmark_bars",
            "growth_curve", "map_global_network", "pros_cons_scale", "timeline_spine",
            "matrix_grid", "pyramid_funnel", "document_contract", "checklist_pop",
            "quote_spotlight", "chat_takeover",
        ],
        "transitions": ["cross_zoom", "iris_wipe", "slide_up", "smooth_slide"],
        "rigs": ["push_in", "parallax", "orbit_tilt"],
        "desc": "Dedicated to mechanisms, physics, engineering & 'how things work' visualizations.",
    },
    {
        "id": "news_documentary",
        "label": "Global News & Deep Investigation",
        "avg_beat_sec": 5.0,
        "effects": [
            "countdown_burst", "news_clipping", "map_global_network", "document_contract",
            "timeline_spine", "ref_countdown_constellation", "myth_vs_fact", "benchmark_bars",
            "anatomy_diagram", "pros_cons_scale", "quote_spotlight", "highlight_zoom",
            "rank_ladder", "growth_curve", "dolly_zoom", "checklist_pop",
            "chat_takeover", "phone_mockup",
        ],
        "transitions": ["whip_pan", "zoom_in", "cross_zoom", "fade"],
        "rigs": ["slow_push", "parallax", "handheld_drift"],
        "desc": "Investigative news clippings, world maps, verified contracts & dramatic timelines.",
    },
    {
        "id": "myth_debate",
        "label": "Myth-Busting & Critical Debate",
        "avg_beat_sec": 4.5,
        "effects": [
            "glitch_reveal", "myth_vs_fact", "dialogue_debate", "pros_cons_scale",
            "before_after_slider", "split_versus", "benchmark_bars", "news_clipping",
            "concept_equation", "rank_ladder", "anatomy_diagram", "document_contract",
            "card_fan", "highlight_zoom", "checklist_pop", "quote_spotlight",
            "chat_takeover", "phone_mockup",
        ],
        "transitions": ["glitch_cut", "whip_pan", "cross_zoom", "flip_3d"],
        "rigs": ["punch_beat", "kinetic_shake", "push_in"],
        "desc": "Socratic debates, myth debunking, balanced trade-off scales & proof receipts.",
    },
    {
        "id": "cartoon_explainer",
        "label": "Animated Character & Story Explainer",
        "avg_beat_sec": 4.8,
        "effects": [
            "fb_cartoon_explainer", "dialogue_debate", "myth_vs_fact", "anatomy_diagram",
            "concept_equation", "before_after_slider", "step_carousel_3d", "pros_cons_scale",
            "benchmark_bars", "timeline_spine", "news_clipping", "growth_curve",
            "rank_ladder", "document_contract", "checklist_pop", "quote_spotlight",
            "chat_takeover", "phone_mockup",
        ],
        "transitions": ["smooth_slide", "cross_zoom", "iris_wipe", "fade"],
        "rigs": ["slow_push", "parallax", "handheld_drift"],
        "desc": "Story-led visual pedagogy blending 3D characters, dynamic diagrams & debates.",
    },
]

_COLOR_SIGNATURES: list[dict[str, str]] = [
    {"id": "native", "label": "Native Stage Signature", "accent_override": "", "accent2_override": "", "caption_style": "word_pill", "caption_anim": "word_pop"},
    {"id": "cobalt", "label": "Cobalt Pulse Pack", "accent_override": "#2563EB", "accent2_override": "#38BDF8", "caption_style": "karaoke_box", "caption_anim": "word_reveal_pop"},
    {"id": "crimson", "label": "Crimson Editorial Pack", "accent_override": "#E11D48", "accent2_override": "#FB7185", "caption_style": "bold_outline", "caption_anim": "word_type_snap"},
    {"id": "amber", "label": "Amber Gold Glow Pack", "accent_override": "#F59E0B", "accent2_override": "#FDE047", "caption_style": "minimal_glow", "caption_anim": "active_slam"},
    {"id": "emerald", "label": "Emerald Matrix Pack", "accent_override": "#10B981", "accent2_override": "#34D399", "caption_style": "underline_sweep", "caption_anim": "glide_wipe"},
    {"id": "violet", "label": "Violet Neon Bounce Pack", "accent_override": "#A855F7", "accent2_override": "#22D3EE", "caption_style": "kinetic_bounce", "caption_anim": "elastic_bounce"},
    {"id": "coral", "label": "Coral Daylight Contrast Pack", "accent_override": "#FB6B54", "accent2_override": "#14B8A6", "caption_style": "word_pill", "caption_anim": "spring_pop"},
    {"id": "sky_gold", "label": "Sky Gold Outline Pack", "accent_override": "#FACC15", "accent2_override": "#38BDF8", "caption_style": "bold_outline", "caption_anim": "word_pop"},
]


def build_blueprint_catalog() -> list[dict[str, Any]]:
    """Generate 2,400 distinct Style + Stage + Pacing + Subtitle + Palette Blueprints (25 x 12 x 8)."""
    catalog: list[dict[str, Any]] = []
    idx = 1
    for stage in STAGES_CATALOG:
        wp = get_world_profile(stage_id=stage["id"])
        w_chrome = str(wp.get("world_chrome") or "neon_cyber")
        for arch in _ARCHETYPES:
            for sig in _COLOR_SIGNATURES:
                accent = sig["accent_override"] or stage["accent"]
                accent2 = sig["accent2_override"] or stage["accent2"]
                bp_id = f"bp_{idx:04d}_{stage['id'][:6]}_{arch['id'][:5]}_{sig['id'][:4]}"
                short_stage = stage["label"].split("·", 1)[-1].strip()
                catalog.append(
                    {
                        "id": bp_id,
                        "index": idx,
                        "name": f"{idx:04d} · {short_stage} × {arch['label']} ({sig['label']})",
                        "stageStyle": stage["id"],
                        "worldChrome": w_chrome,
                        "stageLabel": short_stage,
                        "archetype": arch["id"],
                        "archetypeLabel": arch["label"],
                        "paletteLabel": sig["label"],
                        "light": bool(stage["light"]),
                        "avgBeatSec": arch["avg_beat_sec"],
                        "effects": arch["effects"],
                        "transitions": arch["transitions"],
                        "rigs": arch["rigs"],
                        "desc": arch["desc"],
                        "style": {
                            **copy.deepcopy(DEFAULT_STYLE),
                            "id": bp_id,
                            "label": f"{short_stage} ({sig['label']})",
                            "stage_id": stage["id"],
                            "world_chrome": w_chrome,
                            "bg_color": stage["bg"],
                            "card_bg": stage["cardBg"] if stage["cardBg"] != "transparent" else "rgba(255,255,255,0.04)",
                            "card_border": "rgba(15,23,42,0.12)" if stage["light"] else "rgba(255,255,255,0.12)",
                            "text_color": stage["text"],
                            "muted_color": stage["muted"],
                            "accent_color": accent,
                            "accent_secondary": accent2,
                            "caption_style": sig["caption_style"],
                            "caption_animation": sig["caption_anim"],
                        },
                    }
                )
                idx += 1
    return catalog


BLUEPRINT_CATALOG = build_blueprint_catalog()


def find_blueprint(bp_id: str) -> dict[str, Any]:
    for bp in BLUEPRINT_CATALOG:
        if bp["id"] == bp_id:
            return bp
    return BLUEPRINT_CATALOG[0]


def generate_llm_blueprint_bundle(
    blueprint_id: str = "",
    duration_minutes: float = 2.0,
    fmt: str = "9:16",
    language_mode: str = "english",
    topic: str = "",
    allow_stage_mix: bool = True,
    caption_style: str = "",
    caption_animation: str = "",
    prompt_profile: str = "standard",
    music_preset: str = "orbital_hans",
) -> dict[str, Any]:
    """Produce a copy-ready Blueprint JSON skeleton + engineered Master LLM Prompt with charts, icons, subtitles & image slots."""
    bp = copy.deepcopy(find_blueprint(blueprint_id))
    fmt_clean = fmt if fmt in FORMAT_PRESETS else "9:16"
    total_sec = max(30.0, min(600.0, float(duration_minutes) * 60.0))
    avg_beat = float(bp["avgBeatSec"])
    scene_count = max(15 if duration_minutes >= 1.0 else 6, min(120, round(total_sec / avg_beat)))

    lang_key = "bangla" if language_mode == "bangla" else "english"
    voice = "bn-BD-PradeepNeural" if lang_key == "bangla" else "en-US-AndrewMultilingualNeural"

    style_out = copy.deepcopy(bp["style"])
    if caption_style in {"word_pill", "bold_outline", "minimal_glow", "karaoke_box", "underline_sweep", "kinetic_bounce"}:
        style_out["caption_style"] = caption_style
    if caption_animation in {
        "word_pop", "word_reveal_pop", "word_type_snap", "active_slam",
        "glide_wipe", "elastic_bounce", "focus_blur_snap",
        "spring_pop", "slide_up", "type_snap", "scale_glow",
    }:
        style_out["caption_animation"] = caption_animation

    eff_cycle: list[str] = bp["effects"]
    tr_cycle: list[str] = bp["transitions"]
    rig_cycle: list[str] = bp["rigs"]
    stage_cycle = [bp["stageStyle"], "clean_minimal_light", bp["stageStyle"], "editorial_magazine"] if allow_stage_mix else [bp["stageStyle"]]

    scenes = []
    cursor = 0.0
    beat_sec = round(total_sec / scene_count, 2)
    for idx in range(scene_count):
        if idx == 0:
            dur = round(min(4.0, beat_sec * 0.7), 2)
            energy = "hook"
            micro = "HOOK · 0-3S"
        elif idx == scene_count - 1:
            dur = round(max(4.0, beat_sec * 0.9), 2)
            energy = "cta"
            micro = "CTA · FOLLOW"
        elif idx == scene_count - 2:
            dur = round(beat_sec, 2)
            energy = "question"
            micro = "QUESTION"
        elif idx % 5 == 4:
            dur = round(beat_sec, 2)
            energy = "lesson"
            micro = f"INSIGHT {idx + 1:02d}"
        else:
            dur = round(beat_sec, 2)
            energy = "normal"
            micro = f"STEP {idx + 1:02d}"

        s_start = round(cursor, 2)
        s_end = round(cursor + dur, 2)
        cursor = s_end
        eff = eff_cycle[idx % len(eff_cycle)]

        scene_data: dict[str, Any] = {
            "title": f"[SHORT 2-5 WORD HEADLINE {idx + 1}]",
            "number": "90%" if idx == 0 else ("+340%" if eff == "growth_curve" else ("01" if idx < scene_count - 1 else "FOLLOW")),
            "unit": "",
            "icon": ICON_CATALOG[idx % len(ICON_CATALOG)],
            "imageQuery": "[3-6 WORD PHOTO/VISUAL SEARCH QUERY FOR RELEVANT POP-UP IMAGE, OR EMPTY]" if idx % 2 == 1 else "",
            "mediaPopupMode": "pip" if idx % 2 == 1 else "auto",
            "items": [f"[BULLET 1 FOR SCENE {idx + 1}]", f"[BULLET 2 FOR SCENE {idx + 1}]"],
        }
        if eff in ("growth_curve", "benchmark_bars", "kpi_trio", "radial_gauge", "pyramid_funnel", "rank_ladder", "was_bento_analytics", "was_radar_crm"):
            scene_data["chartData"] = [12, 38, 110, 340]
            scene_data["chartLabels"] = ["Q1", "Q2", "Q3", "Q4"]
            scene_data["sourceNote"] = "[Primary source or 'Reported benchmark']"

        popups = []
        if idx % 2 == 0:
            popups = [
                build_scene_popup(
                    idx,
                    text=f"[SHORT POP-UP STAT OR NOTE {idx + 1}]",
                    subtext="[OPTIONAL SUBTEXT]",
                    badge="FACT",
                    icon=ICON_CATALOG[idx % len(ICON_CATALOG)],
                    style_kind="stat_chip",
                    delay_sec=0.55,
                )
            ]

        scenes.append(
            {
                "id": f"scene_{idx + 1}",
                "start": s_start,
                "end": s_end,
                "effect": eff,
                "stageStyle": stage_cycle[idx % len(stage_cycle)],
                "worldChrome": bp.get("worldChrome", "auto"),
                "transition": tr_cycle[idx % len(tr_cycle)],
                "cameraRig": rig_cycle[idx % len(rig_cycle)],
                "voiceEnergy": energy,
                "microLabel": micro,
                "counterLabel": f"{idx + 1:02d} / {scene_count:02d}",
                "text": f"[WRITE SPOKEN LINE FOR SCENE {idx + 1} IN {'BANGLA' if lang_key == 'bangla' else 'ENGLISH'}, ~{max(6, round((dur - 0.35) * 2.2))} WORDS]",
                "data": scene_data,
                "popups": popups,
            }
        )

    skeleton: dict[str, Any] = {
        "schema": "dokkholab_llm_v2",
        "id": f"llm_{bp['id']}",
        "mode": "script",
        "title": topic.strip() or f"{bp['stageLabel']} Video ({duration_minutes:g} min)",
        "brandTag": "AI PULSE বাংলা" if (prompt_profile == "ai_pulse_bn") else ("AI PULSE DAILY" if prompt_profile == "ai_pulse_en" else "DOKKHOLAB STUDIO"),
        "language": lang_key,
        "output_name": f"ai-scripted-{fmt_clean.replace(':', 'x')}.mp4",
        "format": fmt_clean,
        "fps": 60,
        "duration": round(cursor, 2),
        "voice": voice,
        "voice_speed": 1.0,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "music_preset": music_preset or "orbital_hans",
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": bp["stageStyle"],
        "worldChrome": bp.get("worldChrome", "auto"),
        "blueprintMeta": {
            "blueprintId": bp["id"],
            "blueprintName": bp["name"],
            "targetMinutes": duration_minutes,
            "llmTopic": topic.strip(),
            "promptProfile": prompt_profile,
        },
        "style": style_out,
        "script": "",
        "scenes": scenes,
        "overlays": [],
        "talkingHead": None,
    }

    lang_rule = (
        "Write spoken `text` lines in pure, natural Bangladeshi Bangla as spoken by Bangladeshi creators in Dhaka (যেমন 'আপনি/আপনাদের', 'করুন/জানাবেন', 'পার্সেন্ট', 'তিন গুণ', 'একদম ফ্রিতে', 'খুব সহজেই' — কখনোই পশ্চিমবঙ্গের কলকাতার বাংলা বা আক্ষরিক অনুবাদকৃত কঠিন বাংলা ব্যবহার করবেন না), while keeping `microLabel` uppercase English (`HOOK · 0-3S`, `FACT 01`)."
        if language_mode == "bangla" or prompt_profile == "ai_pulse_bn"
        else "Write crisp, punchy spoken English `text` lines (~12-18 words per beat) with engaging hook + clear factual voice cadence."
    )

    pulse_extra = ""
    if prompt_profile in ("ai_pulse_en", "ai_pulse_bn"):
        brand_ch = "AI Pulse বাংলা" if prompt_profile == "ai_pulse_bn" else "AI Pulse Daily"
        pulse_extra = f"""
AI PULSE EDITORIAL & MONETIZATION RULES:
- Channel Brand: {brand_ch} (never include private creator names or timestamps in captions/descriptions).
- Real verified facts ONLY — never invent stats, never fabricate source URLs. If a claim is reported/unconfirmed, clearly mark `sourceNote`: "Reported (unconfirmed)"!
- Structure arc: Attention Hook (0-3s paradox/stat) -> 3 Numbered Research Facts / Chart Scenes -> Key Lesson -> Discussion Question -> Follow/Subscribe CTA.
- Embed honest research arrays via `data.chartData` (numbers array, e.g. [18, 52, 140]) and `data.chartLabels` (short x-axis labels) on `growth_curve` scenes!
"""

    topic_line = topic.strip() or "<INSERT YOUR VIDEO TOPIC OR RESEARCH NOTES HERE>"
    allowed_effects = ", ".join(e["id"] for e in EFFECTS_CATALOG)
    allowed_stages = ", ".join(sorted(VALID_STAGES))
    allowed_icons = ", ".join(ICON_CATALOG)

    llm_prompt = f"""You are scripting a {duration_minutes:g}-minute ({scene_count} scenes, {fmt_clean} format) animated code-motion video for DokkhoLab Studio.

TOPIC / RESEARCH INPUT:
{topic_line}
{pulse_extra}
STRICT JSON & VISUAL INSTRUCTIONS:
1. Return ONLY valid raw JSON matching `dokkholab_llm_v2` below (no conversational fluff outside JSON).
2. Keep each scene strictly self-contained—NEVER mix or leak bullets across adjacent scenes (`data.items` belongs ONLY to that scene's spoken `text`).
3. Put meaningful real headings in `data.title` (or set `""` to use `microLabel`; NEVER write generic labels like "SEQUENTIAL MILESTONES" or "OPENING HOOK").
4. Language: {lang_rule}
5. Real Charts, Icons, Pop-Ups & Visual Media:
   - Never use the same `effect` two scenes in a row. Rotate hooks, `anatomy_diagram`, `myth_vs_fact`, `concept_equation`, `benchmark_bars`, `pros_cons_scale`, `news_clipping`, `dialogue_debate`, `step_carousel_3d`, `before_after_slider`, `map_global_network`, `document_contract`, `rank_ladder`, `growth_curve`, `kpi_trio`, `checklist_pop`, and `chat_takeover`.
   - On EVERY scene set `data.icon` from: [{allowed_icons}].
   - Add 1 `popups` entry (`text`, `subtext`, `badge`, `icon`, `position`, `styleKind`: `stat_chip|proof_badge|warning_tag|source_pin|cursor_hint|insight_bubble`) on key beats for dynamic motion density.
   - On data/research scenes, include `data.chartData` (`number[]`), `data.chartLabels` (`string[]`), and `data.sourceNote`.
   - On visual storytelling scenes, fill `data.imageQuery` with a clear 3-6 word photographic search query (e.g. `"modern data center server glow"`) — NEVER invent fake URLs.
   - Subtitle styling in `style`: `caption_style` (`word_pill`, `kinetic_bounce`, `karaoke_box`, `underline_sweep`, `bold_outline`, `minimal_glow`) and `caption_animation` (`word_pop`, `word_reveal_pop`, `word_type_snap`, `active_slam`, `glide_wipe`, `elastic_bounce`, `focus_blur_snap`, `spring_pop`, `slide_up`, `scale_glow`).
6. Allowed `effect` IDs: [{allowed_effects}].
7. Allowed `stageStyle` IDs: [{allowed_stages}].
8. Allowed `transition` IDs: cross_zoom, zoom_in, slide_up, smooth_slide, slide_left, whip_pan, iris_wipe, flip_3d, flash_cut, glitch_cut, fade, smooth_dissolve, auto.
9. Allowed `cameraRig` IDs: push_in, slow_push, pull_out, handheld_drift, parallax, orbit_tilt, punch_beat, kinetic_shake, auto.

BLUEPRINT JSON TO COMPLETE:
{json.dumps(skeleton, ensure_ascii=False, indent=2)}
"""

    return {
        "blueprint": bp,
        "skeleton_json": skeleton,
        "llm_prompt": llm_prompt,
        "stats": {
            "scene_count": scene_count,
            "duration_sec": round(cursor, 2),
            "estimated_words": sum(max(6, round(((s["end"] - s["start"]) - 0.35) * 2.2)) for s in scenes),
            "icon_choices": len(ICON_CATALOG),
            "effect_choices": len(EFFECTS_CATALOG),
            "themes_total": len(BLUEPRINT_CATALOG),
        },
    }


def extract_json_payload(raw_text: str) -> dict[str, Any]:
    """Safely extract JSON even if external LLM wrapped output in ```json fences or extra prose."""
    txt = (raw_text or "").strip()
    fence = re.search(r"```(?:json)?\s*(\{.*\})\s*```", txt, flags=re.DOTALL | re.IGNORECASE)
    if fence:
        txt = fence.group(1).strip()
    elif not txt.startswith("{"):
        first = txt.find("{")
        last = txt.rfind("}")
        if first != -1 and last > first:
            txt = txt[first : last + 1]
    parsed = json.loads(txt)
    if not isinstance(parsed, dict):
        raise ValueError("Top-level JSON must be an object.")
    return parsed


def import_and_repair_llm_json(
    raw_input: str | dict[str, Any],
    format_override: str | None = None,
    resolve_media: bool = True,
) -> tuple[dict[str, Any], dict[str, Any]]:
    """Validate, sanitize, pack monotonic timings, resolve icons/mediaSrc, and prepare project for rendering."""
    raw_obj = extract_json_payload(raw_input) if isinstance(raw_input, str) else copy.deepcopy(raw_input)
    repairs: list[str] = []

    if not isinstance(raw_obj.get("scenes"), list):
        for nest_key in ("project", "video_json", "blueprint_json", "recommended_video", "blueprint"):
            nested = raw_obj.get(nest_key)
            if isinstance(nested, dict) and isinstance(nested.get("scenes"), list):
                merged = copy.deepcopy(nested)
                for meta_key in (
                    "target_theme_id",
                    "recommended_theme_id",
                    "theme_id",
                    "match_reason",
                    "recommendation_reason",
                    "reason",
                    "themeRef",
                    "format",
                    "customWidth",
                    "customHeight",
                    "language",
                    "title",
                    "voice",
                    "music_preset",
                    "stageStyle",
                ):
                    if meta_key not in merged and raw_obj.get(meta_key) is not None:
                        merged[meta_key] = raw_obj[meta_key]
                raw_obj = merged
                repairs.append(f"Unwrapped scenes from nested `{nest_key}` object")
                break

    raw_scenes = raw_obj.get("scenes")
    if not isinstance(raw_scenes, list) or not raw_scenes:
        raise ValueError("Imported JSON must contain a non-empty `scenes` array.")

    requested_theme_id = str(
        raw_obj.get("target_theme_id")
        or raw_obj.get("recommended_theme_id")
        or raw_obj.get("theme_id")
        or (raw_obj.get("themeRef") or {}).get("theme_id")
        or ""
    ).strip()
    match_reason = str(
        raw_obj.get("match_reason")
        or raw_obj.get("recommendation_reason")
        or raw_obj.get("reason")
        or ""
    ).strip()

    target_theme: dict[str, Any] | None = None
    target_bp: dict[str, Any] = {}
    target_style: dict[str, Any] = {}
    target_effects: list[str] = []
    if requested_theme_id:
        import themes_registry

        target_theme = themes_registry.get_theme(requested_theme_id)
        if not target_theme:
            req_lower = requested_theme_id.lower()
            for cand in themes_registry.list_themes():
                if str(cand.get("id", "")).lower() == req_lower or req_lower in str(cand.get("name", "")).lower():
                    target_theme = cand
                    break
        if target_theme:
            target_bp = copy.deepcopy(target_theme.get("blueprint_json") or {})
            target_style = copy.deepcopy(target_bp.get("style") or {})
            wp = get_world_profile(target_theme["id"], str(target_bp.get("stageStyle") or ""))
            seq_effects = [str(e) for e in (wp.get("slide_sequence") or []) if str(e) in VALID_EFFECT_IDS]
            used_effects = [
                str(e)
                for e in (((target_theme.get("extracted_rules") or {}).get("motion") or {}).get("effects_used") or [])
                if str(e) in VALID_EFFECT_IDS
            ]
            target_effects = list(dict.fromkeys(seq_effects + used_effects))
            repairs.append(f"Targeted studio world `{target_theme['name']}` ({target_theme['id']}, {len(target_effects)} unique slide designs)")
        else:
            repairs.append(f"Requested theme `{requested_theme_id}` not found; using provided/default style")

    raw_style = raw_obj.get("style") if isinstance(raw_obj.get("style"), dict) else {}
    style = {**copy.deepcopy(DEFAULT_STYLE), **target_style, **raw_style}
    raw_fmt = str(raw_obj.get("format") or (target_bp.get("format") if target_theme else None) or "9:16")
    fmt = format_override if (format_override in FORMAT_PRESETS or format_override == "custom") else raw_fmt
    custom_w = raw_obj.get("customWidth")
    custom_h = raw_obj.get("customHeight")
    if fmt == "custom" and custom_w and custom_h:
        try:
            custom_w = max(240, min(3840, int(custom_w)))
            custom_h = max(240, min(3840, int(custom_h)))
        except (TypeError, ValueError):
            fmt = "9:16"
            repairs.append("Adjusted invalid customWidth/customHeight -> `9:16`")
    elif fmt not in FORMAT_PRESETS:
        repairs.append(f"Adjusted invalid format `{fmt}` -> `9:16`")
        fmt = "9:16"

    default_stage = str(
        raw_obj.get("stageStyle")
        or raw_style.get("stage_id")
        or (target_bp.get("stageStyle") if target_theme else "")
        or target_style.get("stage_id")
        or "dokkholab_grid"
    )
    if default_stage not in VALID_STAGES:
        bp_stage = str(target_bp.get("stageStyle") or "dokkholab_grid")
        default_stage = bp_stage if bp_stage in VALID_STAGES else "dokkholab_grid"
    style["stage_id"] = default_stage
    default_world_chrome = str(
        raw_obj.get("worldChrome")
        or raw_style.get("world_chrome")
        or (target_bp.get("worldChrome") if target_theme else "")
        or get_world_profile(requested_theme_id, default_stage).get("world_chrome")
        or "auto"
    )
    if default_world_chrome not in VALID_WORLD_CHROMES:
        default_world_chrome = "auto"
    style["world_chrome"] = default_world_chrome
    if not style.get("bg_color") or (
        raw_obj.get("stageStyle")
        and raw_obj.get("stageStyle") != target_style.get("stage_id")
        and not raw_style.get("bg_color")
    ):
        stg_meta = next((s for s in STAGES_CATALOG if s["id"] == default_stage), None)
        if stg_meta:
            style["bg_color"] = stg_meta["bg"]
            style["card_bg"] = stg_meta["cardBg"] if stg_meta["cardBg"] != "transparent" else "rgba(255,255,255,0.04)"
            style["text_color"] = stg_meta["text"]
            style["muted_color"] = stg_meta["muted"]
            style["accent_color"] = stg_meta["accent"]
            style["accent_secondary"] = stg_meta["accent2"]

    fixed_scenes: list[dict[str, Any]] = []
    cursor = 0.0
    total = len(raw_scenes)
    full_script_parts: list[str] = []

    for i, sc in enumerate(raw_scenes, start=1):
        if not isinstance(sc, dict):
            continue
        data = copy.deepcopy(sc.get("data") or {})
        if not isinstance(data, dict):
            data = {}

        # Normalize alternative imported fields (headline, stat, narration, body, visuals)
        if not sc.get("text"):
            alt_text = sc.get("narration") or sc.get("speech") or sc.get("script") or data.get("narration") or data.get("speech") or ""
            text = str(alt_text).strip()
        else:
            text = str(sc.get("text") or "").strip()

        if not text:
            fallback_title = sc.get("headline") or sc.get("heading") or data.get("headline") or data.get("heading") or data.get("title") or f"Scene {i} update."
            text = str(fallback_title).strip()
            repairs.append(f"Scene {i}: generated fallback spoken text")

        if not data.get("title"):
            h_val = sc.get("headline") or sc.get("heading") or data.get("headline") or data.get("heading") or ""
            if h_val:
                data["title"] = str(h_val).strip()

        if not data.get("number"):
            s_val = sc.get("stat") or sc.get("metric") or data.get("stat") or data.get("metric") or ""
            if s_val:
                data["number"] = str(s_val).strip()

        if not data.get("items") and not data.get("textLines"):
            b_val = sc.get("body") or sc.get("description") or sc.get("content") or sc.get("visuals") or sc.get("visual") or data.get("body") or data.get("description") or data.get("content") or data.get("visuals") or data.get("visual") or ""
            if b_val:
                if isinstance(b_val, list):
                    data["items"] = [str(x).strip() for x in b_val if x]
                else:
                    data["items"] = [str(b_val).strip()]

        fallback_eff = target_effects[(i - 1) % len(target_effects)] if target_effects else "headline_stack"
        eff_raw = str(sc.get("effect") or "").strip()
        if not eff_raw:
            eff = fallback_eff
        elif eff_raw not in VALID_EFFECT_IDS:
            repairs.append(f"Scene {i}: mapped unknown effect `{eff_raw}` -> `{fallback_eff}`")
            eff = fallback_eff
        else:
            eff = eff_raw

        stg = str(sc.get("stageStyle") or "")
        if stg and stg not in VALID_STAGES:
            stg = default_stage

        tr = str(sc.get("transition") or "auto")
        if tr not in VALID_TRANSITIONS:
            tr = "auto"

        rig = str(sc.get("cameraRig") or "auto")
        if rig not in VALID_RIGS:
            rig = "auto"

        energy = str(sc.get("voiceEnergy") or "normal")
        if energy not in VALID_ENERGIES:
            energy = "normal"

        # Compute realistic monotonic duration from either explicit span or word budget
        raw_start = sc.get("start")
        raw_end = sc.get("end")
        word_count = len(text.split())
        word_est = max(2.8, min(14.0, word_count / 2.25 + 0.55))
        try:
            explicit_span = float(raw_end) - float(raw_start)
            dur = explicit_span if 1.6 <= explicit_span <= 25.0 else word_est
        except (TypeError, ValueError):
            dur = word_est

        try:
            if raw_start is not None and float(raw_start) >= 0:
                s0 = round(float(raw_start), 2)
            else:
                s0 = round(cursor, 2)
        except (TypeError, ValueError):
            s0 = round(cursor, 2)

        s1 = round(s0 + dur, 2)
        cursor = max(cursor, s1)

        if data.get("icon") and str(data["icon"]) not in VALID_ICON_SET:
            data["icon"] = ICON_CATALOG[i % len(ICON_CATALOG)]
        if not data.get("icon"):
            data["icon"] = ICON_CATALOG[(i - 1) % len(ICON_CATALOG)]
        if isinstance(data.get("items"), str):
            data["items"] = [data["items"]]
        if isinstance(data.get("textLines"), str):
            data["textLines"] = [data["textLines"]]
        # Drop any legacy placeholder PNG cards or non-path raw strings inside mediaSrc
        ms_val = str(data.get("mediaSrc") or "").strip()
        if ms_val and (
            re.search(r"/mcache_[a-f0-9]+\.png(?:[?#].*)?$", ms_val, flags=re.IGNORECASE)
            or (" " in ms_val and not ms_val.startswith(("http://", "https://", "/media/", "/assets/", "/uploads/", "data:image/")))
        ):
            data.pop("mediaSrc", None)
        # Deduplicate heading against the opening bullet/line so cards never repeat the same phrase twice
        first_body = ""
        if isinstance(data.get("items"), list) and data["items"]:
            first_body = str(data["items"][0] or "")
        elif isinstance(data.get("textLines"), list) and data["textLines"]:
            first_body = str(data["textLines"][0] or "")
        from config_templates import _is_heading_duplicate_of_item
        if data.get("title") and _is_heading_duplicate_of_item(str(data["title"]), first_body):
            data["title"] = ""
        if not data.get("title"):
            ml = str(sc.get("microLabel") or "").strip()
            if ml and not re.match(r"^SCENE\s+\d+$", ml, flags=re.IGNORECASE) and not _is_heading_duplicate_of_item(ml, first_body):
                data["title"] = ml
            else:
                data["title"] = ""

        sc_chrome = str(sc.get("worldChrome") or "")
        if sc_chrome and sc_chrome not in VALID_WORLD_CHROMES:
            sc_chrome = default_world_chrome

        raw_popups = sc.get("popups") if isinstance(sc.get("popups"), list) else []
        clean_popups: list[dict[str, Any]] = []
        valid_pos = {"upper-left", "upper-right", "lower-left", "lower-right"}
        valid_sk = {"stat_chip", "proof_badge", "warning_tag", "source_pin", "cursor_hint", "insight_bubble"}
        for pidx, pu in enumerate(raw_popups[:3]):
            if not isinstance(pu, dict) or not str(pu.get("text") or "").strip():
                continue
            p_icon = str(pu.get("icon") or "zap")
            if p_icon not in VALID_ICON_SET:
                p_icon = "zap"
            p_pos = str(pu.get("position") or ("upper-right" if pidx % 2 == 0 else "lower-left"))
            if p_pos not in valid_pos:
                p_pos = "upper-right"
            p_sk = str(pu.get("styleKind") or "stat_chip")
            if p_sk not in valid_sk:
                p_sk = "stat_chip"
            clean_popups.append(
                {
                    "id": str(pu.get("id") or f"pu_{i}_{pidx + 1}"),
                    "text": str(pu["text"]).strip()[:42],
                    "subtext": str(pu.get("subtext") or "").strip()[:48],
                    "badge": str(pu.get("badge") or "").strip()[:20],
                    "icon": p_icon,
                    "position": p_pos,
                    "styleKind": p_sk,
                    "delaySec": float(pu.get("delaySec") if pu.get("delaySec") is not None else 0.45 + pidx * 0.65),
                    "durationSec": float(pu.get("durationSec") if pu.get("durationSec") is not None else 4.2),
                }
            )

        fixed_scenes.append(
            {
                "id": str(sc.get("id") or f"scene_{i}"),
                "start": s0,
                "end": s1,
                "effect": eff,
                "stageStyle": stg or None,
                **({"worldChrome": sc_chrome} if sc_chrome else {}),
                "transition": tr,
                "cameraRig": rig,
                "voiceEnergy": energy,
                "microLabel": str(sc.get("microLabel") or f"SCENE {i:02d}").upper(),
                "counterLabel": f"{i:02d} / {total:02d}",
                "text": text,
                "sentences": [text],
                "data": data,
                **({"popups": clean_popups} if clean_popups else {}),
            }
        )
        full_script_parts.append(text)

    combined_script = " ".join(full_script_parts)
    detected_lang = str(raw_obj.get("language") or "")
    if detected_lang not in ("english", "bangla"):
        detected_lang = detect_language(combined_script)
    raw_voice = raw_obj.get("voice")
    if isinstance(raw_voice, dict):
        voice: Any = {
            "provider": str(raw_voice.get("provider") or "local_clone"),
            "profile_id": str(raw_voice.get("profile_id") or ""),
            "fallback_voice": str(raw_voice.get("fallback_voice") or ("bn-BD-PradeepNeural" if detected_lang == "bangla" else "en-US-AndrewMultilingualNeural")),
        }
    else:
        voice = str(raw_voice or ("bn-BD-PradeepNeural" if detected_lang == "bangla" else "en-US-AndrewMultilingualNeural"))

    resolved_theme_ref = raw_obj.get("themeRef")
    if target_theme:
        existing_ref = resolved_theme_ref if isinstance(resolved_theme_ref, dict) else {}
        resolved_theme_ref = {
            **existing_ref,
            "theme_id": target_theme["id"],
            "theme_name": target_theme["name"],
            "theme_version": target_theme.get("version") or "v1.0",
            "source_url": target_theme.get("source_url") or "",
            "source_label": target_theme.get("source_label") or "",
            "category": target_theme.get("category") or "",
        }

    project: dict[str, Any] = {
        "id": str(raw_obj.get("id") or "imported_llm_project"),
        "mode": "script",
        "title": str(raw_obj.get("title") or "AI Scripted Video"),
        "brandTag": str(raw_obj.get("brandTag") or "DOKKHOLAB STUDIO"),
        "language": detected_lang,
        "output_name": str(raw_obj.get("output_name") or f"llm-video-{fmt.replace(':', 'x')}.mp4"),
        "format": fmt,
        **({"customWidth": int(custom_w), "customHeight": int(custom_h)} if fmt == "custom" and custom_w and custom_h else {}),
        "fps": int(raw_obj.get("fps") or 60),
        "render_profile": str(raw_obj.get("render_profile") or "master_60fps"),
        "duration": round(cursor, 2),
        "voice": voice,
        "voice_attribution": str(raw_obj.get("voice_attribution") or ""),
        "voice_speed": float(raw_obj.get("voice_speed") or 1.0),
        "consistent_voice": bool(raw_obj.get("consistent_voice", True)),
        "natural_flow": bool(raw_obj.get("natural_flow", True)),
        "voice_mastering": bool(raw_obj.get("voice_mastering", True)),
        "music_enabled": bool(raw_obj.get("music_enabled", True)),
        "music_preset": str(raw_obj.get("music_preset") or (target_bp.get("music_preset") if target_theme else None) or "orbital_hans"),
        "sfx_enabled": bool(raw_obj.get("sfx_enabled", True)),
        "auto_sync_scenes": bool(raw_obj.get("auto_sync_scenes", True)),
        "stageStyle": default_stage,
        "worldChrome": default_world_chrome,
        "blueprintMeta": raw_obj.get("blueprintMeta"),
        "themeRef": resolved_theme_ref,
        "style": style,
        "script": combined_script,
        "scenes": fixed_scenes,
        "overlays": [],
        "talkingHead": None,
    }

    if resolve_media:
        resolve_project_media(project, allow_network=True)

    media_count = sum(1 for s in project["scenes"] if (s.get("data") or {}).get("mediaSrc"))
    unique_effs = len({str(s.get("effect") or "") for s in fixed_scenes})
    popups_total = sum(len(s.get("popups") or []) for s in fixed_scenes)
    runner_ups = raw_obj.get("runner_up_themes") if isinstance(raw_obj.get("runner_up_themes"), list) else []
    report = {
        "scene_count": len(fixed_scenes),
        "unique_effects": unique_effs,
        "popups_count": popups_total,
        "duration_sec": project["duration"],
        "language": detected_lang,
        "format": fmt,
        "media_resolved": media_count,
        "icons_attached": sum(1 for s in project["scenes"] if (s.get("data") or {}).get("icon")),
        "matched_theme_id": target_theme["id"] if target_theme else str((resolved_theme_ref or {}).get("theme_id") or "") if isinstance(resolved_theme_ref, dict) else "",
        "matched_theme_name": target_theme["name"] if target_theme else str((resolved_theme_ref or {}).get("theme_name") or "") if isinstance(resolved_theme_ref, dict) else "",
        "match_reason": match_reason,
        "runner_up_themes": [str(x) for x in runner_ups[:4]],
        "repairs": repairs,
    }
    return project, report
