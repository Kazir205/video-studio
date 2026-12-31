"""Original, procedurally synthesized background-music presets for DokkhoLab Studio.

Every preset is composed from scratch with NumPy (additive/subtractive voices, simple drums,
circular FFT reverb). Nothing here samples, quotes or imitates a specific copyrighted recording;
the "Interstellar-style" presets only borrow the *general sound language* (slow pipe-organ
arpeggios, deep swells, ticking clock) with an original chord progression and pattern.
"""

from __future__ import annotations

import math
from typing import Callable

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100

# ─────────────────────────── low-level helpers ───────────────────────────


def mtof(m: float) -> float:
    return 440.0 * 2.0 ** ((float(m) - 69.0) / 12.0)


def _t(dur: float, sr: int = SR) -> np.ndarray:
    return np.arange(max(1, int(dur * sr)), dtype=np.float64) / sr


def _ar(n: int, sr: int, a: float, r: float) -> np.ndarray:
    a_n = max(1, min(n // 2, int(a * sr)))
    r_n = max(1, min(n - a_n, int(r * sr)))
    e = np.ones(n, dtype=np.float64)
    e[:a_n] = np.linspace(0.0, 1.0, a_n)
    e[-r_n:] *= np.linspace(1.0, 0.0, r_n)
    return e


class _Loop:
    """Circular stereo canvas: notes that run past the end wrap to the start (seamless loops)."""

    def __init__(self, seconds: float, sr: int = SR) -> None:
        self.sr = sr
        self.n = int(round(seconds * sr))
        self.L = np.zeros(self.n, dtype=np.float32)
        self.R = np.zeros(self.n, dtype=np.float32)

    def add(self, start: float, sig: np.ndarray, pan: float = 0.0, gain: float = 1.0) -> None:
        sig = np.asarray(sig, dtype=np.float32) * gain
        lg = math.cos((pan + 1.0) * math.pi / 4.0)
        rg = math.sin((pan + 1.0) * math.pi / 4.0)
        idx = int(round(start * self.sr)) % self.n
        pos, m = 0, len(sig)
        while pos < m:
            chunk = min(m - pos, self.n - idx)
            self.L[idx : idx + chunk] += sig[pos : pos + chunk] * lg
            self.R[idx : idx + chunk] += sig[pos : pos + chunk] * rg
            pos += chunk
            idx = (idx + chunk) % self.n

    def mix(self, other: "_Loop", gain: float = 1.0) -> None:
        self.L += other.L * gain
        self.R += other.R * gain


def _reverb(L: np.ndarray, R: np.ndarray, sr: int, decay: float, mix: float, damp_hz: float = 3600.0):
    """Circular (loop-safe) FFT convolution reverb with decorrelated, damped noise impulse responses."""
    N = len(L)
    irn = min(N, int(decay * sr * 1.15))
    tt = np.arange(irn) / sr
    sos = butter(1, min(0.95, damp_hz / (sr * 0.5)), btype="low", output="sos")
    outs = []
    for ch, seed in ((L, 11), (R, 23)):
        rng = np.random.default_rng(seed)
        ir = rng.normal(0.0, 1.0, irn) * np.exp(-tt * (6.9 / decay))
        ir = sosfilt(sos, ir)
        ir /= math.sqrt(float(np.sum(ir ** 2)) + 1e-9)
        wet = np.fft.irfft(np.fft.rfft(ch.astype(np.float64), N) * np.fft.rfft(ir, N), N)
        outs.append(wet.astype(np.float32))
    return L * (1.0 - mix * 0.6) + outs[0] * mix, R * (1.0 - mix * 0.6) + outs[1] * mix


def _tile(L: np.ndarray, R: np.ndarray, n: int):
    reps = int(math.ceil(n / len(L)))
    return np.tile(L, reps)[:n], np.tile(R, reps)[:n]


def _arc(n: int, sr: int, period: float, lo: float = 0.55, hi: float = 1.0) -> np.ndarray:
    t = np.arange(n, dtype=np.float64) / sr
    return (lo + (hi - lo) * (0.5 - 0.5 * np.cos(2.0 * np.pi * t / period))).astype(np.float32)


def _finish(lp: _Loop, n: int, sr: int, *, rev_decay: float, rev_mix: float, lp_hz: float, arc_period: float = 0.0,
            arc_lo: float = 0.6, damp: float = 3600.0):
    L, R = _reverb(lp.L, lp.R, sr, rev_decay, rev_mix, damp)
    L, R = _tile(L, R, n)
    if arc_period > 0:
        a = _arc(n, sr, arc_period, arc_lo, 1.0)
        L, R = L * a, R * a
    return L, R, lp_hz


# ─────────────────────────── voices ───────────────────────────


def v_organ(f: float, dur: float, a: float = 0.03, r: float = 0.35, sr: int = SR) -> np.ndarray:
    t = _t(dur, sr)
    s = np.zeros_like(t)
    for h, amp in ((0.5, 0.26), (1, 0.55), (2, 0.32), (3, 0.2), (4, 0.13), (6, 0.07)):
        s += amp * np.sin(2.0 * np.pi * f * h * t)
    s *= 0.94 + 0.06 * np.sin(2.0 * np.pi * 5.1 * t)
    return s * _ar(len(t), sr, a, r) * 0.5


def v_pad(f: float, dur: float, a: float = 1.2, r: float = 1.5, sr: int = SR, harm: int = 6, shimmer: float = 0.0) -> np.ndarray:
    t = _t(dur, sr)
    s = np.zeros_like(t)
    for d, ph in ((0.9965, 0.0), (1.0035, 1.7)):
        for h in range(1, harm + 1):
            s += (1.0 / h) * np.sin(2.0 * np.pi * f * d * h * t + ph * h)
    if shimmer > 0:
        s += shimmer * np.sin(2.0 * np.pi * f * 4.0 * t) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.23 * t))
    return s * _ar(len(t), sr, a, r) * 0.22


