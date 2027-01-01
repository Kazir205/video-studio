"""DokkhoLab multi-stage design system: 25 visual stages, 13 transitions, 9 camera rigs, 61 slide designs."""

from __future__ import annotations

import copy
import json
import re
from typing import Any

from bin_utils import PRESETS_DIR

# 8 Distinct Visual Stage Worlds so videos never look locked into a single dark-box design
STAGES_CATALOG: list[dict[str, Any]] = [
    {
        "id": "dokkholab_grid",
        "label": "01 · Obsidian Dot Grid (Orange Glow)",
        "bg": "#0B0F14",
        "cardBg": "#141A21",
        "text": "#F7F5F0",
        "muted": "#8E98A8",
        "accent": "#FF6B1A",
        "accent2": "#FF8A3D",
        "light": False,
    },
    {
        "id": "clean_minimal_light",
        "label": "02 · Daylight SaaS Minimal (Cobalt White)",
        "bg": "#F8FAFC",
        "cardBg": "#FFFFFF",
        "text": "#0F172A",
        "muted": "#64748B",
        "accent": "#1677F9",
        "accent2": "#3B82F6",
        "light": True,
    },
    {
        "id": "editorial_magazine",
        "label": "03 · Editorial Print Issue (Warm Ivory)",
        "bg": "#F3EFE6",
        "cardBg": "#FAF8F3",
        "text": "#12151C",
        "muted": "#5E6573",
        "accent": "#E84A27",
        "accent2": "#FF6B3D",
        "light": True,
    },
    {
        "id": "terminal_matrix",
        "label": "04 · Code Terminal Matrix (Emerald)",
        "bg": "#050C09",
        "cardBg": "#0B1611",
        "text": "#ECFDF5",
        "muted": "#6EE7B7",
        "accent": "#10B981",
        "accent2": "#34D399",
        "light": False,
    },
    {
        "id": "swiss_kinetic",
        "label": "05 · Swiss Brutalist Grid (Bold Signal)",
        "bg": "#111215",
        "cardBg": "#191B20",
        "text": "#F9FAFB",
        "muted": "#9CA3AF",
        "accent": "#FACC15",
        "accent2": "#FDE047",
        "light": False,
    },
    {
        "id": "neon_synth_pulse",
        "label": "06 · Synth Horizon Pulse (Magenta/Cyan)",
        "bg": "#0A0614",
        "cardBg": "#130D24",
        "text": "#FAF5FF",
        "muted": "#A78BFA",
        "accent": "#EC4899",
        "accent2": "#06B6D4",
        "light": False,
    },
    {
        "id": "split_dual_stage",
        "label": "07 · Dual-Tone Split Canvas (50/50 Band)",
        "bg": "#0E131A",
        "cardBg": "#161E29",
        "text": "#F8FAFC",
        "muted": "#94A3B8",
        "accent": "#F97316",
        "accent2": "#FB923C",
        "light": False,
    },
    {
        "id": "full_bleed_cinematic",
        "label": "08 · Full-Bleed Kinetic (Zero Card Borders)",
        "bg": "#06080B",
        "cardBg": "transparent",
        "text": "#FFFFFF",
        "muted": "#9CA3AF",
        "accent": "#FF6B1A",
        "accent2": "#FF8A3D",
        "light": False,
    },
    {
        "id": "was_pastel_saas",
        "label": "09 · @whatastory Infinity Pastel SaaS",
        "bg": "#F4F5FF",
        "cardBg": "#FFFFFF",
        "text": "#0F172A",
        "muted": "#475569",
        "accent": "#8B5CF6",
        "accent2": "#58C4F6",
        "light": True,
    },
    {
        "id": "was_periwinkle_flow",
        "label": "10 · @whatastory Flike AI Bezier Flow",
        "bg": "#E6ECFA",
        "cardBg": "#FFFFFF",
        "text": "#0F172A",
        "muted": "#475569",
        "accent": "#2F6FED",
        "accent2": "#16A34A",
        "light": True,
    },
    {
        "id": "was_emerald_liquid",
        "label": "11 · @whatastory Emerald Liquid AI Core",
        "bg": "#08100B",
        "cardBg": "#0E1C14",
        "text": "#ECFDF5",
        "muted": "#86EFAC",
        "accent": "#6EFF8E",
        "accent2": "#10B981",
        "light": False,
    },
    {
        "id": "was_editorial_bokeh",
        "label": "12 · @whatastory Editorial Bokeh 2D",
        "bg": "#F7F9FC",
        "cardBg": "#FFFFFF",
        "text": "#0F172A",
        "muted": "#475569",
        "accent": "#132E7A",
        "accent2": "#E5B869",
        "light": True,
    },
    {
        "id": "was_kinetic_spline",
        "label": "13 · @whatastory Dark Kinetic Spline",
        "bg": "#0C0F0D",
        "cardBg": "#151B17",
        "text": "#F8FAFC",
        "muted": "#94A3B8",
        "accent": "#7BFF9E",
        "accent2": "#38BDF8",
        "light": False,
    },
    {
        "id": "was_orbital_studio",
        "label": "14 · @whatastory 3D Orbital Ribbons",
        "bg": "#F8FAFC",
        "cardBg": "#FFFFFF",
        "text": "#0F172A",
        "muted": "#475569",
        "accent": "#D96B52",
        "accent2": "#2E6FD9",
        "light": True,
    },
    {
        "id": "was_midnight_radar",
        "label": "15 · @whatastory Midnight Radar & CRM",
        "bg": "#070B19",
        "cardBg": "#121622",
        "text": "#F8FAFC",
        "muted": "#93C5FD",
        "accent": "#1F51FF",
        "accent2": "#60A5FA",
        "light": False,
    },
    {
        "id": "was_lavender_orbit",
        "label": "16 · @whatastory Viable Pastel Orbit",
        "bg": "#F2EFFA",
        "cardBg": "#FFFFFF",
        "text": "#1E1B4B",
        "muted": "#5B5482",
        "accent": "#6C5CE7",
        "accent2": "#E15A52",
        "light": True,
    },
    {
        "id": "was_fintech_lime",
        "label": "17 · @whatastory Fintech Lime Orbit",
        "bg": "#0C1814",
        "cardBg": "#12241E",
        "text": "#F8FAFC",
        "muted": "#A7F3D0",
        "accent": "#9EFF4D",
        "accent2": "#2DD4BF",
        "light": False,
    },
    {
        "id": "was_bento_analytics",
        "label": "18 · @whatastory Bento Analytics Contrast",
        "bg": "#EAECEF",
        "cardBg": "#FFFFFF",
        "text": "#0F172A",
        "muted": "#475569",
        "accent": "#FB6B54",
        "accent2": "#14B8A6",
        "light": True,
    },
    {
        "id": "was_indigo_space",
        "label": "19 · @whatastory Indigo Space Agent",
        "bg": "#120B38",
        "cardBg": "#1B114D",
        "text": "#FAF5FF",
        "muted": "#C4B5FD",
        "accent": "#A855F7",
        "accent2": "#38BDF8",
        "light": False,
    },
    {
        "id": "was_glass_photo",
        "label": "20 · @whatastory Glass Photo Overlay",
        "bg": "#141923",
        "cardBg": "rgba(15,23,42,0.72)",
        "text": "#F8FAFC",
        "muted": "#CBD5E1",
        "accent": "#FB6B54",
        "accent2": "#38BDF8",
        "light": False,
    },
    {
        "id": "ref_crimson_paper",
        "label": "21 · AISeeKing Crimson Paper (Porcelain/Red)",
        "bg": "#FDF7F7",
        "cardBg": "#FFFFFF",
        "text": "#111827",
        "muted": "#64748B",
        "accent": "#E11D48",
        "accent2": "#FB7185",
        "light": True,
    },
    {
        "id": "ref_midnight_countdown",
        "label": "22 · Next Shore Midnight Countdown (Indigo/Pink)",
        "bg": "#060916",
        "cardBg": "#0D1326",
        "text": "#F8FAFC",
        "muted": "#94A3B8",
        "accent": "#F43F5E",
        "accent2": "#38BDF8",
        "light": False,
    },
    {
        "id": "fb_cartoon_sky",
        "label": "23 · Ek Kothay Pixar Sky (3D Cartoon Blue/Yellow)",
        "bg": "#0F2454",
        "cardBg": "#16326E",
        "text": "#FFFFFF",
        "muted": "#BAE6FD",
        "accent": "#FACC15",
        "accent2": "#38BDF8",
        "light": False,
    },
    {
        "id": "fb_cinematic_teal_orange",
        "label": "24 · Creator Showcase (Cinematic Teal/Orange)",
        "bg": "#04080B",
        "cardBg": "#0B1419",
        "text": "#F8FAFC",
        "muted": "#94A3B8",
        "accent": "#FF6B1A",
        "accent2": "#14B8A6",
        "light": False,
    },
    {
        "id": "fb_dark_waveform",
        "label": "25 · Dark Waveform Voice Promo (Teal/Violet)",
        "bg": "#04080C",
        "cardBg": "#0A151B",
        "text": "#F8FAFC",
        "muted": "#94A3B8",
        "accent": "#A855F7",
        "accent2": "#2DD4BF",
        "light": False,
    },
    {
        "id": "ai_cyber_obsidian",
        "label": "26 · AI Cyber Obsidian (WebGL GLSL Aurora/Cyan)",
        "bg": "#040711",
        "cardBg": "#080E1C",
        "text": "#F8FAFC",
        "muted": "#94A3B8",
        "accent": "#06B6D4",
        "accent2": "#8B5CF6",
        "light": False,
    },
    {
        "id": "spatial_glass_prism",
        "label": "27 · Spatial Glass 3D (Three.js Grid + Cyan/Coral)",
        "bg": "#050B16",
        "cardBg": "#0A1224",
        "text": "#F8FAFC",
        "muted": "#CBD5E1",
        "accent": "#22D3EE",
        "accent2": "#FF6B1A",
        "light": False,
    },
    {
        "id": "arcade_chaos_grid",
        "label": "28 · Arcade Game Chaos (Obsidian/Gold/Coral)",
        "bg": "#070913",
        "cardBg": "#101426",
        "text": "#FFFFFF",
        "muted": "#CBD5E1",
        "accent": "#FACC15",
        "accent2": "#FF3B6B",
        "light": False,
    },
    {
        "id": "cloud_blueprint_grid",
        "label": "29 · System Design Cloud Blueprint (Sky/Emerald)",
        "bg": "#060B16",
        "cardBg": "#0A1120",
        "text": "#F8FAFC",
        "muted": "#94A3B8",
        "accent": "#38BDF8",
        "accent2": "#22C55E",
        "light": False,
    },
]

TRANSITIONS_CATALOG: list[dict[str, str]] = [
    {"id": "auto", "label": "Auto Varied Flow"},
    {"id": "cross_zoom", "label": "Cross Zoom Warp"},
    {"id": "zoom_in", "label": "Fast Portal Zoom In"},
    {"id": "slide_up", "label": "Momentum Slide Up"},
    {"id": "smooth_slide", "label": "Gentle Smooth Slide"},
    {"id": "slide_left", "label": "Horizontal Swipe Left"},
    {"id": "whip_pan", "label": "Kinetic Whip Pan"},
    {"id": "iris_wipe", "label": "Radial Iris Reveal"},
    {"id": "flip_3d", "label": "3D Perspective Flip"},
    {"id": "flash_cut", "label": "Kinetic Impact Cut"},
    {"id": "glitch_cut", "label": "Chromatic Glitch Cut"},
    {"id": "fade", "label": "Soft Editorial Fade"},
    {"id": "smooth_dissolve", "label": "Smooth Scale Dissolve"},
]

CAMERA_RIGS_CATALOG: list[dict[str, str]] = [
    {"id": "auto", "label": "Auto Organic Rig"},
    {"id": "push_in", "label": "Smooth Push-In"},
    {"id": "slow_push", "label": "Subtle Slow Push"},
    {"id": "pull_out", "label": "Wide Pull-Out"},
    {"id": "handheld_drift", "label": "Natural Handheld Drift"},
    {"id": "parallax", "label": "Floating Depth Parallax"},
    {"id": "orbit_tilt", "label": "3D Subtle Orbit Tilt"},
    {"id": "punch_beat", "label": "Hook Impact Punch"},
    {"id": "kinetic_shake", "label": "High-Energy Kinetic Beat"},
]

DEFAULT_STYLE: dict[str, Any] = {
    "id": "dokkholab_orange",
    "label": "DokkhoLab Dark Orange (Reference)",
    "stage_id": "dokkholab_grid",
    "bg_color": "#0B0F14",
    "card_bg": "#141A21",
    "card_border": "rgba(255,255,255,0.10)",
    "accent_color": "#FF6B1A",
    "accent_secondary": "#FF8A3D",
    "text_color": "#F7F5F0",
    "muted_color": "#8E98A8",
    "display_font": "PlusJakartaSansLocal",
    "body_font": "InterLocal",
    "mono_font": "JetBrainsMonoLocal",
    "bangla_font": "HindSiliguriLocal",
    "caption_style": "word_pill",
    "caption_animation": "word_pop",
    "caption_size": 52,
    "caption_bottom_px": 215,
    "dot_grid_opacity": 0.24,
    "glow_intensity": 0.55,
    "show_dot_grid": True,
    "corner_radius": 28,
}

