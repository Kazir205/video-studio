"""Royalty-free procedural stereo background music generator for DokkhoLab Studio (zero copyright/API risk)."""

from __future__ import annotations

import wave
from pathlib import Path
from typing import Any

import numpy as np
from scipy.signal import butter, filtfilt

from music_presets_extra import EXTRA_MUSIC_PRESETS, EXTRA_PRESET_FUNCS

MUSIC_PRESETS: list[dict[str, str]] = [
    {"id": "orbital_hans", "label": "01 · Cosmic Organ & Space Swell (Interstellar-Style)", "mood": "awe"},
    {"id": "mkbhd_chill", "label": "02 · Tech Reviewer Neo-Soul Lo-Fi (MKBHD-Style)", "mood": "chill"},
    {"id": "veritasium_curious", "label": "03 · Science Pluck & Mystery Pad (Veritasium-Style)", "mood": "curious"},
    {"id": "fireship_cyber", "label": "04 · Fast Darkwave Code Synth (Tutorial High-Tempo)", "mood": "energetic"},
    {"id": "oppenheimer_tension", "label": "05 · Urgent Strings & Clock Pulse (Thriller / Security)", "mood": "urgent"},
    {"id": "apple_keynote", "label": "06 · Bright Minimal Keynote Piano (SaaS / Product Launch)", "mood": "uplifting"},
    {"id": "vox_editorial", "label": "07 · Warm Documentary Felt Piano (Editorial / Magazine)", "mood": "warm"},
    {"id": "dokkho_ambient", "label": "08 · Subtle Dark Studio Tech Drone (Minimal Original)", "mood": "minimal"},
    {"id": "arcade_chaos", "label": "09 · Playful Retro Arcade Chaos Groove (Funny Game Clips)", "mood": "playful"},
]

MUSIC_PRESETS.extend(EXTRA_MUSIC_PRESETS)
VALID_MUSIC_PRESETS = {m["id"] for m in MUSIC_PRESETS}


def _lowpass(sig: np.ndarray, cutoff_hz: float, sr: int = 44100) -> np.ndarray:
    b, a = butter(2, min(0.95, cutoff_hz / (sr * 0.5)), btype="low")
    return filtfilt(b, a, sig, axis=0)


def _organ_pad_wave(t: np.ndarray, freqs: list[float]) -> np.ndarray:
    out = np.zeros_like(t, dtype=np.float32)
    for f in freqs:
        out += 0.55 * np.sin(2 * np.pi * f * t)
        out += 0.25 * np.sin(2 * np.pi * f * 2.0 * t)
        out += 0.12 * np.sin(2 * np.pi * f * 3.0 * t)
        out += 0.08 * np.sin(2 * np.pi * f * 0.5 * t)
    return out / max(1.0, len(freqs))