def v_saw(f: float, dur: float, a: float = 0.01, r: float = 0.12, sr: int = SR, harm: int = 12, detune: float = 0.0) -> np.ndarray:
    t = _t(dur, sr)
    s = np.zeros_like(t)
    dets = (1.0,) if detune == 0 else (1.0 - detune, 1.0, 1.0 + detune)
    for d in dets:
        for h in range(1, harm + 1):
            s += (1.0 / h) * np.sin(2.0 * np.pi * f * d * h * t)
    return s * _ar(len(t), sr, a, r) * (0.30 / len(dets))


def v_square(f: float, dur: float, a: float = 0.004, r: float = 0.05, sr: int = SR) -> np.ndarray:
    t = _t(dur, sr)
    s = np.zeros_like(t)
    for h in range(1, 10, 2):
        s += (1.0 / h) * np.sin(2.0 * np.pi * f * h * t)
    return s * _ar(len(t), sr, a, r) * 0.30


def v_pluck(f: float, dur: float, decay: float = 3.0, bright: float = 0.8, sr: int = SR) -> np.ndarray:
    t = _t(dur, sr)
    s = np.zeros_like(t)
    for h in range(1, 8):
        s += (bright ** (h - 1) / h) * np.sin(2.0 * np.pi * f * h * t) * np.exp(-t * (decay + (h - 1) * decay * 0.85))
    return s * _ar(len(t), sr, 0.003, min(0.08, dur * 0.4)) * 0.55


def v_bell(f: float, dur: float, sr: int = SR) -> np.ndarray:
    t = _t(dur, sr)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.8) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 4.0)
         + 0.12 * np.sin(2 * np.pi * f * 4.01 * t) * np.exp(-t * 9.0))
    s *= 0.9 + 0.1 * np.sin(2 * np.pi * 4.6 * t)
    return s * _ar(len(t), sr, 0.004, min(0.2, dur * 0.4)) * 0.6


def v_sub(f: float, dur: float, a: float = 0.01, r: float = 0.12, sr: int = SR) -> np.ndarray:
    t = _t(dur, sr)
    return (np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * f * 2 * t)) * _ar(len(t), sr, a, r) * 0.7


def v_flute(f: float, dur: float, sr: int = SR, seed: int = 5) -> np.ndarray:
    t = _t(dur, sr)
    vib = 1.0 + 0.007 * np.sin(2.0 * np.pi * 5.2 * t) * np.minimum(1.0, t * 2.2)
    phase = 2.0 * np.pi * np.cumsum(f * vib) / sr
    s = np.sin(phase) + 0.18 * np.sin(2 * phase) + 0.05 * np.sin(3 * phase)
    rng = np.random.default_rng(seed)
    breath = sosfilt(butter(2, [1800 / (sr / 2), 5200 / (sr / 2)], btype="band", output="sos"), rng.normal(0, 1, len(t)))
    s = s + 0.10 * breath * (0.4 + 0.6 * np.exp(-t * 3.0))
    return s * _ar(len(t), sr, 0.09, min(0.25, dur * 0.45)) * 0.42