BUILTIN_PRESETS: list[dict[str, Any]] = [
    copy.deepcopy(DEFAULT_STYLE),
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "clean_minimal_light",
        "label": "Daylight SaaS Minimal (White/Cobalt)",
        "stage_id": "clean_minimal_light",
        "bg_color": "#F8FAFC",
        "card_bg": "#FFFFFF",
        "card_border": "rgba(15,23,42,0.10)",
        "accent_color": "#1677F9",
        "accent_secondary": "#3B82F6",
        "text_color": "#0F172A",
        "muted_color": "#64748B",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "editorial_magazine",
        "label": "Editorial Magazine (Ivory/Red-Orange)",
        "stage_id": "editorial_magazine",
        "bg_color": "#F3EFE6",
        "card_bg": "#FAF8F3",
        "card_border": "rgba(18,21,28,0.14)",
        "accent_color": "#E84A27",
        "accent_secondary": "#FF6B3D",
        "text_color": "#12151C",
        "muted_color": "#5E6573",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "terminal_matrix",
        "label": "Code Terminal Matrix (Emerald)",
        "stage_id": "terminal_matrix",
        "bg_color": "#050C09",
        "card_bg": "#0B1611",
        "card_border": "rgba(16,185,129,0.25)",
        "accent_color": "#10B981",
        "accent_secondary": "#34D399",
        "text_color": "#ECFDF5",
        "muted_color": "#6EE7B7",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "swiss_kinetic",
        "label": "Swiss Brutalist Grid (Yellow/Slate)",
        "stage_id": "swiss_kinetic",
        "bg_color": "#111215",
        "card_bg": "#191B20",
        "card_border": "rgba(255,255,255,0.16)",
        "accent_color": "#FACC15",
        "accent_secondary": "#FDE047",
        "text_color": "#F9FAFB",
        "muted_color": "#9CA3AF",
        "corner_radius": 12,
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "neon_synth_pulse",
        "label": "Synth Horizon Pulse (Magenta/Cyan)",
        "stage_id": "neon_synth_pulse",
        "bg_color": "#0A0614",
        "card_bg": "#130D24",
        "card_border": "rgba(236,72,153,0.28)",
        "accent_color": "#EC4899",
        "accent_secondary": "#06B6D4",
        "text_color": "#FAF5FF",
        "muted_color": "#A78BFA",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_pastel_saas",
        "label": "@whatastory · Infinity Pastel SaaS",
        "stage_id": "was_pastel_saas",
        "bg_color": "#F4F5FF",
        "card_bg": "#FFFFFF",
        "card_border": "rgba(139,92,246,0.18)",
        "accent_color": "#8B5CF6",
        "accent_secondary": "#58C4F6",
        "text_color": "#0F172A",
        "muted_color": "#475569",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_periwinkle_flow",
        "label": "@whatastory · Flike AI Pipeline Flow",
        "stage_id": "was_periwinkle_flow",
        "bg_color": "#E6ECFA",
        "card_bg": "#FFFFFF",
        "card_border": "rgba(47,111,237,0.18)",
        "accent_color": "#2F6FED",
        "accent_secondary": "#16A34A",
        "text_color": "#0F172A",
        "muted_color": "#475569",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_emerald_liquid",
        "label": "@whatastory · Emerald Liquid AI Core",
        "stage_id": "was_emerald_liquid",
        "bg_color": "#08100B",
        "card_bg": "#0E1C14",
        "card_border": "rgba(110,255,142,0.26)",
        "accent_color": "#6EFF8E",
        "accent_secondary": "#10B981",
        "text_color": "#ECFDF5",
        "muted_color": "#86EFAC",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_midnight_radar",
        "label": "@whatastory · Midnight Radar CRM",
        "stage_id": "was_midnight_radar",
        "bg_color": "#070B19",
        "card_bg": "#121622",
        "card_border": "rgba(31,81,255,0.34)",
        "accent_color": "#1F51FF",
        "accent_secondary": "#60A5FA",
        "text_color": "#F8FAFC",
        "muted_color": "#93C5FD",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_lavender_orbit",
        "label": "@whatastory · Viable Pastel Orbit",
        "stage_id": "was_lavender_orbit",
        "bg_color": "#F2EFFA",
        "card_bg": "#FFFFFF",
        "card_border": "rgba(108,92,231,0.20)",
        "accent_color": "#6C5CE7",
        "accent_secondary": "#E15A52",
        "text_color": "#1E1B4B",
        "muted_color": "#5B5482",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_fintech_lime",
        "label": "@whatastory · Fintech Lime Orbit",
        "stage_id": "was_fintech_lime",
        "bg_color": "#0C1814",
        "card_bg": "#12241E",
        "card_border": "rgba(158,255,77,0.28)",
        "accent_color": "#9EFF4D",
        "accent_secondary": "#2DD4BF",
        "text_color": "#F8FAFC",
        "muted_color": "#A7F3D0",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_bento_analytics",
        "label": "@whatastory · Bento Contrast BI",
        "stage_id": "was_bento_analytics",
        "bg_color": "#EAECEF",
        "card_bg": "#FFFFFF",
        "card_border": "rgba(15,23,42,0.12)",
        "accent_color": "#FB6B54",
        "accent_secondary": "#14B8A6",
        "text_color": "#0F172A",
        "muted_color": "#475569",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_glass_photo",
        "label": "@whatastory · Frosted Glass Overlay",
        "stage_id": "was_glass_photo",
        "bg_color": "#141923",
        "card_bg": "rgba(15,23,42,0.72)",
        "card_border": "rgba(255,255,255,0.24)",
        "accent_color": "#FB6B54",
        "accent_secondary": "#38BDF8",
        "text_color": "#F8FAFC",
        "muted_color": "#CBD5E1",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_editorial_bokeh",
        "label": "@whatastory · Editorial Bokeh 2D",
        "stage_id": "was_editorial_bokeh",
        "bg_color": "#F7F9FC",
        "card_bg": "#FFFFFF",
        "card_border": "rgba(19,46,122,0.14)",
        "accent_color": "#132E7A",
        "accent_secondary": "#E5B869",
        "text_color": "#0F172A",
        "muted_color": "#475569",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_kinetic_spline",
        "label": "@whatastory · Dark Kinetic Spline",
        "stage_id": "was_kinetic_spline",
        "bg_color": "#0C0F0D",
        "card_bg": "#151B17",
        "card_border": "rgba(123,255,158,0.24)",
        "accent_color": "#7BFF9E",
        "accent_secondary": "#38BDF8",
        "text_color": "#F8FAFC",
        "muted_color": "#94A3B8",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_orbital_studio",
        "label": "@whatastory · 3D Orbital Ribbons",
        "stage_id": "was_orbital_studio",
        "bg_color": "#F8FAFC",
        "card_bg": "#FFFFFF",
        "card_border": "rgba(15,23,42,0.12)",
        "accent_color": "#D96B52",
        "accent_secondary": "#2E6FD9",
        "text_color": "#0F172A",
        "muted_color": "#475569",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "was_indigo_space",
        "label": "@whatastory · Indigo Space Agent",
        "stage_id": "was_indigo_space",
        "bg_color": "#120B38",
        "card_bg": "#1B114D",
        "card_border": "rgba(168,85,247,0.34)",
        "accent_color": "#A855F7",
        "accent_secondary": "#38BDF8",
        "text_color": "#FAF5FF",
        "muted_color": "#C4B5FD",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "ref_crimson_paper",
        "label": "AISeeKing · Crimson Paper Explainer",
        "stage_id": "ref_crimson_paper",
        "bg_color": "#FDF7F7",
        "card_bg": "#FFFFFF",
        "card_border": "rgba(225,29,72,0.16)",
        "accent_color": "#E11D48",
        "accent_secondary": "#FB7185",
        "text_color": "#111827",
        "muted_color": "#64748B",
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "ref_midnight_countdown",
        "label": "The Next Shore · Dark Countdown Doc",
        "stage_id": "ref_midnight_countdown",
        "bg_color": "#060916",
        "card_bg": "#0D1326",
        "card_border": "rgba(244,63,94,0.32)",
        "accent_color": "#F43F5E",
        "accent_secondary": "#38BDF8",
        "text_color": "#F8FAFC",
        "muted_color": "#94A3B8",
    },
    {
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
    },
    {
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
    },
    {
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
    },
    {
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
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "spatial_glass_prism",
        "label": "DokkhoLab Pro · Spatial Glass 3D Terrain",
        "stage_id": "spatial_glass_prism",
        "bg_color": "#050B16",
        "card_bg": "#0A1224",
        "card_border": "rgba(34,211,238,0.42)",
        "accent_color": "#22D3EE",
        "accent_secondary": "#FF6B1A",
        "text_color": "#F8FAFC",
        "muted_color": "#CBD5E1",
        "caption_style": "word_pill",
        "caption_animation": "word_pop",
        "caption_size": 46,
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "arcade_chaos_grid",
        "label": "Game Clip · Arcade Chaos & Funny Explainer",
        "stage_id": "arcade_chaos_grid",
        "bg_color": "#070913",
        "card_bg": "#101426",
        "card_border": "rgba(250,204,21,0.55)",
        "accent_color": "#FACC15",
        "accent_secondary": "#FF3B6B",
        "text_color": "#FFFFFF",
        "muted_color": "#CBD5E1",
        "caption_style": "kinetic_bounce",
        "caption_animation": "word_reveal_pop",
        "caption_size": 54,
        "caption_bottom_px": 230,
    },
    {
        **copy.deepcopy(DEFAULT_STYLE),
        "id": "cloud_blueprint_grid",
        "label": "System Design · CDN & Cloud Blueprint",
        "stage_id": "cloud_blueprint_grid",
        "bg_color": "#060B16",
        "card_bg": "#0A1120",
        "card_border": "rgba(56,189,248,0.42)",
        "accent_color": "#38BDF8",
        "accent_secondary": "#22C55E",
        "text_color": "#F8FAFC",
        "muted_color": "#94A3B8",
        "caption_style": "word_pill",
        "caption_animation": "word_pop",
        "caption_size": 44,
        "caption_bottom_px": 68,
    },
]

VOICE_PRESETS: list[dict[str, str]] = [
    {"id": "en-US-AndrewMultilingualNeural", "label": "English (US) - Andrew HD (Warm Natural Podcast Host)", "lang": "english"},
    {"id": "en-US-BrianMultilingualNeural", "label": "English (US) - Brian HD (Deep Smooth Creator)", "lang": "english"},
    {"id": "en-US-AvaNeural", "label": "English (US) - Ava (Fluent Expressive Storyteller)", "lang": "english"},
    {"id": "en-US-EmmaNeural", "label": "English (US) - Emma (Crisp Friendly Host)", "lang": "english"},
    {"id": "en-US-SteffanNeural", "label": "English (US) - Steffan (Calm Documentary)", "lang": "english"},
    {"id": "en-US-BrianNeural", "label": "English (US) - Brian (Clear Warm Narrator)", "lang": "english"},
    {"id": "en-GB-SoniaNeural", "label": "English (UK) - Sonia (Smooth British Host)", "lang": "english"},
    {"id": "en-US-AriaNeural", "label": "English (US) - Aria Neural", "lang": "english"},
    {"id": "en-US-JennyNeural", "label": "English (US) - Jenny Neural", "lang": "english"},
    {"id": "en-US-GuyNeural", "label": "English (US) - Guy Neural (Classic)", "lang": "english"},
    {"id": "bn-BD-PradeepNeural", "label": "Bangla (Bangladesh) - Pradeep (Natural Presenter)", "lang": "bangla"},
    {"id": "bn-BD-NabanitaNeural", "label": "Bangla (Bangladesh) - Nabanita (Natural Storyteller)", "lang": "bangla"},
    {"id": "custom_upload", "label": "My Recorded / Uploaded Voice (Whisper Sync)", "lang": "any"},
    {"id": "silent", "label": "Silent (Music + SFX Only)", "lang": "any"},
]

FORMAT_PRESETS: dict[str, tuple[int, int]] = {
    "9:16": (1080, 1920),
    "16:9": (1920, 1080),
    "4:5": (1080, 1350),
    "1:1": (1080, 1080),
}


