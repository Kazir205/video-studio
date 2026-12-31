"""Synthesized zero-copyright modern motion-graphics SFX engine & local WAV generator."""

from __future__ import annotations

import wave
from pathlib import Path
from typing import Any

import numpy as np

from bin_utils import ASSETS_SFX_DIR

SR = 44100


def _adsr(n: int, attack_s: float = 0.005, release_s: float = 0.04) -> np.ndarray:
    a = min(n // 2, max(1, int(attack_s * SR)))
    r = min(n - a, max(1, int(release_s * SR)))
    env = np.ones(n, dtype=np.float32)
    env[:a] = np.linspace(0.0, 1.0, a, dtype=np.float32)
    env[-r:] = np.linspace(1.0, 0.0, r, dtype=np.float32)
    return env


def sfx_pop(freq0: float = 460.0, freq1: float = 960.0, dur: float = 0.10) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    freq = np.linspace(freq0, freq1, n, dtype=np.float32)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    sig = np.sin(phase) * 0.72 + np.sin(phase * 1.5) * 0.18
    return (sig * np.exp(-t * 26.0) * _adsr(n, 0.003, 0.025) * 0.36).astype(np.float32)


def sfx_tick(pitch: float = 1480.0, dur: float = 0.042) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    tone = np.sin(2.0 * np.pi * pitch * t) * 0.65 + np.sin(2.0 * np.pi * (pitch * 2.15) * t) * 0.28
    return (tone * np.exp(-t * 95.0) * _adsr(n, 0.002, 0.015) * 0.24).astype(np.float32)


def sfx_whoosh(dur: float = 0.32) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(1337)
    noise = rng.normal(0.0, 1.0, n).astype(np.float32)
    k = 14
    smooth = np.convolve(noise, np.ones(k, dtype=np.float32) / k, mode="same")
    # Sub-air bed mixed with airy sweep
    sub_sweep = np.sin(2.0 * np.pi * np.cumsum(np.linspace(190.0, 75.0, n)) / SR) * 0.25
    env = (np.sin(np.pi * (t / dur)) ** 1.35).astype(np.float32)
    return ((smooth * 0.32 + sub_sweep) * env * 0.55).astype(np.float32)


def sfx_riser(dur: float = 1.05) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    prog = t / max(0.01, dur)
    freq = 120.0 * (4.2 ** prog)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    tone = np.sin(phase) * 0.45 + np.sin(phase * 2.0) * 0.16
    rng = np.random.default_rng(99)
    air = np.convolve(rng.normal(0.0, 1.0, n).astype(np.float32), np.ones(16, dtype=np.float32) / 16, mode="same")
    env = (prog ** 1.8) * _adsr(n, 0.06, 0.08)
    return ((tone + air * 0.28) * env * 0.30).astype(np.float32)


def sfx_boom(dur: float = 0.48) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    freq = 92.0 * np.exp(-t * 5.2) + 34.0
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    punch = np.sin(phase) * np.exp(-t * 6.5)
    click = sfx_tick(820.0, 0.04)
    out = (punch * _adsr(n, 0.003, 0.12) * 0.58).astype(np.float32)
    out[: len(click)] += click * 0.7
    return np.clip(out, -0.92, 0.92)


def sfx_chime(notes: tuple[float, ...] = (587.33, 880.0, 1174.66), dur: float = 0.40) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    sig = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate(notes):
        delay = int(idx * 0.04 * SR)
        if delay >= n:
            break
        m = n - delay
        tt = t[:m]
        sig[delay:] += np.sin(2.0 * np.pi * f * tt) * np.exp(-tt * 7.8) * 0.20
    return (sig * _adsr(n, 0.004, 0.08)).astype(np.float32)


def sfx_coin(dur: float = 0.24) -> np.ndarray:
    """Crisp two-note retro arcade coin / XP pickup tone (zero copyright)."""
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    split = int(0.065 * SR)
    freq = np.where(np.arange(n) < split, 987.77, 1318.51).astype(np.float32)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    sig = np.sin(phase) * 0.58 + np.sin(phase * 2.0) * 0.14
    decay = np.where(np.arange(n) < split, 1.0, np.exp(-(t - 0.065) * 14.0))
    return (sig * decay * _adsr(n, 0.003, 0.035) * 0.34).astype(np.float32)


def sfx_bonk(dur: float = 0.34) -> np.ndarray:
    """Comedic pitch-drop fail / meme reaction bonk."""
    n = int(dur * SR)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    freq = 390.0 * np.exp(-t * 9.5) + 125.0 + 48.0 * np.sin(2.0 * np.pi * 18.0 * t) * np.exp(-t * 6.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    sig = np.sin(phase) * 0.72 + np.sin(phase * 1.5) * 0.20
    return (sig * np.exp(-t * 7.5) * _adsr(n, 0.004, 0.05) * 0.44).astype(np.float32)


def sfx_levelup(dur: float = 0.52) -> np.ndarray:
    """Playful four-note ascending arcade payoff fanfare."""
    return sfx_chime(notes=(523.25, 659.25, 783.99, 1046.5), dur=dur)


def ensure_local_sfx_library() -> dict[str, Path]:
    """Generate and persist clean local zero-copyright WAV assets in assets/sfx/."""
    ASSETS_SFX_DIR.mkdir(parents=True, exist_ok=True)
    clips = {
        "pop": sfx_pop(),
        "tick": sfx_tick(),
        "whoosh": sfx_whoosh(),
        "riser": sfx_riser(),
        "boom": sfx_boom(),
        "chime": sfx_chime(),
        "coin": sfx_coin(),
        "bonk": sfx_bonk(),
        "levelup": sfx_levelup(),
    }
    paths: dict[str, Path] = {}
    for name, arr in clips.items():
        p = ASSETS_SFX_DIR / f"{name}.wav"
        if not p.is_file():
            stereo = np.column_stack([arr, arr])
            pcm = (np.clip(stereo, -0.95, 0.95) * 32767.0).astype("<i2")
            with wave.open(str(p), "wb") as wf:
                wf.setnchannels(2)
                wf.setsampwidth(2)
                wf.setframerate(SR)
                wf.writeframes(pcm.tobytes())
        paths[name] = p
    return paths


def build_sfx_events(
    scenes: list[dict[str, Any]],
    overlays: list[dict[str, Any]] | None = None,
    pop_texts: list[dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    """Derive deterministic SFX events aligned cleanly to all 19 motion effects and Mode B overlays."""
    events: list[dict[str, Any]] = []
    for idx, sc in enumerate(scenes):
        s0 = float(sc.get("start", 0.0))
        s1 = float(sc.get("end", s0 + 4.0))
        dur = max(0.8, s1 - s0)
        eff = str(sc.get("effect") or sc.get("visual_type") or "headline_stack")

        if eff in ("snap_zoom", "frame_break", "frame_escape", "glitch_reveal", "countdown_burst", "document_contract", "before_after_slider", "big_stat_trend", "countdown_flip_clock", "chapter_banner"):
            events.append({"time": round(s0 + 0.05, 3), "kind": "boom", "label": "Punch Impact"})
        elif eff == "game_clip_reaction":
            events.append({"time": round(s0 + 0.05, 3), "kind": "boom", "label": "Clip Punch-In"})
            events.append({"time": round(s0 + min(dur * 0.42, s1 - 0.35), 3), "kind": "bonk", "label": "Meme Reaction"})
        elif eff == "game_clip_breakdown":
            events.append({"time": round(s0 + 0.05, 3), "kind": "whoosh", "label": "Breakdown In"})
            items = ((sc.get("data") or {}).get("items") or [])
            for k in range(min(4, max(2, len(items)))):
                events.append({"time": round(min(s1 - 0.4, s0 + 0.35 + k * min(0.48, dur * 0.16)), 3), "kind": "coin", "label": f"XP Step {k + 1}"})
            events.append({"time": round(s0 + min(dur * 0.72, s1 - 0.3), 3), "kind": "levelup", "label": "XP Level Up"})
        elif eff in ("zoom_transition", "zoom_through", "dolly_zoom", "background_swap", "orbit", "kinetic_typography", "split_versus", "myth_vs_fact", "step_carousel_3d", "map_global_network", "quadrant_matrix", "flow_decision_tree", "orbital_solar_system", "browser_split_compare", "sys_cdn_topology", "sys_cache_flow"):
            events.append({"time": round(s0 + 0.04, 3), "kind": "whoosh", "label": "Scene Whoosh"})
            if eff in ("sys_cdn_topology", "sys_cache_flow"):
                events.append({"time": round(s0 + min(0.60, dur * 0.25), 3), "kind": "pop", "label": "Node Pop"})
                events.append({"time": round(s0 + min(dur * 0.65, s1 - 0.35), 3), "kind": "chime", "label": "Cache Hit"})
        elif eff in ("checklist_pop", "timeline_spine", "matrix_grid", "pyramid_funnel", "anatomy_diagram", "dialogue_debate", "layer_stack", "feature_scorecard", "accordion_steps", "sticky_note_wall", "poll_bars", "heatmap_calendar"):
            events.append({"time": round(s0 + 0.05, 3), "kind": "whoosh", "label": "Items In"})
            items = ((sc.get("data") or {}).get("items") or [])
            count = min(5, max(3, len(items)))
            for k in range(count):
                t_tick = min(s1 - 0.35, s0 + 0.30 + k * min(0.50, dur * 0.16))
                events.append({"time": round(t_tick, 3), "kind": "tick", "label": f"Step {k + 1}"})
        elif eff in ("chat_takeover", "notification_waterfall", "code_terminal", "news_clipping", "code_diff", "receipt_itemizer", "dual_phone_chat", "newspaper_column", "social_post_card"):
            events.append({"time": round(s0 + 0.05, 3), "kind": "whoosh", "label": "UI Expand"})
            events.append({"time": round(s0 + min(0.55, dur * 0.24), 3), "kind": "pop", "label": "Message Pop"})
            events.append({"time": round(s0 + min(1.05, dur * 0.48), 3), "kind": "tick", "label": "Row Lock"})
        elif eff in ("growth_curve", "radial_gauge", "kpi_trio", "audio_spectrum", "benchmark_bars", "pros_cons_scale", "rank_ladder"):
            events.append({"time": round(s0 + 0.08, 3), "kind": "riser", "label": "Curve Riser"})
            events.append({"time": round(s0 + min(dur * 0.68, s1 - 0.35), 3), "kind": "chime", "label": "Metric Peak"})
        elif eff in ("headline_stack", "magazine_cover", "highlight_zoom", "quote_spotlight", "card_fan", "concept_equation"):
            events.append({"time": round(s0 + 0.05, 3), "kind": "pop", "label": "Headline Pop"})
            events.append({"time": round(s0 + min(0.42, dur * 0.35), 3), "kind": "tick", "label": "Highlight Lock"})
        elif eff in ("studio_reveal", "liquid_glass", "phone_mockup", "broll_overlay", "paper_cutout", "browser_window"):
            events.append({"time": round(s0 + 0.06, 3), "kind": "whoosh", "label": "Reveal"})
            events.append({"time": round(s0 + min(0.45, dur * 0.4), 3), "kind": "chime", "label": "UI Polish"})
        elif idx > 0:
            events.append({"time": round(s0 + 0.05, 3), "kind": "pop", "label": "Cut Pop"})

        # Explicit scene-level SFX cue string support (e.g. data.sfxCue: "COIN" / "BONK" / "LEVELUP")
        cue_str = str((sc.get("data") or {}).get("sfxCue") or sc.get("sfxCue") or "").lower()
        if cue_str and eff not in ("game_clip_reaction", "game_clip_breakdown"):
            for key_sfx in ("levelup", "bonk", "coin", "boom", "whoosh", "chime", "riser"):
                if key_sfx in cue_str:
                    events.append({"time": round(s0 + min(0.32, dur * 0.25), 3), "kind": key_sfx, "label": f"Cue {key_sfx.upper()}"})
                    break

        for pu in (sc.get("popups") or []):
            delay_s = max(0.15, float(pu.get("delaySec") or 0.5))
            if delay_s < dur - 0.15:
                sk = str(pu.get("styleKind") or "stat_chip")
                events.append({"time": round(s0 + delay_s, 3), "kind": "pop" if sk in ("stat_chip", "warning_tag") else "tick", "label": f"Popup {str(pu.get('text') or '')[:14]}"})

        # Riser before final CTA scene
        if idx == len(scenes) - 1 and dur >= 2.0 and s0 >= 1.1:
            events.append({"time": round(max(0.05, s0 - 0.9), 3), "kind": "riser", "label": "CTA Riser"})

    for ov in (overlays or []):
        t0 = float(ov.get("start", 0.0))
        eff = str(ov.get("effect") or "pop")
        kind = "boom" if eff in ("snap_zoom", "frame_break") else ("tick" if eff == "checklist_pop" else "pop")
        events.append({"time": round(max(0.0, t0), 3), "kind": kind, "label": f"Overlay {eff}"})

    for pt in (pop_texts or []):
        t0 = float(pt.get("start", 0.0))
        sk = str(pt.get("styleKind") or "kinetic_pill")
        kind = "pop" if sk in ("stat_sticker", "highlight_banner") else "tick"
        events.append({"time": round(max(0.0, t0), 3), "kind": kind, "label": f"PopText {pt.get('text', '')[:16]}"})

    events.sort(key=lambda e: e["time"])
    return events


def render_sfx_wav(events: list[dict[str, Any]], duration: float, out_wav: Path) -> Path:
    """Render all scheduled SFX events into a stereo 44.1kHz WAV file."""
    ensure_local_sfx_library()
    total_samples = max(SR, int(round((duration + 0.6) * SR)))
    buf = np.zeros(total_samples, dtype=np.float32)

    cache = {
        "pop": sfx_pop(),
        "tick": sfx_tick(),
        "whoosh": sfx_whoosh(),
        "riser": sfx_riser(),
        "boom": sfx_boom(),
        "chime": sfx_chime(),
        "coin": sfx_coin(),
        "bonk": sfx_bonk(),
        "levelup": sfx_levelup(),
    }

    for idx, ev in enumerate(events):
        t = float(ev.get("time", 0.0))
        kind = str(ev.get("kind", "pop"))
        clip = cache.get(kind)
        if clip is None:
            continue
        if kind == "tick" and idx % 2 == 1:
            clip = sfx_tick(1660.0)
        start_idx = max(0, int(round(t * SR)))
        end_idx = min(total_samples, start_idx + len(clip))
        if end_idx > start_idx:
            buf[start_idx:end_idx] += clip[: end_idx - start_idx]

    buf = np.clip(buf, -0.92, 0.92)
    stereo = np.column_stack([buf, buf])
    pcm = (stereo * 32767.0).astype("<i2")

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    return out_wav