def d_kick(sr: int = SR, dur: float = 0.38, punch: float = 1.0) -> np.ndarray:
    t = _t(dur, sr)
    freq = 46.0 + 95.0 * np.exp(-t * 30.0)
    ph = 2.0 * np.pi * np.cumsum(freq) / sr
    return np.sin(ph) * np.exp(-t * 9.0) * 0.9 * punch


def d_snare(sr: int = SR, dur: float = 0.26) -> np.ndarray:
    t = _t(dur, sr)
    rng = np.random.default_rng(3)
    return (rng.normal(0, 1, len(t)) * np.exp(-t * 17.0) * 0.45 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26.0) * 0.4) * 0.8


def d_hat(sr: int = SR, open_: bool = False, seed: int = 1) -> np.ndarray:
    dur = 0.22 if open_ else 0.06
    t = _t(dur, sr)
    rng = np.random.default_rng(seed)
    x = rng.normal(0, 1, len(t))
    x = np.concatenate([[0.0], np.diff(x)])  # crude high-pass
    return x * np.exp(-t * (20.0 if open_ else 70.0)) * 0.22


def d_clap(sr: int = SR) -> np.ndarray:
    t = _t(0.24, sr)
    rng = np.random.default_rng(9)
    n = rng.normal(0, 1, len(t))
    env = np.exp(-t * 22.0)
    for off in (0.012, 0.024):
        env += np.where(t > off, np.exp(-(t - off) * 22.0), 0.0)
    return n * env * 0.2


def d_tick(sr: int = SR, f: float = 1900.0) -> np.ndarray:
    t = _t(0.06, sr)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 75.0) * 0.8


def d_boom(sr: int = SR, dur: float = 2.6) -> np.ndarray:
    t = _t(dur, sr)
    freq = 34.0 + 60.0 * np.exp(-t * 7.0)
    ph = 2.0 * np.pi * np.cumsum(freq) / sr
    return np.sin(ph) * np.exp(-t * 1.9) * 1.0


def d_timpani(sr: int = SR) -> np.ndarray:
    t = _t(1.4, sr)
    freq = 78.0 + 38.0 * np.exp(-t * 14.0)
    ph = 2.0 * np.pi * np.cumsum(freq) / sr
    rng = np.random.default_rng(4)
    return (np.sin(ph) * np.exp(-t * 3.4) + 0.25 * rng.normal(0, 1, len(t)) * np.exp(-t * 60.0)) * 0.9


def d_riser(dur: float, sr: int = SR) -> np.ndarray:
    t = _t(dur, sr)
    rng = np.random.default_rng(8)
    noise = sosfilt(butter(2, 7000 / (sr / 2), btype="low", output="sos"), rng.normal(0, 1, len(t)))
    prog = t / dur
    freq = 180.0 * (9.0 ** prog)
    ph = 2.0 * np.pi * np.cumsum(freq) / sr
    return (noise * 0.35 + np.sin(ph) * 0.45) * (prog ** 2.2)


# ─────────────────────────── presets ───────────────────────────
# Each returns (left, right, lowpass_hz) with len == n.


def cosmic_organ_ostinato(n: int, sr: int):
    """Slow pipe-organ eighth-note arpeggios over a deep pedal with a ticking clock (Interstellar-style, original)."""
    bpm = 75.0
    eighth = 60.0 / bpm / 2.0
    bar = eighth * 8
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]  # Am, F, C, G
    bars_per = 2
    lp = _Loop(bar * bars_per * len(chords), sr)
    pattern = [0, 1, 2, 1, 2, 1, 2, 1]
    for ci, ch in enumerate(chords):
        tones = [ch[0] + 12, ch[1] + 12, ch[2] + 12]
        for b in range(bars_per):
            t0 = (ci * bars_per + b) * bar
            for k, idx in enumerate(pattern):
                lp.add(t0 + k * eighth, v_organ(mtof(tones[idx]), eighth * 2.1, a=0.02, r=0.3, sr=sr),
                       pan=(-0.3 if k % 2 else 0.3), gain=0.52)
        for note, g in ((ch[0] - 12, 0.5), (ch[0] - 24, 0.42)):
            lp.add(ci * bars_per * bar, v_organ(mtof(note), bars_per * bar + 0.8, a=0.9, r=1.3, sr=sr), 0.0, g)
    for k in range(int(round(lp.n / sr / (60.0 / bpm)))):
        lp.add(k * 60.0 / bpm, d_tick(sr), pan=0.35, gain=0.16)
    return _finish(lp, n, sr, rev_decay=3.4, rev_mix=0.32, lp_hz=3400.0, arc_period=102.4, arc_lo=0.55)