def resolve_project_dimensions(proj: dict[str, Any] | None) -> tuple[int, int]:
    """Resolve even (width, height) pixel dimensions from format preset or customWidth/customHeight."""
    p = proj or {}
    fmt = str(p.get("format") or "9:16").strip()
    cw = p.get("customWidth") or p.get("custom_width")
    ch = p.get("customHeight") or p.get("custom_height")
    if (fmt == "custom" or (cw and ch)) and cw and ch:
        try:
            w = max(320, min(3840, (int(round(float(cw))) // 2) * 2))
            h = max(320, min(3840, (int(round(float(ch))) // 2) * 2))
            if w > 0 and h > 0:
                return w, h
        except (TypeError, ValueError):
            pass
    return FORMAT_PRESETS.get(fmt, (1080, 1920))

PLATFORM_EXPORT_SPECS: list[dict[str, Any]] = [
    {"id": "youtube_landscape", "label": "YouTube (16:9 Widescreen)", "platform": "YouTube", "format": "16:9", "suffix": "youtube-16x9", "caption_bottom_px": 72},
    {"id": "youtube_shorts", "label": "YouTube Shorts (9:16 Vertical)", "platform": "YouTube", "format": "9:16", "suffix": "youtube-shorts-9x16", "caption_bottom_px": 235},
    {"id": "instagram_reels", "label": "Instagram Reels (9:16 Vertical)", "platform": "Instagram", "format": "9:16", "suffix": "instagram-reels-9x16", "caption_bottom_px": 265},
    {"id": "facebook_feed", "label": "Facebook & IG Feed (4:5 Portrait)", "platform": "Facebook", "format": "4:5", "suffix": "facebook-feed-4x5", "caption_bottom_px": 140},
    {"id": "facebook_reels", "label": "Facebook Reels (9:16 Vertical)", "platform": "Facebook", "format": "9:16", "suffix": "facebook-reels-9x16", "caption_bottom_px": 250},
    {"id": "square_1x1", "label": "Social Square (1:1 Feed)", "platform": "Facebook", "format": "1:1", "suffix": "square-1x1", "caption_bottom_px": 120},
]

# All 34 reusable React motion-graphics components
EFFECTS_CATALOG: list[dict[str, str]] = [
    {"id": "orbit", "number": "01", "label": "01 · Orbit", "micro": "EFFECT 01 · ORBIT", "desc": "UI pills orbit in 3D space around the central focal card"},
    {"id": "chat_takeover", "number": "02", "label": "02 · Chat Takeover", "micro": "EFFECT 02 · CHAT TAKEOVER", "desc": "Chat box expands, messages stagger up and turn into skeleton shimmer"},
    {"id": "frame_escape", "number": "03", "label": "03 · Frame Escape", "micro": "EFFECT 03 · FRAME ESCAPE", "desc": "Focal UI card bursts past outer frame boundaries with 3D lift"},
    {"id": "snap_zoom", "number": "04", "label": "04 · Snap Zoom", "micro": "EFFECT 04 · SNAP ZOOM", "desc": "High-impact punch zoom with overshoot into giant hero stat"},
    {"id": "checklist_pop", "number": "05", "label": "05 · Checklist Pop", "micro": "EFFECT 05 · CHECKLIST POP", "desc": "Checklist items pop in sequentially with glowing SVG ticks"},
    {"id": "headline_stack", "number": "06", "label": "06 · Headline Stack", "micro": "EFFECT 06 · HEADLINE STACK", "desc": "Multi-line oversized headlines stack in staggered"},
    {"id": "zoom_transition", "number": "07", "label": "07 · Zoom Transition", "micro": "EFFECT 07 · ZOOM TRANSITION", "desc": "Portal zoom transition smoothly pulling into incoming media/card"},
    {"id": "growth_curve", "number": "08", "label": "08 · Growth Curve", "micro": "EFFECT 08 · GROWTH CURVE", "desc": "Live animated spline chart + counting hero number"},
    {"id": "studio_reveal", "number": "09", "label": "09 · Studio Reveal", "micro": "EFFECT 09 · STUDIO REVEAL", "desc": "Raw wireframe code sweeps into polished SaaS UI card"},
    {"id": "broll_overlay", "number": "10", "label": "10 · B-Roll Overlay", "micro": "EFFECT 10 · B-ROLL OVERLAY", "desc": "Layered context tiles glide diagonally over primary card"},
    {"id": "paper_cutout", "number": "11", "label": "11 · Paper Cutout", "micro": "EFFECT 11 · PAPER CUTOUT", "desc": "Multi-plane tactile architectural layers with depth shadows"},
    {"id": "dolly_zoom", "number": "12", "label": "12 · Dolly Zoom", "micro": "EFFECT 12 · DOLLY ZOOM", "desc": "Subject holds optical focus while backdrop depth warps"},
    {"id": "magazine_cover", "number": "13", "label": "13 · Magazine Cover", "micro": "EFFECT 13 · MAGAZINE COVER", "desc": "High-contrast tech magazine masthead with oversized watermark numeral"},
    {"id": "liquid_glass", "number": "14", "label": "14 · Liquid Glass", "micro": "EFFECT 14 · LIQUID GLASS", "desc": "Frosted translucent glass surface with diagonal specular sweep"},
    {"id": "zoom_through", "number": "15", "label": "15 · Zoom Through", "micro": "EFFECT 15 · ZOOM THROUGH", "desc": "Camera dives straight through a central aperture into nested insight"},
    {"id": "background_swap", "number": "16", "label": "16 · Background Swap", "micro": "EFFECT 16 · BACKDROP SWAP", "desc": "Subject remains locked while background grid wipes to radial glow"},
    {"id": "frame_break", "number": "17", "label": "17 · Frame Break", "micro": "EFFECT 17 · FRAME BREAK", "desc": "3D metric card ruptures past frame border with kinetic energy bar"},
    {"id": "highlight_zoom", "number": "18", "label": "18 · Highlight Zoom", "micro": "EFFECT 18 · HIGHLIGHT ZOOM", "desc": "Critical insight magnifies & glows while sibling lines dim"},
    {"id": "phone_mockup", "number": "19", "label": "19 · Phone Mockup", "micro": "EFFECT 19 · PHONE MOCKUP", "desc": "Floating tilted glass phone screen with live UI & follow pill"},
    {"id": "kinetic_typography", "number": "20", "label": "20 · Kinetic Type Flood", "micro": "EFFECT 20 · KINETIC TYPE", "desc": "Borderless full-screen multi-lane moving kinetic display typography"},
    {"id": "split_versus", "number": "21", "label": "21 · Split Versus (VS)", "micro": "EFFECT 21 · SPLIT VERSUS", "desc": "Dual-panel Old vs New comparison split by glowing animated divider"},
    {"id": "code_terminal", "number": "22", "label": "22 · Live Code Terminal", "micro": "EFFECT 22 · CODE TERMINAL", "desc": "Realistic syntax-highlighted IDE window typing live commands & output"},
    {"id": "kpi_trio", "number": "23", "label": "23 · Bento KPI Trio", "micro": "EFFECT 23 · BENTO KPI", "desc": "Asymmetric 3-tile analytics Bento grid with live sparklines"},
    {"id": "radial_gauge", "number": "24", "label": "24 · Radial Gauge Meter", "micro": "EFFECT 24 · SCORE GAUGE", "desc": "Animated semicircular SVG speedometer sweeping cleanly to target score"},
    {"id": "timeline_spine", "number": "25", "label": "25 · Timeline Milestone Spine", "micro": "EFFECT 25 · TIMELINE SPINE", "desc": "Vertical glowing progress beam lighting sequential milestone nodes"},
    {"id": "notification_waterfall", "number": "26", "label": "26 · Notification Waterfall", "micro": "EFFECT 26 · ALERT STACK", "desc": "Staggered translucent push notifications cascading in dynamically"},
    {"id": "browser_window", "number": "27", "label": "27 · SaaS Browser Portal", "micro": "EFFECT 27 · WEB PORTAL", "desc": "Desktop browser frame with animated pointer clicking live CTA"},
    {"id": "glitch_reveal", "number": "28", "label": "28 · Chromatic Glitch Snap", "micro": "EFFECT 28 · GLITCH SNAP", "desc": "RGB channel slice snap revealing bold urgent warning or headline"},
    {"id": "card_fan", "number": "29", "label": "29 · 3D Fanned Card Deck", "micro": "EFFECT 29 · CARD DECK", "desc": "Fanned stack of 3 angled cards rotating cleanly into spotlight"},
    {"id": "audio_spectrum", "number": "30", "label": "30 · Audio Wave Spectrum", "micro": "EFFECT 30 · VOICE SPECTRUM", "desc": "Voice-reactive vertical equalizer bars & circular waveform halo"},
    {"id": "pyramid_funnel", "number": "31", "label": "31 · Conversion Funnel", "micro": "EFFECT 31 · FUNNEL FLOW", "desc": "Multi-stage tapered horizontal bars showing filtering down to top result"},
    {"id": "quote_spotlight", "number": "32", "label": "32 · Editorial Quote Stage", "micro": "EFFECT 32 · QUOTE STAGE", "desc": "Giant typographic quote block with word-by-word highlight & badge"},
    {"id": "matrix_grid", "number": "33", "label": "33 · Interactive Control Matrix", "micro": "EFFECT 33 · CONTROL MATRIX", "desc": "2×2 glowing node grid activating sequentially until full system lock"},
    {"id": "countdown_burst", "number": "34", "label": "34 · Rapid Beat Burst", "micro": "EFFECT 34 · BEAT BURST", "desc": "High-tempo pulsing radial rays & kinetic beat counter opening"},
    {"id": "was_saas_switcher", "number": "35", "label": "35 · @whatastory Pastel SaaS Switcher", "micro": "WAS · SAAS SWITCHER", "desc": "Infinity-style floating SaaS cards, status pills, connected nodes & animated view cursor"},
    {"id": "was_bezier_flow", "number": "36", "label": "36 · @whatastory AI Bezier Flow", "micro": "WAS · BEZIER FLOW", "desc": "Flike-style royal-blue pipeline pills & multi-color Bezier ribbon threading 3 medallions"},
    {"id": "was_liquid_ai_core", "number": "37", "label": "37 · @whatastory Emerald Liquid AI Core", "micro": "WAS · LIQUID AI CORE", "desc": "Showreel-style matte AI orb wrapped in neon emerald sinusoidal waveform threads"},
    {"id": "was_kinetic_spline", "number": "38", "label": "38 · @whatastory Kinetic Spline Type", "micro": "WAS · KINETIC SPLINE", "desc": "Bokeh/spline display typography gliding effortlessly along glowing SVG Bézier rails"},
    {"id": "was_orbital_ribbons", "number": "39", "label": "39 · @whatastory 3D Orbital Ribbons", "micro": "WAS · ORBITAL RIBBONS", "desc": "Layered 3D rotating multi-color studio ribbons framing central focal card/image"},
    {"id": "was_radar_crm", "number": "40", "label": "40 · @whatastory Radar Target & Dark CRM", "micro": "WAS · RADAR CRM", "desc": "Midnight radar rings transitioning into 3D-tilted dark UI card with 3 KPI donut gauges"},
    {"id": "was_pastel_orbit", "number": "41", "label": "41 · @whatastory Viable Pastel Orbit", "micro": "WAS · PASTEL ORBIT", "desc": "Lavender-blush orbital discs converging along translucent Bezier data streams"},
    {"id": "was_fintech_orbit", "number": "42", "label": "42 · @whatastory Fintech Lime Orbit", "micro": "WAS · FINTECH ORBIT", "desc": "Dark teal & neon lime central sphere tethered to bold uppercase financial callouts"},
    {"id": "was_bento_analytics", "number": "43", "label": "43 · @whatastory Bento Analytics BI", "micro": "WAS · BENTO ANALYTICS", "desc": "Light+Dark contrast analytics grid with interactive chart plot & live circular KPI gauge"},
    {"id": "was_glass_receipt", "number": "44", "label": "44 · @whatastory Frosted Glass Receipt", "micro": "WAS · GLASS OVERLAY", "desc": "Live photo backdrop with frosted glassmorphism breakdown rows, image & coral pill"},
    {"id": "ref_code_benchmark", "number": "45", "label": "45 · AISeeKing Crimson Paper Benchmark", "micro": "REF · CODE BENCHMARK", "desc": "Porcelain white terminal/code card + crimson radial speedup ring & comparison bars"},
    {"id": "ref_countdown_constellation", "number": "46", "label": "46 · Next Shore Countdown Constellation", "micro": "REF · COUNTDOWN DOC", "desc": "10..1 milestone tracker, exponential glow curve & high-contrast news cutout card"},
    {"id": "fb_cartoon_explainer", "number": "47", "label": "47 · Ek Kothay 3D Cartoon Explainer", "micro": "FB · CARTOON EXPLAINER", "desc": "Pixar-lit illustrated 3D mentor & curious youth scenes with step-by-step highlight diagrams"},
    {"id": "fb_before_after_grade", "number": "48", "label": "48 · Cinematic Before/After Grade Reel", "micro": "FB · BEFORE/AFTER GRADE", "desc": "Vertical Before/After raw-to-graded split, orange isolation pop, giant serif hook & DM CTA"},
    {"id": "fb_waveform_promo", "number": "49", "label": "49 · Dark Waveform Voice Promo", "micro": "FB · VOICE WAVEFORM", "desc": "Minimal dark-teal starfield with voice-synced glowing violet waveform & crisp problem-to-CTA claims"},
    {"id": "anatomy_diagram", "number": "50", "label": "50 · Anatomy & System Diagram", "micro": "SLIDE 50 · ANATOMY", "desc": "Central concept node/image with 4 radiating SVG leader lines & pinned explanatory callouts"},
    {"id": "myth_vs_fact", "number": "51", "label": "51 · Myth vs Reality Contrast", "micro": "SLIDE 51 · MYTH BUST", "desc": "Crossed-out Myth card beside illuminated verified Reality proof panel"},
    {"id": "news_clipping", "number": "52", "label": "52 · News Clipping & Highlighter", "micro": "SLIDE 52 · EVIDENCE CLIP", "desc": "Publication masthead cutout with animated highlighter marker & screenshot inset"},
    {"id": "benchmark_bars", "number": "53", "label": "53 · Animated Benchmark Bar Race", "micro": "SLIDE 53 · BENCHMARKS", "desc": "Horizontal comparative progress bars plotting real chartData & chartLabels"},
    {"id": "pros_cons_scale", "number": "54", "label": "54 · Trade-Off Balance Scale", "micro": "SLIDE 54 · TRADE-OFFS", "desc": "Animated tipping balance beam contrasting upfront Cost/Risk vs compounding Value"},
    {"id": "concept_equation", "number": "55", "label": "55 · Visual Concept Equation", "micro": "SLIDE 55 · FORMULA", "desc": "Modular formula blocks [Input A] + [Catalyst B] = [Outcome C] with spring pop"},
    {"id": "map_global_network", "number": "56", "label": "56 · Global Network World Map", "micro": "SLIDE 56 · GLOBAL MAP", "desc": "Stylized dot-matrix world map with pulsing geo hubs & animated arc transfers"},
    {"id": "document_contract", "number": "57", "label": "57 · Official Brief & Stamp", "micro": "SLIDE 57 · SPEC BRIEF", "desc": "Numbered rule/policy brief card with slamming animated vector rubber stamp"},
    {"id": "dialogue_debate", "number": "58", "label": "58 · Two-Speaker Q&A Debate", "micro": "SLIDE 58 · Q&A DEBATE", "desc": "Question bubble on left paired with highlighted expert insight card on right"},
    {"id": "step_carousel_3d", "number": "59", "label": "59 · 3D Step Progression Carousel", "micro": "SLIDE 59 · STEP CAROUSEL", "desc": "Horizontal 3-card depth strip spotlighting sequential execution steps"},
    {"id": "before_after_slider", "number": "60", "label": "60 · Universal Before / After Slider", "micro": "SLIDE 60 · BEFORE/AFTER", "desc": "Full comparison card with glowing sweep divider contrasting OLD vs NEW workflow"},
    {"id": "rank_ladder", "number": "61", "label": "61 · Top-N Ranked Podium Ladder", "micro": "SLIDE 61 · RANK LADDER", "desc": "Ascending Top-N ranked leaderboard plotting items & scores with #1 highlight"},
    {"id": "quadrant_matrix", "number": "62", "label": "62 · 2x2 Quadrant Matrix Plot", "micro": "SLIDE 62 · QUADRANT", "desc": "Cartesian 2x2 scatter plot highlighting the winning upper-right leader quadrant"},
    {"id": "layer_stack", "number": "63", "label": "63 · Cascading Architecture Stack", "micro": "SLIDE 63 · LAYER STACK", "desc": "Tiered 4-layer architecture stack rising cleanly from foundation to output"},
    {"id": "code_diff", "number": "64", "label": "64 · Code & Rule Diff Patch", "micro": "SLIDE 64 · LIVE DIFF", "desc": "Red removed lines vs Green upgraded rules sliding smoothly into terminal view"},
    {"id": "feature_scorecard", "number": "65", "label": "65 · Capability Scorecard Table", "micro": "SLIDE 65 · SCORECARD", "desc": "Two-column checkmark scorecard comparing Legacy vs Modern workflow"},
    {"id": "flow_decision_tree", "number": "66", "label": "66 · Branching Decision Tree", "micro": "SLIDE 66 · DECISION TREE", "desc": "Question branch splitting cleanly into Optimal vs Alternative outcomes"},
    {"id": "metric_sparkline", "number": "67", "label": "67 · Hero Stat + Live Sparkline", "micro": "SLIDE 67 · SPARKLINE", "desc": "Oversized headline figure paired with animated continuous trajectory curve"},
    {"id": "poll_bars", "number": "68", "label": "68 · Survey Vote Distribution Bars", "micro": "SLIDE 68 · POLL BARS", "desc": "Horizontal voter survey bars filling dynamically to target percentages"},
    {"id": "receipt_itemizer", "number": "69", "label": "69 · Dashed Ledger Receipt", "micro": "SLIDE 69 · RECEIPT", "desc": "Transparent itemized breakdown rows summing cleanly into a bold bottom line"},
    {"id": "chapter_banner", "number": "70", "label": "70 · Widescreen Chapter Banner", "micro": "SLIDE 70 · CHAPTER", "desc": "Editorial act banner with giant translucent numeral watermark and ink rule"},
    {"id": "sticky_note_wall", "number": "71", "label": "71 · Tilted Sticky Note Takeaways", "micro": "SLIDE 71 · STICKY NOTES", "desc": "Three staggered ideaboard notes snapping in with priority note indices"},
    {"id": "accordion_steps", "number": "72", "label": "72 · Active-Row Process Accordion", "micro": "SLIDE 72 · ACCORDION", "desc": "Four sequential process steps illuminating and expanding turn by turn"},
    {"id": "whiteboard_sketch", "number": "73", "label": "73 · Highlighter Sweep Whiteboard", "micro": "SLIDE 73 · WHITEBOARD", "desc": "Dashed intuition board with sweeping accent highlighter mark & arrow list"},
    {"id": "podcast_episode_card", "number": "74", "label": "74 · Audio Episode Waveform Card", "micro": "SLIDE 74 · AUDIO CARD", "desc": "Sleek spoken-audio episode frame with moving multi-bar peak playhead"},
    {"id": "ticker_tape", "number": "75", "label": "75 · Live Financial Ticker Strip", "micro": "SLIDE 75 · TICKER TAPE", "desc": "Green delta trend pill paired with indexed financial/margin summary tiles"},
    {"id": "magnifying_lens", "number": "76", "label": "76 · Sweeping Magnifier Inspection", "micro": "SLIDE 76 · MAGNIFIER", "desc": "Animated circular lens spotlighting an overlooked hidden detail"},
    {"id": "dual_phone_chat", "number": "77", "label": "77 · Two-Sided Chat Thread", "micro": "SLIDE 77 · CHAT THREAD", "desc": "Left question bubbles paired neatly with glowing right response cards"},
    {"id": "big_stat_trend", "number": "78", "label": "78 · Oversized Hero Stat & Bar", "micro": "SLIDE 78 · HERO STAT", "desc": "Massive focal metric paired with clean contextual progress meter"},
    {"id": "heatmap_calendar", "number": "79", "label": "79 · Consistency Matrix Heatmap", "micro": "SLIDE 79 · HEATMAP", "desc": "48-cell activity consistency grid lighting up sequentially over time"},
    {"id": "donut_breakdown", "number": "80", "label": "80 · Segmented Donut Chart Ring", "micro": "SLIDE 80 · DONUT RING", "desc": "Animated SVG donut ring chart paired with labeled percentage breakdown"},
    {"id": "newspaper_column", "number": "81", "label": "81 · Broadsheet Two-Column Print", "micro": "SLIDE 81 · BROADSHEET", "desc": "Editorial two-column report layout contrasting article extract & callout"},
    {"id": "orbital_solar_system", "number": "82", "label": "82 · Rotating Orbital Ecosystem", "micro": "SLIDE 82 · ORBITAL HUB", "desc": "Core hub circled smoothly by rotating capability satellites"},
    {"id": "social_post_card", "number": "83", "label": "83 · Verified Creator Social Post", "micro": "SLIDE 83 · SOCIAL POST", "desc": "Verified creator post frame highlighting shareable lessons & claims"},
    {"id": "browser_split_compare", "number": "84", "label": "84 · Dual Browser Window Diff", "micro": "SLIDE 84 · DUAL WINDOW", "desc": "Side-by-side miniature windows contrasting Legacy vs Automated UX"},
    {"id": "countdown_flip_clock", "number": "85", "label": "85 · Split-Flap Mechanical Flip Tile", "micro": "SLIDE 85 · FLIP CLOCK", "desc": "Dark split-flap mechanical tile snapping into sharp countdown milestones"},
    {"id": "ai_3d_neural_brain", "number": "86", "label": "86 · WebGL 3D Neural Constellation", "micro": "PRO 3D · NEURAL BRAIN", "desc": "Real Three.js 3D rotating synaptic node sphere paired with AI telemetry cards"},
    {"id": "ai_architecture_flow", "number": "87", "label": "87 · Evolving Agent Signal Pipeline", "micro": "PRO PATH · PIPELINE", "desc": "Self-drawing Remotion Bezier connector cables & traveling energy photons across stages"},
    {"id": "ai_screen_zoom_spot", "number": "88", "label": "88 · 2.5D OS Screen-Zoom Spotlight", "micro": "PRO UI · SCREEN ZOOM", "desc": "Smooth Apple/Fireship camera pan & zoom onto active IDE/product rows with click ripples"},
    {"id": "ai_gpu_stack_3d", "number": "89", "label": "89 · WebGL 3D Exploded Compute Stack", "micro": "PRO 3D · GPU STACK", "desc": "3D rotating layered compute blades & tensor packets beside numbered stack specs"},
    {"id": "ai_terminal_trace", "number": "90", "label": "90 · Live Agent Reasoning & Speed Curve", "micro": "PRO IDE · AGENT TRACE", "desc": "Sequential [PLAN]->[TOOL]->[EXEC]->[DONE] trace paired with self-drawing throughput curve"},
    {"id": "game_clip_reaction", "number": "91", "label": "91 · Funny Game Clip Reaction & Zoom Punch", "micro": "GAME CLIP · REACTION", "desc": "Gameplay monitor HUD with HP/XP bars, mid-scene punch-in zoom, meme stamp & SFX cue"},
    {"id": "game_clip_breakdown", "number": "92", "label": "92 · Game Clip Mechanic & XP Breakdown", "micro": "GAME CLIP · EXPLAINER", "desc": "Animated XP/clutch progress meter paired with step-by-step physics logic & SFX cues"},
    {"id": "sys_cdn_topology", "number": "93", "label": "93 · CDN Global Edge & Origin Topology", "micro": "SYS DESIGN · EDGE MAP", "desc": "Interactive network routing map contrasting direct cross-ocean origin hops vs nearest Edge PoP hits"},
    {"id": "sys_cache_flow", "number": "94", "label": "94 · Edge Caching Hit vs Miss Sequence", "micro": "SYS DESIGN · CACHE FLOW", "desc": "Animated request sequence diagram for Cache Miss origin fetch vs Cache Hit local edge reply & Cache-Control"},
    {"id": "bar_chart_animated", "number": "95", "label": "95 · Animated Bar Chart", "micro": "CHART · BAR", "desc": "Staggered spring-growing bars with peak highlight"},
    {"id": "line_area_chart", "number": "96", "label": "96 · Line & Area Chart", "micro": "CHART · LINE AREA", "desc": "Self-drawing SVG path with gradient area reveal"},
    {"id": "donut_ring_chart", "number": "97", "label": "97 · Donut Ring Chart", "micro": "CHART · DONUT", "desc": "Radial progress multi-segment donut with center KPI"},
    {"id": "racing_bar_chart", "number": "98", "label": "98 · Racing Bar Chart", "micro": "CHART · BAR RACE", "desc": "Live-reordering horizontal bar race across time steps"},
    {"id": "comparison_versus", "number": "99", "label": "99 · Comparison Versus Meter", "micro": "CHART · VERSUS", "desc": "Split-screen dual showdown with impact badge"},
    {"id": "funnel_pyramid", "number": "100", "label": "100 · Funnel & Pyramid Flow", "micro": "CHART · FUNNEL", "desc": "Sequential tier conversion flow with drop-offs"},
    {"id": "scatter_bubble_plot", "number": "101", "label": "101 · Scatter Bubble Plot", "micro": "CHART · SCATTER", "desc": "Coordinate grid with spring-animated bubbles"},
    {"id": "kpi_ticker_grid", "number": "102", "label": "102 · KPI Ticker Grid", "micro": "CHART · KPI GRID", "desc": "2x2 metric cards with odometer-style rolling numbers"},
]

VALID_EFFECT_IDS = {e["id"] for e in EFFECTS_CATALOG}


def detect_language(text: str) -> str:
    if re.search(r"[\u0980-\u09FF]", text or ""):
        return "bangla"
    return "english"


def split_sentences(text: str) -> list[str]:
    cleaned = " ".join((text or "").strip().split())
    if not cleaned:
        return []
    parts = re.split(r"(?<=[।!?\.])\s+", cleaned)
    return [p.strip() for p in parts if p.strip()]


def load_style_presets() -> list[dict[str, Any]]:
    PRESETS_DIR.mkdir(parents=True, exist_ok=True)
    presets = [copy.deepcopy(p) for p in BUILTIN_PRESETS]
    seen = {p["id"] for p in presets}
    for path in sorted(PRESETS_DIR.glob("*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            if isinstance(data, dict) and data.get("id") and data["id"] not in seen:
                presets.append({**DEFAULT_STYLE, **data})
                seen.add(data["id"])
        except Exception:
            pass
    return presets


def save_style_preset(preset: dict[str, Any]) -> dict[str, Any]:
    PRESETS_DIR.mkdir(parents=True, exist_ok=True)
    pid = re.sub(r"[^a-zA-Z0-9_-]", "_", str(preset.get("id") or preset.get("label") or "custom")).lower()
    merged = {**DEFAULT_STYLE, **preset, "id": pid}
    target = PRESETS_DIR / f"{pid}.json"
    target.write_text(json.dumps(merged, ensure_ascii=False, indent=2), encoding="utf-8")
    return merged


def _extract_hero_number(text: str) -> str:
    m = re.search(r"([$€£৳]?\d+(?:[.,]\d+)?(?:\s?(?:%|x|X|K|M|B|ms|s|\+|/yr|/mo))?)", text)
    return m.group(1).strip() if m else ""


def _split_colon_heading(text: str) -> tuple[str, str]:
    """Split explicit `Short Topic: body` sentences without duplicating opening clauses."""
    s = (text or "").strip()
    m = re.match(r"^(?!https?://)(?!\d+:\d+)([^:\n]{2,42}):\s+(.{8,})$", s)
    if m and len(m.group(1).split()) <= 5:
        return m.group(1).strip().upper(), m.group(2).strip()
    return "", s


def _normalize_dedup(s: str) -> str:
    return re.sub(r"[^\w\u0980-\u09FF]+", " ", (s or "").lower()).strip()


def _is_heading_duplicate_of_item(heading: str, first_item: str) -> bool:
    """Return True if heading equals or matches the leading words/clause of first_item."""
    h = _normalize_dedup(heading)
    f = _normalize_dedup(first_item)
    if not h or not f:
        return False
    if h == f:
        return True
    h_words = h.split()
    f_words = f.split()
    if len(h_words) >= 2 and len(f_words) >= len(h_words) and f_words[: len(h_words)] == h_words:
        return True
    f_clean = re.sub(
        r"^(?:first|second|third|fourth|next|then|finally|meanwhile|step \d+)\s+",
        "",
        f,
    ).split()
    if len(h_words) >= 2 and len(f_clean) >= len(h_words) and f_clean[: len(h_words)] == h_words:
        return True
    return False


def _clean_clauses(text: str, max_items: int = 4) -> list[str]:
    stripped = re.sub(
        r"^(?:first|second|third|fourth|next|then|finally|meanwhile|however|প্রথমত|দ্বিতীয়ত|তৃতীয়ত)\s*[,;:\-–—]\s*",
        "",
        (text or "").strip(),
        flags=re.IGNORECASE,
    )
    parts = [c.strip() for c in re.split(r"[,;]+", stripped) if len(c.strip()) > 3]
    return parts[:max_items] if len(parts) >= 2 else [text.strip()]


def _derive_topic_heading(text: str, max_words: int = 4) -> str:
    """Extract a clean headline strictly from focal non-list cards; never a generic placeholder."""
    cleaned = re.sub(
        r"^(?:first|second|third|fourth|next|then|finally|meanwhile|however|step\s*\d+|fact\s*(?:one|two|three|\d+)|question|প্রথমত|দ্বিতীয়ত|তৃতীয়ত|তথ্য\s*\S+|ধাপ\s*\S+)\s*[:,\-–—]?\s*",
        "",
        (text or "").strip(),
        flags=re.IGNORECASE,
    )
    words = [re.sub(r"^[\"'`(\[]+|[\"'`.,!?;:)\]]+$", "", w) for w in cleaned.split()]
    words = [w for w in words if w]
    if not words:
        words = [re.sub(r"^[\"'`(\[]+|[\"'`.,!?;:)\]]+$", "", w) for w in (text or "").split() if w]
    return " ".join(words[:max_words]).upper()


def infer_scene_effect(text: str, idx: int, total: int) -> tuple[str, dict[str, Any]]:
    """Map spoken sentences dynamically onto diverse layouts strictly from that single scene's text."""
    colon_title, body_text = _split_colon_heading(text)
    low = body_text.lower()
    hero_num = _extract_hero_number(body_text)
    derived_title = _derive_topic_heading(body_text, max_words=4)
    clauses = _clean_clauses(body_text, max_items=4)

    def _finalize(effect_id: str, data: dict[str, Any]) -> tuple[str, dict[str, Any]]:
        first_body = ""
        for key in ("items", "textLines"):
            val = data.get(key)
            if isinstance(val, list) and val:
                first_body = str(val[0] or "")
                break
            if isinstance(val, str) and val.strip():
                first_body = val.strip()
                break
        # Never allow the card header to duplicate/prefix the first visible bullet/line!
        if effect_id not in ("countdown_burst", "glitch_reveal", "radial_gauge", "audio_spectrum"):
            if _is_heading_duplicate_of_item(str(data.get("title") or ""), first_body):
                data["title"] = ""
        return effect_id, data

    if idx == 0:
        eff = "countdown_burst" if hero_num else ("glitch_reveal" if "never" in low or "stop" in low or "ভুল" in body_text else "snap_zoom")
        use_title = (colon_title or derived_title) if eff in ("countdown_burst", "glitch_reveal") else colon_title
        return _finalize(
            eff,
            {
                "title": use_title,
                "number": hero_num or "01",
                "unit": "",
                "textLines": [body_text],
                "items": [body_text],
            },
        )

    if idx == total - 1 and total >= 3:
        return _finalize(
            "phone_mockup",
            {
                "title": colon_title,
                "subtitle": "",
                "number": "",
                "textLines": [body_text],
                "items": [body_text],
            },
        )

    if "?" in body_text or any(k in low for k in ("comment", "ask", "question", "why ", "how ", "কেন", "কীভাবে")):
        return _finalize(
            "chat_takeover",
            {
                "title": colon_title,
                "textLines": [body_text],
                "items": [body_text],
            },
        )

    if any(k in low for k in (" vs ", "versus", "compare", "old ", "before", "বনাম", "আগে")):
        vs_clauses = [c.strip() for c in re.split(r"\bvs\.?\b|\bversus\b|[,;—–]+", body_text, flags=re.IGNORECASE) if len(c.strip()) > 3]
        eff = "before_after_slider" if idx % 2 == 1 else ("myth_vs_fact" if any(w in low for w in ("wrong", "myth", "ভুল")) else "split_versus")
        return _finalize(
            eff,
            {
                "title": colon_title,
                "number": "VS",
                "items": vs_clauses[:2] if len(vs_clauses) >= 2 else [body_text],
                "textLines": [body_text],
            },
        )

    if any(k in low for k in ("first", "second", "third", "step", "timeline", "প্রথম", "দ্বিতীয়", "ধাপ")):
        eff = ("timeline_spine", "step_carousel_3d", "checklist_pop")[idx % 3]
        return _finalize(
            eff,
            {
                "title": colon_title,
                "items": clauses,
                "textLines": [body_text],
            },
        )

    if hero_num or any(k in low for k in ("growth", "score", "rate", "%", "billion", "million", "লাখ", "কোটি")):
        eff = ("benchmark_bars", "growth_curve", "radial_gauge", "kpi_trio", "pyramid_funnel", "rank_ladder")[idx % 6]
        return _finalize(
            eff,
            {
                "title": (colon_title or derived_title) if eff == "radial_gauge" else colon_title,
                "number": hero_num,
                "unit": "",
                "textLines": [body_text],
                "items": clauses[:3],
                "chartData": [22, 54, 91],
                "chartLabels": ["Base", "Mid", "Peak"],
            },
        )

    if any(k in low for k in ("how ", "inside", "mechanism", "anatomy", "part", "system", "কীভাবে", "ভেতরে", "গঠন")):
        return _finalize(
            "anatomy_diagram" if idx % 2 == 0 else "concept_equation",
            {
                "title": colon_title or derived_title,
                "items": clauses[:4] if len(clauses) >= 2 else ["Input Signal", "Core Logic", "Safety Check", "Output"],
                "textLines": [body_text],
            },
        )

    if any(k in low for k in ("report", "study", "paper", "news", "headline", "গবেষণা", "রিপোর্ট", "খবর")):
        return _finalize(
            "news_clipping",
            {
                "title": colon_title or derived_title,
                "textLines": [body_text],
                "items": clauses,
            },
        )

    if any(k in low for k in ("website", "portal", "browser", "app", "অ্যাপ", "ওয়েবসাইট")):
        return _finalize(
            "browser_window" if idx % 2 == 0 else "phone_mockup",
            {
                "title": colon_title,
                "subtitle": "",
                "number": "",
                "textLines": [body_text],
                "items": [body_text],
            },
        )

    if any(k in low for k in ("code", "script", "python", "react", "ai ", "terminal", "কোড")):
        return _finalize(
            "code_terminal",
            {
                "title": colon_title,
                "number": "",
                "textLines": clauses[:3],
                "items": clauses[:3],
            },
        )

    cycle = [
        "anatomy_diagram",
        "myth_vs_fact",
        "concept_equation",
        "before_after_slider",
        "benchmark_bars",
        "news_clipping",
        "pros_cons_scale",
        "step_carousel_3d",
        "dialogue_debate",
        "map_global_network",
        "document_contract",
        "rank_ladder",
        "kinetic_typography",
        "quote_spotlight",
        "notification_waterfall",
        "card_fan",
        "matrix_grid",
        "liquid_glass",
        "orbit",
    ]
    eff = cycle[idx % len(cycle)]
    return _finalize(
        eff,
        {
            "title": (colon_title or derived_title) if eff == "audio_spectrum" else colon_title,
            "number": hero_num,
            "textLines": clauses,
            "items": clauses,
        },
    )


def parse_script_to_project(
    raw_text: str,
    title: str = "Dynamic Multi-Style Motion Reel",
    lang_override: str | None = None,
    style: dict[str, Any] | None = None,
    fmt: str = "9:16",
) -> dict[str, Any]:
    """Split English/Bangla scripts into naturally paced varied stages, transitions, and effects."""
    text = (raw_text or "").strip() or (
        "Most shorts feel stiff and robotic after two seconds. "
        "Notice why: flat timing and the same centered box over and over. "
        "Watch how switching visual stages transforms viewer focus instantly! "
        "From bright daylight minimal dashboards to live code terminals and split comparisons. "
        "First, add natural vocal pacing with breath pauses. "
        "Second, keep camera motion sweeping continuously at 60 frames per second. "
        "Want all thirty-four motion variations ready in one free workspace? "
        "Follow DokkhoLab Studio for full templates!"
    )
    lang = lang_override if lang_override in ("english", "bangla") else detect_language(text)
    voice = "bn-BD-PradeepNeural" if lang == "bangla" else "en-US-AndrewMultilingualNeural"

    # Preserve distinct script blocks/sentences cleanly—never merge separate sentences across cards!
    raw_lines = [ln.strip() for ln in re.split(r"\n\s*\n+", text) if ln.strip()]
    if len(raw_lines) >= 2:
        groups = [split_sentences(blk) or [blk] for blk in raw_lines]
    else:
        sentences = split_sentences(text) or [text]
        groups = [[s] for s in sentences]

    # Vary transitions & camera choreography organically across scenes!
    trans_cycle = ["cross_zoom", "slide_up", "slide_left", "iris_wipe", "flip_3d", "smooth_dissolve", "flash_cut"]
    cam_cycle = ["punch_beat", "push_in", "handheld_drift", "orbit_tilt", "pull_out", "push_in"]

    scenes: list[dict[str, Any]] = []
    cursor = 0.0
    total = len(groups)
    for idx, grp in enumerate(groups):
        joined = " ".join(grp)
        est_words = max(4, len(joined.split()))
        dur = round(max(2.3, min(9.0, est_words / 2.4)), 2)
        eff, data = infer_scene_effect(joined, idx, total)

        energy = "hook" if idx == 0 else ("lesson" if eff in ("headline_stack", "quote_spotlight") else ("cta" if idx == total - 1 else "normal"))
        micro = f"SCENE {idx + 1:02d}"

        scenes.append(
            {
                "id": f"scene_{idx + 1}",
                "start": round(cursor, 2),
                "end": round(cursor + dur, 2),
                "effect": eff,
                "stageStyle": "",  # Empty = inherit project stageStyle, or override per scene!
                "transition": trans_cycle[idx % len(trans_cycle)],
                "cameraRig": cam_cycle[idx % len(cam_cycle)],
                "voiceEnergy": energy,
                "microLabel": micro,
                "counterLabel": f"{idx + 1:02d} / {total:02d}",
                "text": joined,
                "sentences": grp,
                "data": data,
            }
        )
        cursor += dur

    base_style = copy.deepcopy(style or DEFAULT_STYLE)
    slug = "dynamic-bangla" if lang == "bangla" else "dynamic-english"
    return {
        "id": f"proj_{slug}",
        "mode": "script",
        "title": title,
        "brandTag": "DOKKHOLAB STUDIO",
        "language": lang,
        "output_name": f"{slug}.mp4",
        "format": fmt if fmt in (*FORMAT_PRESETS, "custom") else "9:16",
        "fps": 60,
        "duration": round(cursor, 2),
        "voice": voice,
        "voice_speed": 1.0,
        "consistent_voice": True,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": base_style.get("stage_id", "dokkholab_grid"),
        "style": base_style,
        "script": text,
        "scenes": scenes,
        "overlays": [],
        "talkingHead": None,
    }


def build_ai_news_project(lang_key: str = "english") -> dict[str, Any]:
    """60s AI News Template with varied visual stages, dynamic transitions, and natural per-beat voice flow."""
    if lang_key == "bangla":
        specs = [
            (0.0, 3.2, "snap_zoom", "dokkholab_grid", "cross_zoom", "punch_beat", "hook", "HOOK · 0-3S", "৯০% শর্ট ভিডিও প্রথম ৩ সেকেন্ডেই দর্শক হারায়!", {
                "title": "WHY VIDEOS FAIL", "number": "90%", "unit": "DROP IN 3 SEC", "textLines": ["৯০% শর্ট ভিডিও প্রথম ৩ সেকেন্ডেই দর্শক হারায়!"],
            }),
            (3.2, 11.2, "growth_curve", "split_dual_stage", "slide_up", "push_in", "normal", "FACT 01 / 03", "প্রথম কথা হলো, একঘেয়ে স্লাইডের বদলে মোশন গ্রাফিক্স ব্যবহার করলে ওয়াচ টাইম ৩৪০% পর্যন্ত বাড়ে।", {
                "title": "RETENTION SURGE", "number": "+340%", "unit": "WATCH TIME LIFT", "items": ["Q1 Base", "Q2 Sync", "Q3 60fps", "Peak"],
            }),
            (11.2, 20.0, "timeline_spine", "clean_minimal_light", "slide_left", "handheld_drift", "normal", "FACT 02 / 03", "দ্বিতীয়ত, পরিষ্কার ডিজাইন, স্মুথ অ্যানিমেশন আর ন্যাচারাল ভয়েস থাকলে দর্শকরা ভিডিওর শেষ পর্যন্ত থাকেন।", {
                "title": "MULTI-STAGE FLOW", "items": ["Varied light & dark stages", "Dynamic cross-zoom camera", "Exact word-synced captions", "Natural Bangladeshi voice flow"],
            }),
            (20.0, 29.0, "code_terminal", "terminal_matrix", "iris_wipe", "push_in", "normal", "FACT 03 / 03", "তৃতীয়ত, কোনো পেইড এপিআই ছাড়াই একদম ফ্রিতে প্রফেশনাল মানের এক্সপ্লেইনার ভিডিও বানানো যায়।", {
                "title": "ZERO-COST ENGINE", "number": "$0", "textLines": ["$ dokkho render --stages 8 --effects 44", "✓ Pure Bangladeshi voice synced", "✓ Verified 1080x1920 @ 60fps"], "items": ["Remotion", "Whisper", "FFmpeg"],
            }),
            (29.0, 36.5, "kinetic_typography", "full_bleed_cinematic", "flip_3d", "orbit_tilt", "lesson", "CORE LESSON", "মূল কথা হলো, প্রতিটি ভিডিওর বিষয় অনুযায়ী আলাদা ভিজ্যুয়াল আর সঠিক পেসিং রাখুন।", {
                "title": "DYNAMIC MOTION", "textLines": ["DYNAMIC", "NATURAL", "ZERO", "LIMITS"], "items": ["Break static boxes"],
            }),
            (36.5, 43.5, "chat_takeover", "dokkholab_grid", "slide_up", "handheld_drift", "question", "QUESTION", "আপনার কাছে কোন স্টাইলটা সবচেয়ে ভালো লাগলো—ডার্ক গ্রিড নাকি ডে-লাইট মিনিমাল? কমেন্টে জানাবেন!", {
                "title": "COMMUNITY POLL", "items": ["Which style fits your channel best?", "Testing Daylight vs Dark Grid", "Share in comments below"],
            }),
            (43.5, 50.0, "phone_mockup", "dokkholab_grid", "cross_zoom", "push_in", "cta", "CTA · FOLLOW", "এ ধরনের আরও ভিডিও আর ফ্রি টেমপ্লেট পেতে এখনই আমাদের চ্যানেলটা ফলো করে রাখুন!", {
                "title": "AI PULSE বাংলা", "subtitle": "DOKKHOLAB CODE STUDIO", "number": "FOLLOW", "items": ["Bangladeshi Bangla · Zero Credits"],
            }),
        ]
        voice = "bn-BD-PradeepNeural"
        title = "AI News Multi-Stage (Bangla 9:16)"
        out_name = "ai-news-bangla.mp4"
    else:
        specs = [
            (0.0, 3.2, "countdown_burst", "full_bleed_cinematic", "cross_zoom", "punch_beat", "hook", "HOOK · 0-3S", "Ninety percent of shorts lose viewers inside three seconds!", {
                "title": "STOP STATIC SLIDES", "number": "90%", "unit": "DROP IN 3 SEC", "items": ["3", "2", "1", "90%"],
            }),
            (3.2, 11.5, "split_versus", "editorial_magazine", "slide_left", "handheld_drift", "normal", "FACT 01 / 03", "Fact one: static box videos look robotic, whereas multi-stage motion graphics boost completion by 340 percent.", {
                "title": "STATIC VS DYNAMIC", "number": "+340%", "items": ["Old: One rigid dark box", "New: 8 flowing studio stages"],
            }),
            (11.5, 20.5, "kpi_trio", "clean_minimal_light", "slide_up", "push_in", "normal", "FACT 02 / 03", "Fact two: high-retention reels switch seamlessly between clean daylight data bento grids, live terminals, and kinetic type.", {
                "title": "BENTO ANALYTICS", "number": "34+", "items": ["+340% Retention", "60 FPS Motion", "$0 API Fees"],
            }),
            (20.5, 29.5, "code_terminal", "terminal_matrix", "iris_wipe", "push_in", "normal", "FACT 03 / 03", "Fact three: React components, expressive voice pacing, local Whisper, and FFmpeg ducking cost literally zero dollars.", {
                "title": "ZERO-COST STACK", "number": "$0", "textLines": ["$ dokkho build --stages 8 --effects 34", "✓ Multi-pass voice breathing & tone", "✓ Sidechain ducked audio mastered"], "items": ["React 19", "Remotion", "FFmpeg"],
            }),
            (29.5, 37.0, "kinetic_typography", "swiss_kinetic", "flip_3d", "orbit_tilt", "lesson", "THE LESSON", "Keep scenes breathing with natural pauses, shifting camera rigs, and crisp visual contrast!", {
                "title": "NATURAL FLOW", "textLines": ["DYNAMIC", "STAGES", "REAL", "RHYTHM"],
            }),
            (37.0, 44.0, "chat_takeover", "dokkholab_grid", "slide_up", "handheld_drift", "question", "QUESTION", "Question: will you use daylight SaaS, cyber grid, or editorial magazine for your next reel?", {
                "title": "WHICH STAGE NEXT?", "items": ["Daylight Minimal vs Obsidian Glow vs Terminal?", "Vote in the comments!", "Queued next breakdown"],
            }),
            (44.0, 50.5, "phone_mockup", "dokkholab_grid", "cross_zoom", "push_in", "cta", "CTA · FOLLOW", "Follow AI Pulse Daily to download all 34 code-motion effects free!", {
                "title": "AI PULSE DAILY", "subtitle": "DOKKHOLAB STUDIO", "number": "FOLLOW", "items": ["34 Effects · 8 Stages · Zero Credits"],
            }),
        ]
        voice = "en-US-AndrewMultilingualNeural"
        title = "AI News Multi-Stage (English 9:16)"
        out_name = "ai-news-english.mp4"

    scenes = []
    total = len(specs)
    for idx, (s0, s1, eff, stg, tr, cam, energy, micro, txt, data) in enumerate(specs, start=1):
        scenes.append(
            {
                "id": f"scene_{idx}",
                "start": s0,
                "end": s1,
                "effect": eff,
                "stageStyle": stg,
                "transition": tr,
                "cameraRig": cam,
                "voiceEnergy": energy,
                "microLabel": micro,
                "counterLabel": f"{idx:02d} / {total:02d}",
                "text": txt,
                "sentences": split_sentences(txt),
                "data": data,
            }
        )

    return {
        "id": f"template_ai_news_{lang_key}",
        "mode": "script",
        "title": title,
        "brandTag": "AI PULSE DAILY",
        "language": lang_key,
        "output_name": out_name,
        "format": "9:16",
        "fps": 60,
        "duration": scenes[-1]["end"],
        "voice": voice,
        "voice_speed": 1.0,
        "consistent_voice": True,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": "dokkholab_grid",
        "style": copy.deepcopy(DEFAULT_STYLE),
        "script": " ".join(s[8] for s in specs),
        "scenes": scenes,
        "overlays": [],
        "talkingHead": None,
    }


def build_19_effects_showcase_project() -> dict[str, Any]:
    """Showcase traversing all 34 code-motion effects across varied visual stages & transitions."""
    stages = [s["id"] for s in STAGES_CATALOG]
    trans = [t["id"] for t in TRANSITIONS_CATALOG if t["id"] != "auto"]
    cams = [c["id"] for c in CAMERA_RIGS_CATALOG if c["id"] != "auto"]

    sample_entries = [
        ("orbit", "One: Orbit tracks telemetry badges around a floating core.", "ORBIT SYSTEM", "360°", ["Nodes: 4", "60 FPS"]),
        ("chat_takeover", "Two: Chat Takeover turns messages into skeleton shimmer.", "CHAT PROMPT", "LIVE", ["How do animations lock attention?", "Analyzing voice wave...", "Synced"]),
        ("frame_escape", "Three: Frame Escape breaks boundaries with 3D lift.", "FRAME ESCAPE", "3.4x", ["Unbound card lift"]),
        ("snap_zoom", "Four: Snap Zoom punches giant numbers right into focus.", "SNAP ZOOM", "98.4%", ["Overshoot spring"]),
        ("checklist_pop", "Five: Checklist Pop ticks verified rows one by one.", "VERIFIED STEPS", "4/4", ["Parse", "Voice Sync", "Multi-Stage", "Export MP4"]),
        ("headline_stack", "Six: Headline Stack slams bold display typography.", "HEADLINE STACK", "BOLD", ["CODE", "MOTION", "STUDIO"]),
        ("zoom_transition", "Seven: Zoom Transition bridges scenes smoothly.", "PORTAL ZOOM", "NEXT", ["No jarring hard cuts"]),
        ("growth_curve", "Eight: Growth Curve draws splines while numbers count up.", "GROWTH CURVE", "+420%", ["Q1", "Q2", "Q3", "Peak"]),
        ("studio_reveal", "Nine: Studio Reveal morphs code lines into polished UI.", "STUDIO REVEAL", "UI 2.0", ["const reel = build(script);", "return <DokkhoStage />;", "Deployed cleanly"]),
        ("broll_overlay", "Ten: B-Roll Overlay floats layered context tiles.", "LAYERED B-ROLL", "DEPTH", ["Foreground Card", "Secondary Stat"]),
        ("paper_cutout", "Eleven: Paper Cutout stacks tactile matte geometry.", "PAPER CUTOUT", "3D", ["Precision depth shadow"]),
        ("dolly_zoom", "Twelve: Dolly Zoom shifts perspective behind locked focus.", "DOLLY ZOOM", "1.00x", ["Optical subject lock"]),
        ("magazine_cover", "Thirteen: Magazine Cover styles stats like a flagship issue.", "TECH ISSUE NO. 13", "2027", ["CODE VIDEO ARCHITECTURE"]),
        ("liquid_glass", "Fourteen: Liquid Glass sweeps specular light over blur.", "LIQUID GLASS", "GLASS", ["Blur refraction sheen"]),
        ("zoom_through", "Fifteen: Zoom Through dives inside a luminous viewfinder.", "ZOOM THROUGH", "ENTER", ["Nested reveal"]),
        ("background_swap", "Sixteen: Background Swap morphs stage behind locked UI.", "BACKDROP SWAP", "CLEAN", ["Grid -> Glow"]),
        ("frame_break", "Seventeen: Frame Break shatters frame edge limits.", "FRAME BREAK", "10X", ["Kinetic strip impact"]),
        ("highlight_zoom", "Eighteen: Highlight Zoom spotlights key stats while dimming noise.", "HIGHLIGHT ZOOM", "FOCUS", ["Old workflow: static slides", "Fix: natural synced voice + stages", "Native 60fps MP4"]),
        ("phone_mockup", "Nineteen: Phone Mockup frames interactive mobile screens.", "DOKKHOLAB OS", "OPEN", ["34 Variations Included"]),
        ("kinetic_typography", "Twenty: Kinetic Typography floods screen borderlessly.", "KINETIC FLOOD", "FLOW", ["MOTION", "WITH", "NATURAL", "SPEED"]),
        ("split_versus", "Twenty-one: Split Versus compares old vs new side by side.", "OLD VS NEW", "VS", ["Single fixed box", "8 Stages + 34 Animations"]),
        ("code_terminal", "Twenty-two: Code Terminal types real commands cleanly.", "BUILD TERMINAL", "0ms", ["$ dokkho sync --voice natural", "✓ 34 components bundled", "✓ 0 dropped frames"]),
        ("kpi_trio", "Twenty-three: Bento KPI Trio displays analytics tiles.", "BENTO STATS", "+340%", ["+340% Retention", "8 Stages", "34 Effects"]),
        ("radial_gauge", "Twenty-four: Radial Gauge sweeps up to verified scores.", "SCORE GAUGE", "94%", ["Precision Quality Score"]),
        ("timeline_spine", "Twenty-five: Timeline Spine lights milestone steps vertically.", "MILESTONE SPINE", "4 STEPS", ["01 Hook", "02 Voice Flow", "03 Multi-Stage", "04 Verify"]),
        ("notification_waterfall", "Twenty-six: Notification Waterfall cascades crisp alert banners.", "ALERT CASCADE", "3 NEW", ["Whisper sync complete", "Voice ducking active", "Render verified"]),
        ("browser_window", "Twenty-seven: Browser Portal animates desktop pointer clicks.", "WEB DASHBOARD", "CLICK", ["Interactive Portal Demo"]),
        ("glitch_reveal", "Twenty-eight: Chromatic Glitch snaps urgent hooks cleanly.", "GLITCH ALERT", "FAST", ["Dynamic chromatic edge"]),
        ("card_fan", "Twenty-nine: 3D Fanned Cards deal smoothly into focus.", "CARD DECK", "3 DECK", ["Hook Deck", "Fact Stack", "CTA Deck"]),
        ("audio_spectrum", "Thirty: Audio Spectrum reacts to live voice waves.", "VOICE REACTIVE", "LIVE", ["60Hz Waveform Synced"]),
        ("pyramid_funnel", "Thirty-one: Conversion Funnel filters down to key insight.", "CONVERSION FLOW", "TOP 3%", ["Views -> Watch -> Follow -> Share"]),
        ("quote_spotlight", "Thirty-two: Quote Spotlight frames editorial citations cleanly.", "FOUNDER QUOTE", "WORD", ["Natural voice + varied stages beat robotic templates every time."]),
        ("matrix_grid", "Thirty-three: Control Matrix lights all system nodes sequentially.", "SYSTEM MATRIX", "ONLINE", ["Voice", "Stages", "Captions", "FFmpeg"]),
        ("countdown_burst", "Thirty-four: Rapid Beat Burst opens hooks with energy.", "BEAT BURST", "3·2·1", ["03", "02", "01", "GO!"]),
    ]

    scenes = []
    cursor = 0.0
    total = len(sample_entries)
    for idx, (eff, txt, title, num, items) in enumerate(sample_entries, start=1):
        dur = 2.0
        scenes.append(
            {
                "id": f"scene_{idx}",
                "start": round(cursor, 2),
                "end": round(cursor + dur, 2),
                "effect": eff,
                "stageStyle": stages[(idx - 1) % len(stages)],
                "transition": trans[(idx - 1) % len(trans)],
                "cameraRig": cams[(idx - 1) % len(cams)],
                "voiceEnergy": "hook" if idx == 1 else ("lesson" if eff == "quote_spotlight" else "normal"),
                "microLabel": f"VARIATION {idx:02d}",
                "counterLabel": f"{idx:02d} / {total:02d}",
                "text": txt,
                "sentences": [txt],
                "data": {
                    "title": title,
                    "subtitle": f"STAGE: {stages[(idx - 1) % len(stages)].upper()}",
                    "number": num,
                    "unit": "60 FPS VARIATION",
                    "textLines": items,
                    "items": items,
                },
            }
        )
        cursor += dur

    return {
        "id": "demo_34_variations",
        "mode": "script",
        "title": "34 Variations & 8 Stages Demo",
        "brandTag": "DOKKHOLAB 34",
        "language": "english",
        "output_name": "demo-34-variations.mp4",
        "format": "9:16",
        "fps": 60,
        "duration": round(cursor, 2),
        "voice": "en-US-AndrewMultilingualNeural",
        "voice_speed": 1.08,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": "dokkholab_grid",
        "style": copy.deepcopy(DEFAULT_STYLE),
        "script": " ".join(x[1] for x in sample_entries),
        "scenes": scenes,
        "overlays": [],
        "talkingHead": None,
    }


def build_variant_template(kind: str) -> dict[str, Any]:
    """Build genuinely distinct non-dark-box video formats & aspect templates."""
    if kind == "saas_light_16x9":
        p = parse_script_to_project(
            "Stop building dull slide decks for product demos. "
            "With clean daylight motion graphics, your metrics come alive instantly. "
            "First, showcase live Bento analytics cleanly. "
            "Second, walkthrough your app inside a real interactive browser window. "
            "Third, track multi-step onboarding progress effortlessly. "
            "Start rendering native widescreen tutorials at zero API cost!",
            title="Daylight SaaS Explainer (16:9 Widescreen)",
            lang_override="english",
            style=copy.deepcopy(BUILTIN_PRESETS[1]),
            fmt="16:9",
        )
        p["id"] = "template_saas_light_16x9"
        p["output_name"] = "saas-daylight-widescreen.mp4"
        p["voice"] = "en-US-AriaNeural"
        return p

    if kind == "editorial_mag_4x5":
        p = parse_script_to_project(
            "Why do editorial tech stories hold double the watch time? "
            "Contrast, breathing space, and natural human phrasing change everything. "
            "Compare static black cards versus warm print magazine typography. "
            "Highlight exact quotes while dimming distractions. "
            "Save this editorial preset for Instagram 4:5 feeds!",
            title="Editorial Magazine Deep-Dive (4:5 Feed)",
            lang_override="english",
            style=copy.deepcopy(BUILTIN_PRESETS[2]),
            fmt="4:5",
        )
        p["id"] = "template_editorial_4x5"
        p["output_name"] = "editorial-magazine-4x5.mp4"
        p["voice"] = "en-US-JennyNeural"
        return p

    if kind == "dev_terminal_16x9":
        p = parse_script_to_project(
            "Automated code motion renders clean tutorials without touching After Effects. "
            "Run one pipeline command to synthesize natural speech and terminal typing. "
            "Spot bottlenecks instantly across your matrix grid and radial score meter. "
            "Clone the repository and render your first developer walkthrough today!",
            title="Dev Terminal Walkthrough (16:9 Emerald)",
            lang_override="english",
            style=copy.deepcopy(BUILTIN_PRESETS[3]),
            fmt="16:9",
        )
        p["id"] = "template_dev_terminal_16x9"
        p["output_name"] = "dev-terminal-16x9.mp4"
        p["voice"] = "en-US-BrianMultilingualNeural"
        return p

    return build_19_effects_showcase_project()


_EN_TO_BN_TERMS: list[tuple[str, str]] = [
    ("ninety percent", "৯০ পার্সেন্ট"),
    ("ninety", "৯০"),
    ("three seconds", "৩ সেকেন্ড"),
    ("3 seconds", "৩ সেকেন্ড"),
    ("340 percent", "৩৪০ পার্সেন্ট"),
    ("+340%", "৩৪০%"),
    ("follow", "ফলো করে রাখুন"),
    ("zero dollars", "এক টাকাও লাগবে না"),
    ("zero api", "কোনো পেইড এপিআই ছাড়াই"),
    ("no paid apis", "কোনো পেইড এপিআই ছাড়াই"),
    ("shorts", "শর্ট ভিডিও"),
    ("viewers", "দর্শকরা"),
    ("lose", "হারায়"),
    ("hook", "শুরুতেই"),
    ("stop scrolling", "স্ক্রল থামান"),
    ("static slides", "একঘেয়ে স্লাইড"),
    ("static", "একঘেয়ে"),
    ("motion graphics", "মোশন গ্রাফিক্স"),
    ("retention", "ওয়াচ টাইম"),
    ("completion", "ভিডিওর শেষ পর্যন্ত দেখা"),
    ("watch time", "ওয়াচ টাইম"),
    ("daylight", "ডে-লাইট"),
    ("magazine", "ম্যাগাজিন"),
    ("terminal", "টার্মিনাল"),
    ("voice flow", "ন্যাচারাল ভয়েস ফ্লো"),
    ("natural", "স্বাভাবিক"),
    ("pause", "বিরতি"),
    ("stages", "ভিজ্যুয়াল স্টেজ"),
    ("effects", "ইফেক্ট"),
    ("blocked account", "ব্লকড অ্যাকাউন্ট"),
    ("university", "বিশ্ববিদ্যালয়"),
    ("scholarship", "স্কলারশিপ"),
    ("germany", "জার্মানি"),
    ("visa", "ভিসা"),
    ("ielts", "আইইএলটিএস"),
    ("deadline", "ডেডলাইন"),
    ("budget", "বাজেট"),
    ("step", "ধাপ"),
    ("question", "প্রশ্ন"),
    ("comment", "কমেন্টে জানাবেন"),
    ("lesson", "মূল কথা"),
    ("fact one", "প্রথম কথা"),
    ("fact two", "দ্বিতীয়ত"),
    ("fact three", "তৃতীয়ত"),
    ("first", "প্রথমত"),
    ("second", "দ্বিতীয়ত"),
    ("third", "তৃতীয়ত"),
    ("finally", "সবশেষে"),
]

_BN_DIGITS = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")


def _fit_words_to_budget(text: str, target_words: int) -> str:
    words = [w for w in str(text or "").strip().split() if w]
    if len(words) <= max(3, int(target_words * 1.18)):
        return " ".join(words)
    # Trim gently at nearest clause boundary before word limit
    sliced = words[:target_words]
    joined = " ".join(sliced).rstrip(",;:-")
    if not joined.endswith((".", "!", "?", "।")):
        joined += "."
    return joined


def _synthesize_bangla_beat(scene: dict[str, Any], target_words: int) -> str:
    raw = str(scene.get("text") or "").strip()
    if detect_language(raw) == "bangla":
        return _fit_words_to_budget(raw, target_words)

    data = scene.get("data") or {}
    energy = str(scene.get("voiceEnergy") or "normal")
    low = raw.lower()

    # Exact template/semantic idiomatic Bangladeshi Bangla matches first
    if "ninety percent" in low or ("90%" in raw and "3" in raw):
        candidate = "৯০% শর্ট ভিডিও প্রথম ৩ সেকেন্ডেই দর্শক হারায়!"
    elif "340" in raw or "retention" in low:
        candidate = "প্রথম কথা হলো, একঘেয়ে স্লাইডের বদলে মোশন গ্রাফিক্স ব্যবহার করলে ওয়াচ টাইম ৩৪০% পর্যন্ত বাড়ে।"
    elif "daylight" in low or "bento" in low or "fact two" in low:
        candidate = "দ্বিতীয়ত, পরিষ্কার ডিজাইন, স্মুথ অ্যানিমেশন আর ন্যাচারাল ভয়েস থাকলে দর্শকরা শেষ পর্যন্ত থাকেন।"
    elif "zero dollars" in low or "ffmpeg" in low or "fact three" in low:
        candidate = "তৃতীয়ত, কোনো পেইড এপিআই ছাড়াই একদম ফ্রিতে প্রফেশনাল মানের ভিডিও বানানো যায়।"
    elif "lesson" in low or "breathing" in low or energy == "lesson":
        candidate = "মূল কথা হলো, প্রতিটি ভিডিওর বিষয় অনুযায়ী আলাদা ভিজ্যুয়াল আর সঠিক পেসিং রাখুন।"
    elif energy == "question" or raw.strip().endswith("?"):
        candidate = "আপনার কাছে কোন স্টাইলটা সবচেয়ে ভালো লাগলো—ডার্ক গ্রিড নাকি ডে-লাইট মিনিমাল? কমেন্টে অবশ্যই জানাবেন!"
    elif energy == "cta" or "follow" in low:
        candidate = "এ ধরনের আরও ভিডিও আর ফ্রি টেমপ্লেট পেতে এখনই আমাদের চ্যানেলটা ফলো করে রাখুন!"
    else:
        num = str(data.get("number") or "").translate(_BN_DIGITS).strip()
        title = str(data.get("title") or "").strip()
        translated = raw
        for en_pat, bn_sub in _EN_TO_BN_TERMS:
            translated = re.sub(re.escape(en_pat), bn_sub, translated, flags=re.IGNORECASE)
        translated = translated.translate(_BN_DIGITS)
        if detect_language(translated) == "bangla" and len([c for c in translated if "\u0980" <= c <= "\u09FF"]) >= 8:
            candidate = translated
        elif num and title:
            candidate = f"{num} — {title}: সহজ ও স্পষ্টভাবে মূল বিষয়টি দেখে নিন।"
        elif title:
            candidate = f"এই ধাপে দেখুন {title} — পরিষ্কার তথ্য ও দ্রুত ফ্লো একসাথে।"
        else:
            candidate = f"সংক্ষেপে মূল কথা: {translated}"
    return _fit_words_to_budget(candidate, target_words)


def _synthesize_english_beat(scene: dict[str, Any], target_words: int) -> str:
    raw = str(scene.get("text") or "").strip()
    if detect_language(raw) == "english":
        return _fit_words_to_budget(raw, target_words)

    data = scene.get("data") or {}
    energy = str(scene.get("voiceEnergy") or "normal")
    num = str(data.get("number") or "").strip()
    title = str(data.get("title") or "").strip()
    items = [str(x).strip() for x in (data.get("items") or []) if str(x).strip()]

    if "৯০%" in raw or "3" in title or "৯০" in raw:
        candidate = "Ninety percent of short videos lose viewers within three seconds!"
    elif "৩৪০" in raw or "RETENTION" in title.upper():
        candidate = "Fact one: multi-stage motion graphics boost viewer retention by 340 percent."
    elif "ডে-লাইট" in raw or "টার্মিনাল" in raw or "STAGE" in title.upper():
        candidate = "Fact two: alternating light stages, camera movement, and natural pacing hold attention."
    elif "পেইড এপিআই" in raw or "React" in raw or "ZERO-COST" in title.upper():
        candidate = "Fact three: React, Whisper, and FFmpeg deliver studio polish at zero cost."
    elif energy == "lesson" or "মূল শিক্ষা" in raw:
        candidate = "Key lesson: replace static slides with shifting stages and natural speaking rhythm."
    elif energy == "question" or "কোন ডিজাইন" in raw or "কোন স্টেজ" in raw:
        candidate = "Question: do you prefer Obsidian Glow or clean Daylight Minimal for your channel?"
    elif energy == "cta" or "ফলো" in raw:
        candidate = "Follow AI Pulse now to grab free Bangla and English studio templates!"
    elif num and title:
        extra = f" — {items[0]}" if items else ""
        candidate = f"{num} focus: {title}{extra}."
    elif title:
        candidate = f"Watch how {title.lower()} keeps every second crisp and easy to follow."
    else:
        candidate = raw
    return _fit_words_to_budget(candidate, target_words)


def build_bilingual_voice_scripts(project: dict[str, Any]) -> dict[str, Any]:
    """Generate duration-matched English & Bangla voiceover scripts per scene for manual recording."""
    scenes = project.get("scenes") or []
    speed = max(0.75, min(1.35, float(project.get("voice_speed") or 1.0)))
    energy_cues = {
        "hook": "Punchy hook — hit the first stat clearly",
        "lesson": "Calm emphasis — slow 10% on takeaway",
        "question": "Curious tone — slight upward pitch at end",
        "cta": "Confident & warm — crisp final invite",
        "normal": "Steady conversational pace · 0.35s breath at beat end",
    }

    beat_rows: list[dict[str, Any]] = []
    en_all: list[str] = []
    bn_all: list[str] = []

    for idx, sc in enumerate(scenes, start=1):
        start = float(sc.get("start") or 0.0)
        end = float(sc.get("end") or start + 3.5)
        span = max(1.2, end - start)
        speak_window = max(0.9, span - 0.35)
        en_target = max(3, round(speak_window * 2.35 * speed))
        bn_target = max(3, round(speak_window * 2.05 * speed))

        spoken_en = _synthesize_english_beat(sc, en_target)
        spoken_bn = _synthesize_bangla_beat(sc, bn_target)
        en_wc = len([w for w in spoken_en.split() if w])
        bn_wc = len([w for w in spoken_bn.split() if w])
        energy = str(sc.get("voiceEnergy") or "normal")

        beat_rows.append(
            {
                "id": sc.get("id") or f"scene_{idx}",
                "index": idx,
                "start": round(start, 2),
                "end": round(end, 2),
                "duration": round(span, 2),
                "microLabel": sc.get("microLabel") or f"BEAT {idx:02d}",
                "effect": sc.get("effect") or "headline_stack",
                "stageStyle": sc.get("stageStyle") or project.get("stageStyle") or "dokkholab_grid",
                "voiceEnergy": energy,
                "cue": energy_cues.get(energy, energy_cues["normal"]),
                "en": {
                    "text": spoken_en,
                    "words": en_wc,
                    "targetWords": en_target,
                    "fit": "Perfect Fit" if en_wc <= en_target + 2 else "Speak briskly",
                },
                "bn": {
                    "text": spoken_bn,
                    "words": bn_wc,
                    "targetWords": bn_target,
                    "fit": "Perfect Fit" if bn_wc <= bn_target + 2 else "Speak briskly",
                },
            }
        )
        en_all.append(spoken_en)
        bn_all.append(spoken_bn)

    total_dur = round(float(project.get("duration") or (scenes[-1]["end"] if scenes else 10.0)), 2)
    return {
        "summary": {
            "scene_count": len(beat_rows),
            "total_duration": total_dur,
            "speed": speed,
            "en_total_words": sum(r["en"]["words"] for r in beat_rows),
            "bn_total_words": sum(r["bn"]["words"] for r in beat_rows),
            "recommended_en_wpm": round(140 * speed),
            "recommended_bn_wpm": round(122 * speed),
        },
        "full_script_en": " ".join(en_all),
        "full_script_bn": " ".join(bn_all),
        "scenes": beat_rows,
    }


def _make_was_template(
    style_id: str,
    title: str,
    stage_id: str,
    scenes_spec: list[dict[str, Any]],
    style_override: dict[str, Any],
) -> dict[str, Any]:
    scenes: list[dict[str, Any]] = []
    cursor = 0.0
    total = len(scenes_spec)
    script_parts: list[str] = []
    for idx, spec in enumerate(scenes_spec, start=1):
        dur = float(spec.get("duration") or 5.0)
        s0 = round(cursor, 2)
        s1 = round(cursor + dur, 2)
        cursor = s1
        txt = str(spec["text"]).strip()
        script_parts.append(txt)
        scenes.append(
            {
                "id": f"scene_{idx}",
                "start": s0,
                "end": s1,
                "effect": spec["effect"],
                "stageStyle": spec.get("stageStyle") or stage_id,
                "transition": spec.get("transition") or "auto",
                "cameraRig": spec.get("cameraRig") or "auto",
                "voiceEnergy": spec.get("voiceEnergy") or ("hook" if idx == 1 else "normal"),
                "microLabel": spec.get("microLabel") or f"BEAT {idx:02d}",
                "counterLabel": f"{idx:02d} / {total:02d}",
                "text": txt,
                "sentences": [txt],
                "data": spec["data"],
            }
        )
    merged_style = {**copy.deepcopy(DEFAULT_STYLE), **style_override, "stage_id": stage_id}
    return {
        "schema": "dokkholab_llm_v2",
        "id": style_id,
        "mode": "script",
        "title": title,
        "brandTag": "DOKKHOLAB · WHATASTORY STYLE",
        "language": "english",
        "output_name": f"{style_id}-16x9.mp4",
        "format": "16:9",
        "fps": 60,
        "render_profile": "master_60fps",
        "duration": round(cursor, 2),
        "voice": "en-US-AndrewMultilingualNeural",
        "voice_speed": 1.0,
        "natural_flow": True,
        "voice_mastering": True,
        "music_enabled": True,
        "music_preset": "saas_pop",
        "sfx_enabled": True,
        "auto_sync_scenes": True,
        "stageStyle": stage_id,
        "style": merged_style,
        "script": " ".join(script_parts),
        "scenes": scenes,
        "overlays": [],
        "talkingHead": None,
    }


def build_explanatory_project(
    raw_text: str,
    *,
    title: str = "Explanatory Motion Video",
    duration_minutes: float = 0.0,
    lang_override: str | None = None,
    style: dict[str, Any] | None = None,
    fmt: str = "16:9",
    voice: str = "",
    music_preset: str = "",
    preferred_effects: list[str] | None = None,
    theme_ref: dict[str, Any] | None = None,
    theme_id: str = "",
) -> dict[str, Any]:
    """Build a world-styled explanatory storyboard scaled to Auto or 1, 2, 3, 5, or 10 minutes with 15-30+ distinct slides."""
    from worlds_catalog import (
        build_data_and_popup_for_beat,
        get_world_profile,
        smart_pick_effect_for_text,
    )

    cleaned = (raw_text or "").strip()
    lang = lang_override if lang_override in ("english", "bangla") else detect_language(cleaned or title)
    eff_voice = voice.strip() or ("bn-BD-PradeepNeural" if lang == "bangla" else "en-US-AndrewMultilingualNeural")
    if lang == "bangla" and eff_voice.startswith("en-"):
        eff_voice = "bn-BD-PradeepNeural"
    elif lang == "english" and eff_voice.startswith("bn-"):
        eff_voice = "en-US-AndrewMultilingualNeural"

    resolved_theme_id = str(theme_id or (theme_ref.get("theme_id") if isinstance(theme_ref, dict) else "") or "")
    stage_id = str((style or {}).get("stage_id") or "dokkholab_grid")
    world_profile = get_world_profile(resolved_theme_id, stage_id)
    world_chrome = str(world_profile.get("world_chrome") or "neon_cyber")

    # Merge curated world slides FIRST, then append compatible slides from the full 85-component library
    # so even 1-5+ minute explainers (~16-55 scenes) NEVER repeat the same slide layout!
    world_seq = [e for e in (world_profile.get("slide_sequence") or []) if e in VALID_EFFECT_IDS]
    pref_valid = [e for e in (preferred_effects or []) if e in VALID_EFFECT_IDS]
    brand_locked = {"fb_cartoon_explainer", "fb_before_after_grade", "fb_waveform_promo"}
    extended_pool = [
        e["id"]
        for e in EFFECTS_CATALOG
        if e["id"] not in world_seq and e["id"] not in pref_valid and e["id"] not in brand_locked
    ]
    eff_pool = list(dict.fromkeys(pref_valid + world_seq + extended_pool))
    if not eff_pool:
        eff_pool = list(VALID_EFFECT_IDS)

    merged_style = {**copy.deepcopy(DEFAULT_STYLE), **(style or {}), "world_chrome": world_chrome}
    base_proj = parse_script_to_project(
        cleaned,
        title=title or "Explanatory Video",
        lang_override=lang,
        style=merged_style,
        fmt=fmt,
    )
    scenes = list(base_proj.get("scenes") or [])

    topic_label = (title or cleaned or ("মূল বিষয়" if lang == "bangla" else "Core Topic")).strip()
    if len(topic_label) > 64:
        topic_label = topic_label[:64].rsplit(" ", 1)[0]

    trans_cycle = ["cross_zoom", "slide_up", "slide_left", "iris_wipe", "flip_3d", "whip_pan", "zoom_in", "smooth_dissolve"]
    cam_cycle = ["punch_beat", "push_in", "handheld_drift", "orbit_tilt", "pull_out", "slow_push", "parallax"]
    layout_cycle = ["center", "split_left", "center", "split_right", "top_focus", "floating_duo"]
    anim_cycle = ["spring_pop", "slide_stagger", "card_fan_deal", "zoom_tunnel", "kinetic_snap", "levitate_float"]

    mins = float(duration_minutes or 0.0)
    if mins > 0.0:
        target_sec = max(45.0, min(600.0, mins * 60.0))
        # High-retention explainer pacing: 1m->16 slides, 2m->26 slides, 3m->34 slides, 5m->48 slides (all <=82, ZERO repeats!)
        avg_beat = 8.4 if mins >= 8.0 else (6.25 if mins >= 4.5 else (5.3 if mins >= 2.8 else (4.6 if mins >= 1.8 else 3.85)))
        desired_count = max(15 if mins >= 1.0 else 8, min(82, round(target_sec / avg_beat)))

        if len(scenes) < desired_count:
            seed_items = [(s["text"], copy.deepcopy(s.get("data") or {})) for s in scenes if (s.get("text") or "").strip()]
            beat_dur = round(target_sec / desired_count, 2)
            cursor = 0.0
            expanded: list[dict[str, Any]] = []
            prev_eff = ""
            used_counts: dict[str, int] = {}

            for i in range(desired_count):
                s0 = round(cursor, 2)
                s1 = round(cursor + beat_dur, 2)
                cursor = s1
                has_seed = i < len(seed_items)
                seed_txt, seed_dt = seed_items[i] if has_seed else ("", None)
                min_cnt = min((used_counts.get(e, 0) for e in eff_pool), default=0)
                round_pool = [e for e in eff_pool if used_counts.get(e, 0) == min_cnt and e != prev_eff] or [
                    e for e in eff_pool if e != prev_eff
                ] or eff_pool
                eff = smart_pick_effect_for_text(seed_txt, i, desired_count, round_pool, last_effect=prev_eff)
                prev_eff = eff
                used_counts[eff] = used_counts.get(eff, 0) + 1

                txt, energy, micro, data, popups = build_data_and_popup_for_beat(
                    effect=eff,
                    beat_idx=i,
                    total_beats=desired_count,
                    topic_label=topic_label,
                    lang=lang,
                    seed_text=seed_txt,
                    seed_data=seed_dt,
                    world_chrome=world_chrome,
                )
                expanded.append(
                    {
                        "id": f"scene_{i + 1}",
                        "start": s0,
                        "end": s1,
                        "effect": eff,
                        "stageStyle": stage_id,
                        "worldChrome": world_chrome,
                        "layoutVariant": layout_cycle[i % len(layout_cycle)],
                        "animationPreset": anim_cycle[i % len(anim_cycle)],
                        "transition": trans_cycle[i % len(trans_cycle)],
                        "cameraRig": cam_cycle[i % len(cam_cycle)],
                        "voiceEnergy": energy,
                        "microLabel": micro,
                        "counterLabel": f"{i + 1:02d} / {desired_count:02d}",
                        "text": txt,
                        "sentences": [txt],
                        "data": data,
                        "popups": popups,
                    }
                )
            scenes = expanded
        else:
            cur_total = max(1.0, sum(max(1.0, float(s["end"]) - float(s["start"])) for s in scenes))
            scale_k = target_sec / cur_total
            cursor = 0.0
            prev_eff = ""
            used_counts_long: dict[str, int] = {}
            total_n = len(scenes)
            for idx_s, s in enumerate(scenes):
                span = max(2.0, (float(s["end"]) - float(s["start"])) * scale_k)
                min_cnt = min((used_counts_long.get(e, 0) for e in eff_pool), default=0)
                round_pool = [e for e in eff_pool if used_counts_long.get(e, 0) == min_cnt and e != prev_eff] or [
                    e for e in eff_pool if e != prev_eff
                ] or eff_pool
                eff = smart_pick_effect_for_text(str(s.get("text") or ""), idx_s, total_n, round_pool, last_effect=prev_eff)
                prev_eff = eff
                used_counts_long[eff] = used_counts_long.get(eff, 0) + 1
                txt, energy, micro, data, popups = build_data_and_popup_for_beat(
                    effect=eff,
                    beat_idx=idx_s,
                    total_beats=total_n,
                    topic_label=topic_label,
                    lang=lang,
                    seed_text=str(s.get("text") or ""),
                    seed_data=s.get("data") or {},
                    world_chrome=world_chrome,
                )
                s["start"] = round(cursor, 2)
                s["end"] = round(cursor + span, 2)
                s["effect"] = eff
                s["worldChrome"] = world_chrome
                s["layoutVariant"] = layout_cycle[idx_s % len(layout_cycle)]
                s["animationPreset"] = anim_cycle[idx_s % len(anim_cycle)]
                s["data"] = data
                if not s.get("popups"):
                    s["popups"] = popups
                cursor += span

        base_proj["duration"] = round(scenes[-1]["end"], 2) if scenes else target_sec
        base_proj["auto_sync_scenes"] = False
    else:
        prev_eff = ""
        total_n = len(scenes)
        for idx_s, s in enumerate(scenes):
            eff = smart_pick_effect_for_text(str(s.get("text") or ""), idx_s, total_n, eff_pool, last_effect=prev_eff)
            prev_eff = eff
            _, _, _, data, popups = build_data_and_popup_for_beat(
                effect=eff,
                beat_idx=idx_s,
                total_beats=total_n,
                topic_label=topic_label,
                lang=lang,
                seed_text=str(s.get("text") or ""),
                seed_data=s.get("data") or {},
                world_chrome=world_chrome,
            )
            s["effect"] = eff
            s["worldChrome"] = world_chrome
            s["data"] = data
            if not s.get("popups"):
                s["popups"] = popups

    base_proj["scenes"] = scenes
    base_proj["script"] = " ".join((s.get("text") or "").strip() for s in scenes)
    base_proj["voice"] = eff_voice
    base_proj["worldChrome"] = world_chrome
    base_proj["style"] = merged_style
    if music_preset:
        base_proj["music_preset"] = music_preset
    if theme_ref:
        base_proj["themeRef"] = theme_ref
    return base_proj


def build_whatastory_styles() -> list[dict[str, Any]]:
    """All inspected @whatastory SaaS & AI explainer styles with editable dokkholab_llm_v2 JSON templates."""
    stage_map = {s["id"]: s for s in STAGES_CATALOG}

    def _ov(sid: str) -> dict[str, Any]:
        s = stage_map[sid]
        return {
            "id": sid,
            "label": s["label"],
            "bg_color": s["bg"],
            "card_bg": s["cardBg"],
            "text_color": s["text"],
            "muted_color": s["muted"],
            "accent_color": s["accent"],
            "accent_secondary": s["accent2"],
        }

    specs = [
        {
            "id": "was_infinity_saas",
            "name": "Infinity · Daylight Pastel SaaS & View Switcher",
            "referenceVideo": "Infinity SaaS Explainer (ZK-rNEhJIDs)",
            "badge": "Daylight Pastel",
            "stageStyle": "was_pastel_saas",
            "effect": "was_saas_switcher",
            "desc": "Soft pastel ambient orbs, macOS browser board with Done/Doing priority pills, integration nodes, and cursor view switcher.",
            "template": _make_was_template(
                "was_infinity_saas",
                "Infinity Pastel SaaS Explainer",
                "was_pastel_saas",
                [
                    {
                        "effect": "was_saas_switcher",
                        "microLabel": "01 · WORKSPACE",
                        "text": "Replace scattered spreadsheets with one visual workspace built for speed.",
                        "data": {"title": "Flexible SaaS Views", "items": ["Roadmap Sprint", "AI Content Queue", "Design Review"], "icon": "layers", "imageQuery": "cloud workspace dashboard", "number": "3X"},
                    },
                    {
                        "effect": "was_bento_analytics",
                        "microLabel": "02 · VELOCITY",
                        "text": "Track project throughput live across custom statuses and priority tags.",
                        "data": {"title": "Weekly Velocity", "number": "92%", "chartData": [32, 48, 56, 74, 92], "chartLabels": ["Mon", "Tue", "Wed", "Thu", "Fri"], "items": ["Auto-assign tasks", "Zero manual status sync"], "icon": "trending-up"},
                    },
                    {
                        "effect": "was_kinetic_spline",
                        "microLabel": "03 · LAUNCH",
                        "text": "Customize the headline, icons, and image queries to match your own topic.",
                        "data": {"title": "Launch In Minutes", "number": "STEP 03", "textLines": ["Swap topic & script in JSON", "Add icon + imageQuery & upload"], "icon": "rocket"},
                    },
                ],
                _ov("was_pastel_saas"),
            ),
        },
        {
            "id": "was_flike_ai_flow",
            "name": "Flike · Periwinkle AI Pipeline & Bezier Flow",
            "referenceVideo": "Flike AI Product Video (PTr5T87ViW4)",
            "badge": "AI Pipeline",
            "stageStyle": "was_periwinkle_flow",
            "effect": "was_bezier_flow",
            "desc": "Periwinkle canvas, royal-blue pill tags, 3 floating medallions connected by multi-color animated Bezier ribbon.",
            "template": _make_was_template(
                "was_flike_ai_flow",
                "Flike AI Pipeline Flow",
                "was_periwinkle_flow",
                [
                    {
                        "effect": "was_bezier_flow",
                        "microLabel": "01 · AI WORKFLOW",
                        "text": "Connect raw customer inputs directly into automated AI generation stages.",
                        "data": {"title": "Three-Step AI Engine", "items": ["Collect Signals", "Draft With AI", "Publish Anywhere"], "icon": "cpu"},
                    },
                    {
                        "effect": "was_saas_switcher",
                        "microLabel": "02 · COLLABORATION",
                        "text": "Switch seamlessly between pipeline nodes and live team review boards.",
                        "data": {"title": "Review & Approve", "items": ["Instant Rewrite", "Brand Tone Check", "One-Click Export"], "icon": "check-circle-2", "imageQuery": "artificial intelligence neural network"},
                    },
                ],
                _ov("was_periwinkle_flow"),
            ),
        },
        {
            "id": "was_emerald_core",
            "name": "Showreel · Dark Emerald Liquid AI Core",
            "referenceVideo": "WhatAStory Showreel 0:00 (FrX2UHnybRM)",
            "badge": "Dark AI Core",
            "stageStyle": "was_emerald_liquid",
            "effect": "was_liquid_ai_core",
            "desc": "Obsidian-emerald atmospheric canvas with central AI sphere wrapped in glowing sinusoidal mint waveform threads.",
            "template": _make_was_template(
                "was_emerald_core",
                "Emerald Liquid AI Core",
                "was_emerald_liquid",
                [
                    {
                        "effect": "was_liquid_ai_core",
                        "microLabel": "01 · NEURAL CORE",
                        "text": "Behind every fast AI product sits a real-time reasoning engine.",
                        "data": {"title": "Autonomous Reasoning Core", "number": "99.4%", "unit": "ACC", "items": ["Low Latency", "Real-Time Context", "Encrypted Pipeline"], "icon": "brain"},
                    },
                    {
                        "effect": "was_kinetic_spline",
                        "microLabel": "02 · SPLINE",
                        "text": "Smooth sinusoidal curves guide viewer focus straight to the metric.",
                        "data": {"title": "Scale Without Friction", "number": "0.2s", "textLines": ["Add your script", "Swap icons & image queries"], "icon": "zap"},
                    },
                ],
                _ov("was_emerald_liquid"),
            ),
        },
        {
            "id": "was_editorial_2d",
            "name": "Showreel · Light 2D Editorial Bokeh & Ribbons",
            "referenceVideo": "WhatAStory Showreel 0:05 & 0:28 (FrX2UHnybRM)",
            "badge": "Editorial Bokeh",
            "stageStyle": "was_editorial_bokeh",
            "effect": "was_orbital_ribbons",
            "desc": "Crisp white bokeh stage paired with 3D curved studio ribbons, cobalt curves, and clean visual storytelling.",
            "template": _make_was_template(
                "was_editorial_2d",
                "Light Editorial Bokeh & Ribbons",
                "was_editorial_bokeh",
                [
                    {
                        "effect": "was_orbital_ribbons",
                        "microLabel": "01 · STORYTELLING",
                        "text": "Clean editorial framing makes complex AI concepts effortless to grasp.",
                        "data": {"title": "Visual First Clarity", "number": "2D + 3D", "items": ["Crisp Contrast", "Smooth Arcs", "Brand Safe"], "icon": "sparkles", "imageQuery": "modern software interface design"},
                    },
                    {
                        "effect": "was_kinetic_spline",
                        "microLabel": "02 · HEADLINE",
                        "text": "Guide attention cleanly from hook to takeaway on curved motion tracks.",
                        "data": {"title": "Every Frame Works", "textLines": ["Replace with any custom story", "Include imageQuery for live visuals"], "icon": "compass"},
                    },
                ],
                _ov("was_editorial_bokeh"),
            ),
        },
        {
            "id": "was_kinetic_dark_spline",
            "name": "Showreel · Dark Kinetic Bezier Spline Type",
            "referenceVideo": "WhatAStory Showreel 0:17 (FrX2UHnybRM)",
            "badge": "Kinetic Spline",
            "stageStyle": "was_kinetic_spline",
            "effect": "was_kinetic_spline",
            "desc": "High-contrast dark stage with glowing mint spline curves driving monumental kinetic display headlines.",
            "template": _make_was_template(
                "was_kinetic_dark_spline",
                "Dark Kinetic Spline Typography",
                "was_kinetic_spline",
                [
                    {
                        "effect": "was_kinetic_spline",
                        "microLabel": "01 · KINETIC",
                        "text": "Bold kinetic typography snaps directly onto glowing Bézier motion rails.",
                        "data": {"title": "Motion That Converts", "number": "60 FPS", "textLines": ["Ultra-crisp geometry", "Zero clutter captions"], "icon": "flame"},
                    },
                    {
                        "effect": "was_liquid_ai_core",
                        "microLabel": "02 · ENGINE",
                        "text": "Switch into glowing AI core visuals whenever explaining system logic.",
                        "data": {"title": "Built For SaaS & AI", "items": ["JSON Editable", "Bangla + English"], "icon": "cpu"},
                    },
                ],
                _ov("was_kinetic_spline"),
            ),
        },
        {
            "id": "was_radar_crm_3d",
            "name": "Showreel · Midnight Radar & 3D Dark CRM Card",
            "referenceVideo": "WhatAStory Showreel 0:39 & 0:51 (FrX2UHnybRM)",
            "badge": "3D Radar CRM",
            "stageStyle": "was_midnight_radar",
            "effect": "was_radar_crm",
            "desc": "Midnight radar rings that zoom into a 3D perspective dark CRM dashboard featuring 3 live KPI donut meters.",
            "template": _make_was_template(
                "was_radar_crm_3d",
                "Midnight Radar & 3D Dark CRM",
                "was_midnight_radar",
                [
                    {
                        "effect": "was_radar_crm",
                        "microLabel": "01 · PIPELINE RADAR",
                        "text": "Pinpoint high-intent accounts instantly inside an interactive CRM command deck.",
                        "data": {"title": "Revenue Signal Radar", "chartData": [86, 72, 94], "chartLabels": ["Qualified", "Activated", "Retained"], "items": ["Zero manual logging", "Automated alerts"], "icon": "target"},
                    },
                    {
                        "effect": "was_bento_analytics",
                        "microLabel": "02 · PERFORMANCE",
                        "text": "Follow with crisp curve analytics powered directly by your JSON data points.",
                        "data": {"title": "Growth Curve Trend", "number": "89%", "chartData": [25, 44, 62, 75, 89], "chartLabels": ["Q1", "Q2", "Q3", "Q4", "Now"], "icon": "bar-chart-3"},
                    },
                ],
                _ov("was_midnight_radar"),
            ),
        },
        {
            "id": "was_viable_lavender",
            "name": "Viable · Pastel Lavender-Blush Orbital Convergence",
            "referenceVideo": "Viable AI Video (2AWzLDFJXjo)",
            "badge": "Pastel Orbit",
            "stageStyle": "was_lavender_orbit",
            "effect": "was_pastel_orbit",
            "desc": "Lavender-blush ambient halos with floating colorful icon discs revolving toward a converging center ring.",
            "template": _make_was_template(
                "was_viable_lavender",
                "Viable Pastel Orbital Convergence",
                "was_lavender_orbit",
                [
                    {
                        "effect": "was_pastel_orbit",
                        "microLabel": "01 · SIGNALS",
                        "text": "Pull scattered reviews, support tickets, and voice feedback into one clear signal.",
                        "data": {"title": "Converge Every Signal", "number": "4 IN 1", "items": ["Support", "Reviews", "Surveys", "Voice"], "icon": "filter"},
                    },
                    {
                        "effect": "was_bezier_flow",
                        "microLabel": "02 · CLARITY",
                        "text": "Turn raw noise into structured team action steps in seconds.",
                        "data": {"title": "Actionable Summary", "items": ["Topic Clustering", "Urgency Score", "Daily Digest"], "icon": "sparkles"},
                    },
                ],
                _ov("was_lavender_orbit"),
            ),
        },
        {
            "id": "was_fintech_lime_orbit",
            "name": "Best Explainers · Dark Teal & Lime Fintech Orbit",
            "referenceVideo": "Best 2025 Fintech Explainers",
            "badge": "Fintech Lime",
            "stageStyle": "was_fintech_lime",
            "effect": "was_fintech_orbit",
            "desc": "Deep forest-teal stage anchored by a luminous neon-lime orb, subtle currency rings, and bold uppercase typography.",
            "template": _make_was_template(
                "was_fintech_lime_orbit",
                "Dark Teal & Lime Fintech Orbit",
                "was_fintech_lime",
                [
                    {
                        "effect": "was_fintech_orbit",
                        "microLabel": "01 · CAPITAL",
                        "text": "Move global treasury payouts faster without hidden FX friction.",
                        "data": {"title": "INSTANT SETTLEMENT", "number": "0.1%", "unit": "SPREAD", "items": ["Multi-Currency", "Instant Ledger", "Audit Ready"], "icon": "wallet"},
                    },
                    {
                        "effect": "was_bento_analytics",
                        "microLabel": "02 · SAVINGS",
                        "text": "Monitor real cashflow velocity across accounts in real time.",
                        "data": {"title": "Treasury Velocity", "number": "96%", "chartData": [40, 52, 68, 82, 96], "chartLabels": ["M1", "M2", "M3", "M4", "M5"], "icon": "banknote"},
                    },
                ],
                _ov("was_fintech_lime"),
            ),
        },
        {
            "id": "was_upsend_bento",
            "name": "UpSend & Membrain · Neutral Contrast Bento BI",
            "referenceVideo": "UpSend (hAP2QF--2Dg) & Membrain BI (2yL0LhyxOGk)",
            "badge": "Contrast Bento",
            "stageStyle": "was_bento_analytics",
            "effect": "was_bento_analytics",
            "desc": "Neutral grid stage contrasting white data tiles with dark KPI donut cards, live charts, and coral accents.",
            "template": _make_was_template(
                "was_upsend_bento",
                "Contrast Bento BI Analytics",
                "was_bento_analytics",
                [
                    {
                        "effect": "was_bento_analytics",
                        "microLabel": "01 · METRICS",
                        "text": "Pair clean white chart cards against dark KPI tiles for effortless scanning.",
                        "data": {"title": "Retention Trajectory", "number": "81%", "chartData": [34, 49, 58, 70, 81], "chartLabels": ["Jan", "Feb", "Mar", "Apr", "May"], "items": ["Live anomaly alerts", "Zero spreadsheet exports"], "icon": "pie-chart"},
                    },
                    {
                        "effect": "was_radar_crm",
                        "microLabel": "02 · SCOREBOARD",
                        "text": "Highlight every milestone clearly with animated circular completion rings.",
                        "data": {"title": "Executive Scoreboard", "chartData": [81, 88, 95], "chartLabels": ["Adoption", "Speed", "CSAT"], "icon": "award"},
                    },
                ],
                _ov("was_bento_analytics"),
            ),
        },
        {
            "id": "was_blessedroot_glass",
            "name": "Blessedroot · Live Backdrop + Frosted Glass Overlay",
            "referenceVideo": "Blessedroot Promo (cyRzzAqKdUg) & Cozmo Space",
            "badge": "Glass Overlay",
            "stageStyle": "was_glass_photo",
            "effect": "was_glass_receipt",
            "desc": "Atmospheric photo or dark indigo canvas layered under blurred frosted glass cards with checkmarks, coral pills & source citations.",
            "template": _make_was_template(
                "was_blessedroot_glass",
                "Frosted Glassmorphism Photo Overlay",
                "was_glass_photo",
                [
                    {
                        "effect": "was_glass_receipt",
                        "microLabel": "01 · VERIFIED",
                        "text": "Combine real photography with frosted glassmorphism breakdown cards.",
                        "data": {"title": "Verified Breakdown", "number": "$0 FEE", "items": ["Source-backed facts", "Custom photo via imageQuery", "Clean legible glass UI"], "sourceNote": "Editable via Studio JSON", "icon": "file-check-2", "imageQuery": "minimalist dark server rack technology"},
                    },
                    {
                        "effect": "was_orbital_ribbons",
                        "microLabel": "02 · SHOWCASE",
                        "text": "Transition smoothly into 3D orbital ribbons to close your product pitch.",
                        "data": {"title": "Ready To Publish", "items": ["Customize script", "Attach imageQuery", "Export 60fps MP4"], "icon": "video"},
                    },
                ],
                _ov("was_glass_photo"),
            ),
        },
    ]
    return specs