def render_background_music_wav(preset_id: str, duration: float, out_path: Path, sr: int = 44100) -> Path:
    """Synthesize smooth loop-free stereo background music WAV tailored to `preset_id`."""
    preset = preset_id if preset_id in VALID_MUSIC_PRESETS else "orbital_hans"
    dur = max(2.0, float(duration))
    n = int(round(dur * sr))
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)

    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    if preset in EXTRA_PRESET_FUNCS:
        left, right, lp_hz = EXTRA_PRESET_FUNCS[preset](n, sr)

    elif preset == "orbital_hans":
        # A minor -> F major -> C major -> G major cinematic organ swell + delicate 60 BPM clock tick
        chords = [
            [110.0, 220.0, 261.63, 329.63],
            [87.31, 174.61, 220.0, 261.63],
            [130.81, 261.63, 329.63, 392.0],
            [98.0, 196.0, 246.94, 293.66],
        ]
        bar_s = 3.2
        bar_idx = ((t / bar_s).astype(np.int32)) % len(chords)
        bar_phase = (t % bar_s) / bar_s
        swell = 0.55 + 0.45 * np.sin(np.pi * bar_phase)
        for idx_c, ch in enumerate(chords):
            mask = (bar_idx == idx_c).astype(np.float32)
            w = _organ_pad_wave(t, ch) * swell * mask
            left += w * 0.92 + np.sin(2 * np.pi * (ch[2] * 2.0) * t) * 0.08 * mask * swell
            right += np.roll(w, 160) * 0.92 + np.sin(2 * np.pi * (ch[3] * 2.0) * t) * 0.08 * mask * swell
        # Subtle Hans-style space tick
        tick_phase = t % 0.5
        tick_env = np.exp(-tick_phase * 48.0) * (tick_phase < 0.08)
        tick = tick_env * np.sin(2 * np.pi * 1850.0 * tick_phase) * 0.14
        left += tick
        right += np.roll(tick, 90)
        lp_hz = 1750.0

    elif preset == "mkbhd_chill":
        # Neo-Soul / Rhodes 7th chords (Fmaj7 - Em7 - Dm7 - Cmaj7) + warm brushed kick/hat pulse
        chords = [
            [174.61, 220.0, 261.63, 329.63],
            [164.81, 196.0, 246.94, 293.66],
            [146.83, 174.61, 220.0, 261.63],
            [130.81, 164.81, 196.0, 246.94],
        ]
        bar_s = 2.66
        bar_idx = ((t / bar_s).astype(np.int32)) % len(chords)
        bar_phase = t % bar_s
        rhodes_env = np.exp(-bar_phase * 0.9) * 0.7 + 0.3
        for idx_c, ch in enumerate(chords):
            mask = (bar_idx == idx_c).astype(np.float32) * rhodes_env
            trem = 0.85 + 0.15 * np.sin(2 * np.pi * 3.8 * t)
            pad = sum(np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-bar_phase * 4.5) for f in ch) / 4.0
            left += pad * mask * trem * 0.85
            right += pad * mask * (1.7 - trem) * 0.85
        beat_phase = t % 0.665
        kick = np.exp(-beat_phase * 22.0) * np.sin(2 * np.pi * (95.0 - 45.0 * np.minimum(1.0, beat_phase * 12.0)) * beat_phase) * 0.30
        left += kick
        right += kick
        lp_hz = 2100.0

    elif preset == "veritasium_curious":
        # Playful curiosity pluck arpeggio in D Dorian
        notes = [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63]
        step_s = 0.35
        step_idx = ((t / step_s).astype(np.int32)) % len(notes)
        step_phase = t % step_s
        pluck_env = np.exp(-step_phase * 9.5)
        for k, f in enumerate(notes):
            m = (step_idx == k).astype(np.float32) * pluck_env
            osc = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t)) * m * 0.55
            left += osc * (0.75 if k % 2 == 0 else 1.0)
            right += osc * (1.0 if k % 2 == 0 else 0.75)
        # Warm drone root (D3)
        drone = 0.22 * np.sin(2 * np.pi * 146.83 * t)
        left += drone
        right += drone
        lp_hz = 2400.0

    elif preset == "fireship_cyber":
        # 128 BPM dark synth bass arpeggio (E minor)
        step_s = 0.234375  # 16th/8th feel at 128 BPM
        bass_notes = [82.41, 82.41, 98.0, 82.41, 110.0, 82.41, 123.47, 98.0]
        step_idx = ((t / step_s).astype(np.int32)) % len(bass_notes)
        step_phase = t % step_s
        env = np.exp(-step_phase * 14.0)
        for k, f in enumerate(bass_notes):
            m = (step_idx == k).astype(np.float32) * env
            saw = 0.65 * np.sin(2 * np.pi * f * t) + 0.32 * np.sin(2 * np.pi * f * 2.0 * t) + 0.16 * np.sin(2 * np.pi * f * 3.0 * t)
            left += saw * m * 0.58
            right += np.roll(saw * m, 60) * 0.58
        pad = 0.20 * np.sin(2 * np.pi * 329.63 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t))
        left += pad
        right += pad
        lp_hz = 1900.0

    elif preset == "oppenheimer_tension":
        # Urgent cello drone + accelerating clock pulse + suspended strings
        bar_s = 4.0
        shimmer = 0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t)
        cello = (0.5 * np.sin(2 * np.pi * 73.42 * t) + 0.3 * np.sin(2 * np.pi * 110.0 * t) + 0.2 * np.sin(2 * np.pi * 220.0 * t)) * shimmer
        tick_phase = t % 0.375
        tick = np.exp(-tick_phase * 55.0) * np.sin(2 * np.pi * 2400.0 * tick_phase) * 0.18
        rise = 0.65 + 0.35 * ((t % bar_s) / bar_s)
        left = cello * rise * 0.72 + tick
        right = np.roll(cello, 140) * rise * 0.72 + np.roll(tick, 70)
        lp_hz = 2200.0

    elif preset == "apple_keynote":
        # Clean uplifting C-G-Am-F minimalist piano shimmer
        chords = [
            [261.63, 329.63, 392.0, 523.25],
            [196.0, 246.94, 293.66, 392.0],
            [220.0, 261.63, 329.63, 440.0],
            [174.61, 220.0, 261.63, 349.23],
        ]
        bar_s = 2.4
        bar_idx = ((t / bar_s).astype(np.int32)) % len(chords)
        bar_phase = t % bar_s
        for idx_c, ch in enumerate(chords):
            m = (bar_idx == idx_c).astype(np.float32) * np.exp(-bar_phase * 1.1)
            bell = sum(np.sin(2 * np.pi * f * t) * 0.28 + 0.12 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-bar_phase * 3.0) for f in ch)
            left += bell * m
            right += np.roll(bell * m, 110)
        lp_hz = 2600.0

    elif preset == "vox_editorial":
        # Warm felt piano + soft bass documentary groove
        notes = [196.0, 246.94, 293.66, 369.99, 293.66, 246.94]
        step_s = 0.65
        step_idx = ((t / step_s).astype(np.int32)) % len(notes)
        step_phase = t % step_s
        env = np.exp(-step_phase * 2.8)
        for k, f in enumerate(notes):
            m = (step_idx == k).astype(np.float32) * env
            warm = (np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * f * 0.5 * t)) * m * 0.6
            left += warm
            right += np.roll(warm, 90)
        lp_hz = 1650.0

    elif preset == "arcade_chaos":
        # Playful bouncy C-major / Mixolydian 136 BPM chip-arcade groove
        step_s = 0.22
        lead_notes = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 587.33, 659.25]
        bass_notes = [130.81, 130.81, 146.83, 164.81, 174.61, 174.61, 196.0, 146.83]
        step_idx = ((t / step_s).astype(np.int32)) % len(lead_notes)
        step_phase = t % step_s
        lead_env = np.exp(-step_phase * 12.0)
        bass_env = np.exp(-step_phase * 7.5)
        for k in range(len(lead_notes)):
            m = (step_idx == k).astype(np.float32)
            fl = lead_notes[k]
            fb = bass_notes[k]
            lead_w = (np.sin(2 * np.pi * fl * t) + 0.28 * np.sin(2 * np.pi * fl * 3.0 * t)) * m * lead_env * 0.42
            bass_w = (np.sin(2 * np.pi * fb * t) + 0.35 * np.sin(2 * np.pi * fb * 2.0 * t)) * m * bass_env * 0.46
            left += lead_w + bass_w * 0.88
            right += np.roll(lead_w, 75) + bass_w * 0.88
        lp_hz = 2500.0

    else:
        # dokkho_ambient
        pad = (
            0.32 * np.sin(2 * np.pi * 130.81 * t) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.25 * t))
            + 0.24 * np.sin(2 * np.pi * 196.00 * t) * (0.60 + 0.40 * np.sin(2 * np.pi * 0.18 * t))
            + 0.18 * np.sin(2 * np.pi * 293.66 * t) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * t))
            + 0.10 * np.sin(2 * np.pi * 587.33 * t) * (0.40 + 0.60 * np.sin(2 * np.pi * 0.50 * t))
        )
        left = pad
        right = np.roll(pad, 150)
        lp_hz = 950.0

    stereo = np.stack([left, right], axis=1).astype(np.float32)
    stereo = _lowpass(stereo, lp_hz, sr=sr).astype(np.float32)

    # Smooth fade-in and fade-out
    fade_in = min(n // 4, int(0.7 * sr))
    fade_out = min(n // 4, int(1.1 * sr))
    if fade_in > 1:
        stereo[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)[:, None]
    if fade_out > 1:
        stereo[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)[:, None]

    # Normalize gently to quiet bed headroom (-19 dBFS peak ~ 0.13) before FFmpeg sidechain ducking
    peak = float(np.max(np.abs(stereo))) or 1.0
    stereo = (stereo / peak) * 0.14
    pcm16 = np.clip(stereo * 32767.0, -32768, 32767).astype("<i2")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())
    return out_path