def cosmic_wonder_swell(n: int, sr: int):
    """Lush shimmering pads with slow swells and sparse bell glints (space-documentary wonder)."""
    chords = [(50, 57, 61, 64), (47, 54, 57, 62), (43, 50, 54, 59), (45, 52, 57, 61)]  # D, Bm, G, A (add9 colours)
    seg = 8.0
    lp = _Loop(seg * len(chords), sr)
    for ci, ch in enumerate(chords):
        for j, note in enumerate(ch):
            lp.add(ci * seg - 0.4, v_pad(mtof(note + (12 if j >= 2 else 0)), seg + 1.6, a=3.0, r=3.2, sr=sr, shimmer=0.16),
                   pan=(-0.5 + j * 0.33), gain=0.8)
        lp.add(ci * seg - 0.4, v_sub(mtof(ch[0] - 12), seg + 1.0, a=2.0, r=2.5, sr=sr), 0.0, 0.5)
    rng = np.random.default_rng(31)
    scale = [74, 76, 78, 81, 83, 85, 86]
    for k in range(9):
        lp.add(rng.uniform(1, lp.n / sr - 3), v_bell(mtof(scale[int(rng.integers(0, len(scale)))]), 2.4, sr), pan=float(rng.uniform(-0.8, 0.8)), gain=0.22)
    return _finish(lp, n, sr, rev_decay=5.0, rev_mix=0.48, lp_hz=4800.0, arc_period=64.0, arc_lo=0.6, damp=4200.0)


def black_hole_dread(n: int, sr: int):
    """Sub drone, dissonant cluster, slow booms and a clock that speeds up each cycle (tension)."""
    loop_s = 24.0
    lp = _Loop(loop_s, sr)
    for f, g in ((36.0, 0.9), (43.0, 0.6), (36.2, 0.5)):
        lp.add(0.0, v_sub(mtof(f + 0.0), loop_s + 0.5, a=2.0, r=2.0, sr=sr), 0.0, g)
    for note, pan in ((50, -0.5), (51, 0.4), (57, 0.0), (56, 0.6)):
        lp.add(0.0, v_pad(mtof(note), loop_s + 0.5, a=6.0, r=5.0, sr=sr, harm=4), pan, 0.5)
    t = 0.5
    gap = 1.1
    while t < loop_s - 1.0:
        lp.add(t, d_tick(sr, 1400.0), pan=0.3, gain=0.2)
        t += gap
        gap = max(0.28, gap * 0.93)
    lp.add(0.0, d_boom(sr), 0.0, 0.8)
    lp.add(12.0, d_boom(sr, 2.2), 0.0, 0.55)
    return _finish(lp, n, sr, rev_decay=4.4, rev_mix=0.4, lp_hz=2200.0, arc_period=48.0, arc_lo=0.7, damp=2600.0)


def lofi_study_beats(n: int, sr: int):
    bpm = 78.0
    beat = 60.0 / bpm
    bar = beat * 4
    chords = [(53, 57, 60, 64), (52, 55, 59, 62), (50, 53, 57, 60), (48, 52, 55, 59)]  # Fmaj7 Em7 Dm7 Cmaj7
    lp = _Loop(bar * 8, sr)
    rng = np.random.default_rng(5)
    for b in range(8):
        ch = chords[b % 4]
        t0 = b * bar
        for j, note in enumerate(ch):
            lp.add(t0 + j * 0.018, v_bell(mtof(note), bar * 0.95, sr), pan=-0.3 + j * 0.2, gain=0.34)
        lp.add(t0, v_sub(mtof(ch[0] - 24), beat * 1.8, sr=sr), 0.0, 0.6)
        lp.add(t0 + beat * 2.5, v_sub(mtof(ch[0] - 24), beat * 1.2, sr=sr), 0.0, 0.45)
        lp.add(t0, d_kick(sr, punch=0.75), 0.0, 0.6)
        lp.add(t0 + beat * 2.5, d_kick(sr, punch=0.6), 0.0, 0.5)
        lp.add(t0 + beat, d_snare(sr), 0.1, 0.4)
        lp.add(t0 + beat * 3, d_snare(sr), 0.1, 0.4)
        for k in range(8):
            swing = beat * 0.5 * (0.18 if k % 2 else 0.0)
            lp.add(t0 + k * beat * 0.5 + swing, d_hat(sr, seed=k), pan=0.3, gain=0.45 + 0.2 * (k % 2 == 0))
    crackle = np.zeros(lp.n, dtype=np.float32)
    idx = rng.integers(0, lp.n, 60 * int(lp.n / sr))
    crackle[idx] = rng.uniform(-1, 1, len(idx)).astype(np.float32) * 0.25
    lp.L += crackle * 0.5
    lp.R += np.roll(crackle, 211) * 0.5
    return _finish(lp, n, sr, rev_decay=1.6, rev_mix=0.2, lp_hz=2900.0, damp=3000.0)


def corporate_uplift(n: int, sr: int):
    bpm = 112.0
    beat = 60.0 / bpm
    bar = beat * 4
    chords = [(60, 64, 67), (55, 59, 62), (57, 60, 64), (53, 57, 60)]  # C G Am F
    lp = _Loop(bar * 8, sr)
    for b in range(8):
        ch = chords[b % 4]
        t0 = b * bar
        lp.add(t0, v_pad(mtof(ch[0]), bar + 0.3, a=0.2, r=0.4, sr=sr, harm=4), -0.3, 0.55)
        lp.add(t0, v_pad(mtof(ch[2]), bar + 0.3, a=0.2, r=0.4, sr=sr, harm=4), 0.3, 0.45)
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[2] + 12]
        for k, note in enumerate(arp):
            lp.add(t0 + k * beat * 0.5, v_pluck(mtof(note), beat * 0.9, decay=7.0, bright=0.7, sr=sr), pan=(-0.4 if k % 2 else 0.4), gain=0.55)
        for k in range(4):
            lp.add(t0 + k * beat, d_kick(sr, punch=0.8), 0.0, 0.5)
        lp.add(t0 + beat, d_clap(sr), 0.0, 0.7)
        lp.add(t0 + beat * 3, d_clap(sr), 0.0, 0.7)
        for k in range(8):
            lp.add(t0 + k * beat * 0.5 + beat * 0.25, d_hat(sr, seed=k + 2), 0.3, 0.7)
        lp.add(t0, v_sub(mtof(ch[0] - 24), beat * 3.6, sr=sr), 0.0, 0.5)
    return _finish(lp, n, sr, rev_decay=1.3, rev_mix=0.16, lp_hz=5600.0, damp=5000.0)


def cinematic_trailer_rise(n: int, sr: int):
    loop_s = 24.0
    lp = _Loop(loop_s, sr)
    pulse = 60.0 / 100.0 / 2.0
    for k in range(int((loop_s - 4.0) / pulse)):
        note = 36 if (k // 8) % 2 == 0 else 39
        lp.add(k * pulse, v_saw(mtof(note + 12), pulse * 1.3, a=0.01, r=0.1, sr=sr, harm=8, detune=0.003), 0.0, 0.35)
    for note, pan in ((48, -0.4), (51, 0.4), (55, 0.0)):
        lp.add(0.0, v_pad(mtof(note), loop_s - 3.0, a=8.0, r=3.0, sr=sr, harm=5), pan, 0.6)
    lp.add(2.0, d_riser(loop_s - 6.0, sr), 0.0, 0.7)
    boom_t = loop_s - 4.0
    lp.add(boom_t, d_boom(sr, 3.6), 0.0, 1.0)
    lp.add(boom_t, d_timpani(sr), -0.2, 0.9)
    for note, pan in ((36, 0.0), (48, -0.3), (55, 0.3), (60, 0.0), (63, 0.5)):
        lp.add(boom_t, v_saw(mtof(note), 3.4, a=0.02, r=2.4, sr=sr, harm=8, detune=0.004), pan, 0.55)
    return _finish(lp, n, sr, rev_decay=4.0, rev_mix=0.36, lp_hz=4400.0, damp=3800.0)


def news_pulse(n: int, sr: int):
    bpm = 124.0
    step = 60.0 / bpm / 4.0
    bar = step * 16
    lp = _Loop(bar * 8, sr)
    motif = [64, 64, 67, 64, 71, 64, 67, 69, 64, 64, 67, 64, 74, 71, 67, 69]  # E minor pentatonic (original)
    bass = [40, 40, 43, 38]
    for b in range(8):
        t0 = b * bar
        for k, note in enumerate(motif):
            if (k % 4 == 3) and (b % 2 == 1):
                continue
            lp.add(t0 + k * step, v_square(mtof(note), step * 0.8, sr=sr), pan=(0.3 if k % 2 else -0.3), gain=0.5)
        lp.add(t0, v_sub(mtof(bass[b % 4]), bar * 0.95, a=0.02, r=0.3, sr=sr), 0.0, 0.55)
        for k in range(4):
            lp.add(t0 + k * step * 4, d_kick(sr, punch=0.7), 0.0, 0.5)
            lp.add(t0 + k * step * 4 + step * 2, d_hat(sr, True, seed=k), 0.3, 0.6)
        lp.add(t0 + step * 4, d_snare(sr), 0.0, 0.5)
        lp.add(t0 + step * 12, d_snare(sr), 0.0, 0.5)
    return _finish(lp, n, sr, rev_decay=0.9, rev_mix=0.1, lp_hz=5200.0, damp=5200.0)


def chill_ambient_pad(n: int, sr: int):
    chords = [(48, 55, 59, 64), (45, 52, 60, 64), (41, 48, 57, 60), (43, 50, 59, 62)]  # Cmaj7, Am9, Fmaj7, G6
    seg = 10.0
    lp = _Loop(seg * 4, sr)
    for ci, ch in enumerate(chords):
        for j, note in enumerate(ch):
            lp.add(ci * seg - 0.5, v_pad(mtof(note + 12), seg + 2.0, a=3.5, r=3.5, sr=sr, harm=4, shimmer=0.08), -0.5 + j * 0.33, 0.7)
        lp.add(ci * seg - 0.5, v_sub(mtof(ch[0] - 12), seg + 1.0, a=2.5, r=3.0, sr=sr), 0.0, 0.4)
    rng = np.random.default_rng(12)
    for k in range(7):
        lp.add(rng.uniform(1.0, 38.0), v_bell(mtof(float(rng.choice([72, 74, 76, 79, 81]))), 3.0, sr), float(rng.uniform(-0.7, 0.7)), 0.14)
    return _finish(lp, n, sr, rev_decay=5.5, rev_mix=0.5, lp_hz=2700.0, damp=3000.0)


def future_bass_drive(n: int, sr: int):
    bpm = 150.0
    beat = 60.0 / bpm
    bar = beat * 4
    chords = [(53, 56, 60, 63), (49, 53, 56, 60), (56, 60, 63, 67), (51, 55, 58, 62)]  # Fm7 Db Ab7 Eb
    harm = _Loop(bar * 8, sr)
    drums = _Loop(bar * 8, sr)
    for b in range(8):
        ch = chords[b % 4]
        t0 = b * bar
        for j, note in enumerate(ch):
            harm.add(t0, v_saw(mtof(note + 12), bar * 0.98, a=0.02, r=0.1, sr=sr, harm=10, detune=0.006), pan=-0.5 + j * 0.33, gain=0.6)
        harm.add(t0, v_sub(mtof(ch[0] - 24), bar * 0.98, a=0.01, r=0.08, sr=sr), 0.0, 0.8)
        drums.add(t0, d_kick(sr), 0.0, 0.9)
        drums.add(t0 + beat * 2.5, d_kick(sr, punch=0.8), 0.0, 0.7)
        drums.add(t0 + beat * 2, d_snare(sr), 0.0, 0.7)
        drums.add(t0 + beat * 2, d_clap(sr), 0.0, 0.8)
        for k in range(8):
            drums.add(t0 + k * beat * 0.5, d_hat(sr, seed=k), 0.35, 0.55)
    tt = np.arange(harm.n) / sr
    pump = (1.0 - 0.72 * np.exp(-((tt % beat)) * 11.0)).astype(np.float32)
    harm.L *= pump
    harm.R *= pump
    harm.mix(drums, 1.0)
    return _finish(harm, n, sr, rev_decay=1.8, rev_mix=0.2, lp_hz=6500.0, damp=5000.0)


def acoustic_warm_story(n: int, sr: int):
    bpm = 72.0
    eighth = 60.0 / bpm / 2.0
    bar = eighth * 8
    chords = [(43, 47, 50, 55, 59), (40, 47, 52, 55, 59), (48, 52, 55, 60, 64), (38, 45, 50, 54, 57)]  # G Em C D
    lp = _Loop(bar * 8, sr)
    pat = [0, 2, 3, 2, 1, 2, 3, 4]
    for b in range(8):
        ch = chords[(b // 2) % 4]
        t0 = b * bar
        for k, idx in enumerate(pat):
            lp.add(t0 + k * eighth, v_pluck(mtof(ch[idx]), eighth * 3.2, decay=2.1, bright=0.78, sr=sr),
                   pan=-0.35 + 0.1 * idx, gain=0.62 if k else 0.8)
        lp.add(t0, v_pad(mtof(ch[0] + 12), bar + 0.5, a=0.8, r=1.0, sr=sr, harm=3), 0.0, 0.3)
    return _finish(lp, n, sr, rev_decay=2.2, rev_mix=0.28, lp_hz=4000.0, damp=4200.0)


def bangla_folk_flute(n: int, sr: int):
    """Tanpura-style drone, soft hand-drum cycle and an original bamboo-flute phrase in a Bhairavi-like mode."""
    loop_s = 32.0
    lp = _Loop(loop_s, sr)
    strings = [45, 62, 62, 38]  # Pa, Sa', Sa', Sa
    for c in range(int(loop_s / 2.0)):
        for k, note in enumerate(strings):
            lp.add(c * 2.0 + k * 0.5, v_pluck(mtof(note), 2.4, decay=0.9, bright=0.93, sr=sr), pan=(-0.3 + 0.2 * k), gain=0.5)
    for c in range(int(loop_s / 4.0)):
        t0 = c * 4.0
        for beat_i in range(8):
            if beat_i in (0, 3, 6):
                tt = _t(0.3, sr)
                thud = np.sin(2 * np.pi * (95 - 40 * np.minimum(1, tt * 8)) * tt) * np.exp(-tt * 11)
                lp.add(t0 + beat_i * 0.5, thud, 0.0, 0.5)
            else:
                lp.add(t0 + beat_i * 0.5, d_tick(sr, 640.0), 0.2, 0.35)
    phrase = [(74, 1.0), (75, 0.5), (74, 0.5), (72, 1.0), (70, 1.0), (69, 2.0), (None, 1.0), (67, 1.0), (69, 0.5), (70, 0.5),
              (72, 1.5), (70, 1.0), (69, 2.0), (67, 1.0), (65, 1.0), (63, 1.0), (62, 3.0), (None, 2.0)]
    t = 1.0
    for note, d in phrase:
        if note is not None:
            lp.add(t, v_flute(mtof(note), d * 1.05 + 0.1, sr, seed=int(t * 10)), pan=0.15, gain=0.9)
        t += d
    t = 17.0
    for note, d in phrase:  # second pass, answer an octave-step lower for variation
        if note is not None and t < loop_s - 1.0:
            lp.add(t, v_flute(mtof(note - 2 if note > 66 else note), d * 1.05 + 0.1, sr, seed=int(t * 10) + 1), pan=-0.1, gain=0.8)
        t += d
    return _finish(lp, n, sr, rev_decay=2.6, rev_mix=0.3, lp_hz=5200.0, damp=4800.0)


def epic_orchestral_hope(n: int, sr: int):
    chords = [(46, 53, 58, 62), (41, 48, 57, 60), (43, 50, 58, 62), (51, 55, 58, 63)]  # Bb F Gm Eb
    seg = 8.0
    lp = _Loop(seg * 4, sr)
    for ci, ch in enumerate(chords):
        for j, note in enumerate(ch):
            lp.add(ci * seg - 0.3, v_saw(mtof(note + (12 if j > 1 else 0)), seg + 1.2, a=3.4, r=2.2, sr=sr, harm=9, detune=0.005), -0.6 + j * 0.4, 0.55)
        lp.add(ci * seg, d_timpani(sr), -0.2, 0.7)
        lp.add(ci * seg + seg / 2, d_timpani(sr), 0.2, 0.5)
        for k in range(8):
            lp.add(ci * seg + k * 1.0, v_bell(mtof(ch[(k % 3) + 1] + 24), 1.6, sr), pan=(-0.5 + 0.14 * k), gain=0.15)
    return _finish(lp, n, sr, rev_decay=3.8, rev_mix=0.36, lp_hz=5000.0, arc_period=64.0, arc_lo=0.58, damp=4300.0)


def synthwave_night(n: int, sr: int):
    bpm = 100.0
    beat = 60.0 / bpm
    bar = beat * 4
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]  # Am F C G
    lp = _Loop(bar * 8, sr)
    for b in range(8):
        ch = chords[(b // 2) % 4]
        t0 = b * bar
        for k in range(8):
            lp.add(t0 + k * beat * 0.5, v_saw(mtof(ch[0] - 24), beat * 0.5, a=0.005, r=0.06, sr=sr, harm=8), 0.0, 0.75)
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[2] + 12]
        for k, note in enumerate(arp):
            lp.add(t0 + k * beat * 0.5, v_saw(mtof(note), beat * 0.45, a=0.004, r=0.08, sr=sr, harm=10, detune=0.004), pan=(0.4 if k % 2 else -0.4), gain=0.5)
            lp.add(t0 + k * beat * 0.5 + beat * 0.75, v_saw(mtof(note), beat * 0.45, a=0.004, r=0.08, sr=sr, harm=10, detune=0.004), pan=(-0.4 if k % 2 else 0.4), gain=0.18)
        for k in range(4):
            lp.add(t0 + k * beat, d_kick(sr, punch=0.8), 0.0, 0.6)
        lp.add(t0 + beat, d_snare(sr), 0.0, 0.6)
        lp.add(t0 + beat * 3, d_snare(sr), 0.0, 0.6)
        lp.add(t0, v_pad(mtof(ch[1]), bar + 0.4, a=0.4, r=0.6, sr=sr, harm=4), 0.0, 0.4)
    return _finish(lp, n, sr, rev_decay=2.4, rev_mix=0.3, lp_hz=4800.0, damp=4200.0)


EXTRA_PRESET_FUNCS: dict[str, Callable[[int, int], tuple[np.ndarray, np.ndarray, float]]] = {
    "cosmic_organ_ostinato": cosmic_organ_ostinato,
    "cosmic_wonder_swell": cosmic_wonder_swell,
    "black_hole_dread": black_hole_dread,
    "lofi_study_beats": lofi_study_beats,
    "corporate_uplift": corporate_uplift,
    "cinematic_trailer_rise": cinematic_trailer_rise,
    "news_pulse": news_pulse,
    "chill_ambient_pad": chill_ambient_pad,
    "future_bass_drive": future_bass_drive,
    "acoustic_warm_story": acoustic_warm_story,
    "bangla_folk_flute": bangla_folk_flute,
    "epic_orchestral_hope": epic_orchestral_hope,
    "synthwave_night": synthwave_night,
}

EXTRA_MUSIC_PRESETS: list[dict[str, str]] = [
    {"id": "cosmic_organ_ostinato", "label": "10 · Deep-Space Pipe-Organ Ostinato + Clock (Interstellar-Style, Original)", "mood": "awe"},
    {"id": "cosmic_wonder_swell", "label": "11 · Cosmic Wonder Pads & Bell Glints (Space Documentary)", "mood": "wonder"},
    {"id": "black_hole_dread", "label": "12 · Black-Hole Sub Drone & Accelerating Clock (Tension)", "mood": "urgent"},
    {"id": "lofi_study_beats", "label": "13 · Lo-Fi Study Beats (Vinyl, Rhodes, Swing Hats)", "mood": "chill"},
    {"id": "corporate_uplift", "label": "14 · Bright Corporate Uplift (Pluck Arps, Claps)", "mood": "uplifting"},
    {"id": "cinematic_trailer_rise", "label": "15 · Cinematic Trailer Rise & Impact (Boom + Timpani)", "mood": "epic"},
    {"id": "news_pulse", "label": "16 · Breaking-News Pulse (16th Synth Motif)", "mood": "urgent"},
    {"id": "chill_ambient_pad", "label": "17 · Calm Ambient Pads (Health / Meditation)", "mood": "calm"},
    {"id": "future_bass_drive", "label": "18 · Future-Bass Drive (Supersaw + Sidechain Pump)", "mood": "energetic"},
    {"id": "acoustic_warm_story", "label": "19 · Warm Acoustic Fingerstyle (Storytelling)", "mood": "warm"},
    {"id": "bangla_folk_flute", "label": "20 · Bangla Bamboo-Flute & Tanpura Drone (Desh / Documentary)", "mood": "cultural"},
    {"id": "epic_orchestral_hope", "label": "21 · Epic Orchestral Hope (Strings, Timpani — Motivation)", "mood": "inspiring"},
    {"id": "synthwave_night", "label": "22 · Retro Synthwave Night Drive (Echo Arps)", "mood": "retro"},
]
