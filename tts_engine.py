"""Expressive per-beat Edge-TTS flow, Whisper custom audio alignment, kinetic captions, and fast natural mastering."""

from __future__ import annotations

import asyncio
import hashlib
import io
import json
import re
import subprocess
import time
import wave
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import numpy as np
from scipy.signal import butter, sosfilt

from bin_utils import BASE_DIR, find_ffmpeg_pair
from config_templates import split_sentences
from sfx_engine import build_sfx_events, render_sfx_wav

TTS_CACHE_DIR = BASE_DIR / ".tts_cache"
MUSIC_CACHE_DIR = BASE_DIR / ".audio_cache" / "music_beds"


@dataclass
class WordTiming:
    start: float
    end: float
    text: str
    is_keyword: bool = False


@dataclass
class NarrationResult:
    audio_path: Path | None
    voice_only_path: Path | None
    duration: float
    words: list[WordTiming] = field(default_factory=list)
    caption_chunks: list[dict[str, Any]] = field(default_factory=list)
    envelope_60hz: list[float] = field(default_factory=list)
    waveform_peaks: list[float] = field(default_factory=list)
    sfx_events: list[dict[str, Any]] = field(default_factory=list)
    synced_scenes: list[dict[str, Any]] | None = None
    tts_used: bool = False
    tts_error: str | None = None
    fallback_used: bool = False
    fallback_reason: str | None = None
    voice_provider: str = "edge_tts"
    voice_attribution: str = ""


def probe_audio_duration(path: Path, ffprobe_exe: str | None) -> float:
    if ffprobe_exe and path.is_file():
        cmd = [
            ffprobe_exe,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0 and res.stdout.strip():
            try:
                return float(res.stdout.strip())
            except ValueError:
                pass
    return 0.0


_ALIGN_DIGIT_TRANS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")


def _norm_token(tok: str) -> str:
    return re.sub(r"[^\w\u0980-\u09FF]+", "", (tok or "").translate(_ALIGN_DIGIT_TRANS)).lower()


def _align_script_words(script: str, raw_words: list[WordTiming]) -> list[WordTiming]:
    """Attach original Bangla/English punctuation from script onto WordBoundary timings."""
    orig_tokens = [w for w in (script or "").split() if w.strip()]
    if not orig_tokens or not raw_words:
        return raw_words

    aligned: list[WordTiming] = []
    j = 0
    for tok in orig_tokens:
        nt = _norm_token(tok)
        if not nt:
            continue
        matched_idx = None
        for look in range(j, min(len(raw_words), j + 4)):
            rn = _norm_token(raw_words[look].text)
            if rn == nt or (rn and nt.startswith(rn)):
                matched_idx = look
                break
        if matched_idx is not None:
            wt = raw_words[matched_idx]
            end_t = wt.end
            if "-" in tok and matched_idx + 1 < len(raw_words):
                nxt_norm = _norm_token(raw_words[matched_idx + 1].text)
                if nxt_norm and nxt_norm in nt and nxt_norm != nt:
                    end_t = max(end_t, raw_words[matched_idx + 1].end)
                    matched_idx += 1
            aligned.append(WordTiming(start=wt.start, end=max(wt.start + 0.07, end_t), text=tok))
            j = matched_idx + 1
        elif aligned:
            prev = aligned[-1]
            aligned.append(WordTiming(start=prev.end, end=prev.end + 0.16, text=tok))
        elif raw_words:
            aligned.append(WordTiming(start=raw_words[0].start, end=raw_words[0].start + 0.16, text=tok))

    if len(aligned) < max(2, int(len(orig_tokens) * 0.50)):
        return raw_words
    return aligned


def _visual_char_len(text: str) -> int:
    """Count visual base characters (ignoring Bangla/Indic combining vowel signs) for balanced caption wrapping."""
    stripped = re.sub(r"[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7\u09E2-\u09E3]", "", text or "")
    return max(1, len(stripped))


def build_kinetic_caption_chunks(
    words: list[WordTiming],
    max_chars_per_line: int = 22,
    hard_breaks: set[int] | None = None,
) -> list[dict[str, Any]]:
    """Group timed words into smooth, balanced 2-5 word bursts; never cross scene breaks or leave 1-word orphans."""
    if not words:
        return []

    breaks = hard_breaks or set()
    chunks: list[list[WordTiming]] = []
    cur: list[WordTiming] = []
    for idx, w in enumerate(words):
        if idx > 0 and idx in breaks and cur:
            chunks.append(cur)
            cur = []
        cur.append(w)
        vchars = sum(_visual_char_len(x.text) + 1 for x in cur)
        ends_sentence = w.text.endswith((".", "!", "?", "।"))
        long_pause = idx + 1 < len(words) and (words[idx + 1].start - w.end) > 0.30
        next_is_break = (idx + 1) in breaks
        next_is_tiny_end = (
            idx + 1 < len(words)
            and not next_is_break
            and words[idx + 1].text.endswith((".", "!", "?", "।"))
            and (words[idx + 1].start - w.end) <= 0.34
            and len(cur) <= 4
            and vchars < max_chars_per_line * 1.65
        )
        if next_is_tiny_end and not ends_sentence:
            continue
        if ends_sentence or long_pause or next_is_break or len(cur) >= 5 or vchars >= 32:
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)

    # Merge tiny 1-word non-break trailing chunks with previous chunk when within the same scene
    merged: list[list[WordTiming]] = []
    idx_offset = 0
    for grp in chunks:
        starts_at_break = idx_offset in breaks
        if (
            merged
            and not starts_at_break
            and len(grp) == 1
            and len(merged[-1]) <= 5
            and sum(_visual_char_len(x.text) + 1 for x in merged[-1]) + _visual_char_len(grp[0].text) <= max_chars_per_line * 2.0
        ):
            merged[-1].extend(grp)
        else:
            merged.append(grp)
        idx_offset += len(grp)
    chunks = merged

    result: list[dict[str, Any]] = []
    for c_idx, grp in enumerate(chunks):
        c_start = grp[0].start
        c_end = grp[-1].end + 0.32
        if c_idx + 1 < len(chunks):
            c_end = min(c_end, chunks[c_idx + 1][0].start)
        c_end = max(c_start + 0.22, c_end)

        total_len = sum(_visual_char_len(x.text) + 1 for x in grp)
        if total_len <= max_chars_per_line or len(grp) <= 2:
            lines = [[{"start": round(w.start, 3), "end": round(w.end, 3), "text": w.text} for w in grp]]
        else:
            half = total_len / 2.0
            run = 0
            split_at = 1
            best_diff = 1e9
            for k in range(len(grp) - 1):
                run += _visual_char_len(grp[k].text) + 1
                diff = abs(run - half)
                if diff < best_diff:
                    best_diff = diff
                    split_at = k + 1
            lines = [
                [{"start": round(w.start, 3), "end": round(w.end, 3), "text": w.text} for w in grp[:split_at]],
                [{"start": round(w.start, 3), "end": round(w.end, 3), "text": w.text} for w in grp[split_at:]],
            ]

        result.append(
            {
                "start": round(c_start, 3),
                "end": round(c_end, 3),
                "text": " ".join(w.text for w in grp),
                "lines": lines,
            }
        )
    return result


def _format_rate(speed: float, delta_pct: int = 0) -> str:
    pct = int(round((float(speed) - 1.0) * 100.0)) + delta_pct
    pct = max(-35, min(35, pct))
    return f"+{pct}%" if pct >= 0 else f"{pct}%"


_BN_EN_PHONETIC_MAP: list[tuple[str, str]] = [
    (r"\bAI\b", "এআই"),
    (r"\bA\.I\.\b", "এআই"),
    (r"\bSaaS\b", "সাস"),
    (r"\bAPI\b", "এপিআই"),
    (r"\bAPIs\b", "এপিআই"),
    (r"\bUI\b", "ইউআই"),
    (r"\bUX\b", "ইউএক্স"),
    (r"\bCRM\b", "সিআরএম"),
    (r"\bKPI\b", "কেপিআই"),
    (r"\bCEO\b", "সিইও"),
    (r"\bB2B\b", "বিটুবি"),
    (r"\bVS\b", "বনাম"),
    (r"\bFPS\b", "এফপিএস"),
    (r"\bMP4\b", "এমপিফোর"),
    (r"\bJSON\b", "জেসন"),
    (r"\bLLM\b", "এলএলএম"),
    (r"\bClaude\b", "ক্লড"),
    (r"\bAnthropic\b", "অ্যানথ্রপিক"),
    (r"\bOpenAI\b", "ওপেনএআই"),
    (r"\bGoogle\b", "গুগল"),
    (r"\bGitHub\b", "গিটহাব"),
    (r"\bDocker\b", "ডকার"),
    (r"\bLinux\b", "লিনাক্স"),
    (r"\bRust\b", "রাস্ট"),
    (r"\bBlood\b", "ব্লাড"),
    (r"\bDesktop\b", "ডেস্কটপ"),
    (r"\bUmber\s+Finch\b", "আম্বার ফিঞ্চ"),
    (r"\bPulse\b", "পালস"),
    (r"\bBangla\b", "বাংলা"),
    (r"\bDaily\b", "ডেইলি"),
    (r"\bChatGPT\b", "চ্যাটজিপিটি"),
    (r"\bGemini\b", "জেমিনি"),
    (r"\bReact\b", "রিঅ্যাক্ট"),
    (r"\bPython\b", "পাইথন"),
    (r"\bFFmpeg\b", "এফএফএমপেগ"),
    (r"\bRemotion\b", "রিমোশন"),
    (r"\bWhisper\b", "হুইস্পার"),
    (r"\bYouTube\b", "ইউটিউব"),
    (r"\bFacebook\b", "ফেসবুক"),
    (r"\bInstagram\b", "ইনস্টাগ্রাম"),
    (r"\bTikTok\b", "টিকটক"),
    (r"\bShorts\b", "শর্টস"),
    (r"\bReels\b", "রিলস"),
    (r"\bVideo\b", "ভিডিও"),
    (r"\bVideos\b", "ভিডিও"),
    (r"\bChannel\b", "চ্যানেল"),
    (r"\bComment\b", "কমেন্ট"),
    (r"\bFollow\b", "ফলো"),
    (r"\bSubscribe\b", "সাবস্ক্রাইব"),
    (r"\bShare\b", "শেয়ার"),
    (r"\bDesign\b", "ডিজাইন"),
    (r"\bStyle\b", "স্টাইল"),
    (r"\bTheme\b", "থিম"),
    (r"\bTemplate\b", "টেমপ্লেট"),
    (r"\bTemplates\b", "টেমপ্লেট"),
    (r"\bScript\b", "স্ক্রিপ্ট"),
    (r"\bData\b", "ডেটা"),
    (r"\bChart\b", "চার্ট"),
    (r"\bCode\b", "কোড"),
    (r"\bServer\b", "সার্ভার"),
    (r"\bSoftware\b", "সফটওয়্যার"),
    (r"\bApp\b", "অ্যাপ"),
    (r"\bAgent\b", "এজেন্ট"),
    (r"\bAgents\b", "এজেন্ট"),
    (r"\bModel\b", "মডেল"),
    (r"\bBenchmark\b", "বেঞ্চমার্ক"),
    (r"\bUpdate\b", "আপডেট"),
    (r"\bFeature\b", "ফিচার"),
    (r"\bWorkflow\b", "ওয়ার্কফ্লো"),
    (r"\bDashboard\b", "ড্যাশবোর্ড"),
    (r"\bBrowser\b", "ব্রাউজার"),
    (r"\bTerminal\b", "টার্মিনাল"),
    (r"\bAnimation\b", "অ্যানিমেশন"),
    (r"\bCaption\b", "ক্যাপশন"),
    (r"\bCaptions\b", "ক্যাপশন"),
    (r"\bThumbnail\b", "থাম্বনেইল"),
    (r"\bLink\b", "লিংক"),
    (r"\bFree\b", "ফ্রি"),
    (r"\bOnline\b", "অনলাইন"),
    (r"\bTech\b", "টেক"),
    (r"\bStartup\b", "স্টার্টআপ"),
    (r"\bBusiness\b", "বিজনেস"),
    (r"\bSystem\b", "সিস্টেম"),
    (r"\bVoice\b", "ভয়েস"),
    (r"\bScene\b", "সিন"),
    (r"\bEffect\b", "ইফেক্ট"),
    (r"\bSpeed\b", "স্পিড"),
    (r"\bWatch\s*Time\b", "ওয়াচ টাইম"),
    (r"\bMotion\s*Graphics\b", "মোশন গ্রাফিক্স"),
    (r"\bMotion\b", "মোশন"),
    (r"\bStage\b", "স্টেজ"),
    (r"\bDaylight\b", "ডে-লাইট"),
    (r"\bMinimal\b", "মিনিমাল"),
    (r"\bDokkhoLab\b", "দক্ষল্যাব"),
    (r"\bStudio\b", "স্টুডিও"),
    (r"\bPercent\b", "পার্সেন্ট"),
    (r"\bLatency\b", "লেটেন্সি"),
    (r"\bPrompt\b", "প্রম্পট"),
    (r"\bPipeline\b", "পাইপলাইন"),
    (r"\bPlugin\b", "প্লাগইন"),
    (r"\bDeveloper\b", "ডেভেলপার"),
    (r"\bDevelopers\b", "ডেভেলপার"),
    (r"\bTutorial\b", "টিউটোরিয়াল"),
    (r"\bTimeline\b", "টাইমলাইন"),
    (r"\bPreset\b", "প্রিসেট"),
    (r"\bPresets\b", "প্রিসেট"),
    (r"\bSecond\b", "সেকেন্ড"),
    (r"\bSeconds\b", "সেকেন্ড"),
    (r"\bMinute\b", "মিনিট"),
    (r"\bMinutes\b", "মিনিট"),
]

_ASCII_TO_BN_DIGITS = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")


def _humanize_spoken_text(text: str, is_bangla: bool = False) -> str:
    """Clean written symbols into smooth conversational Bangladeshi Bangla / English speech (captions stay untouched)."""
    t = (text or "").strip()
    if not t:
        return ""
    if not is_bangla:
        t = re.sub(r"\bvs\.?\b", "versus", t, flags=re.IGNORECASE)
        t = re.sub(r"\be\.g\.\b", "for example,", t, flags=re.IGNORECASE)
        t = re.sub(r"\bi\.e\.\b", "that is,", t, flags=re.IGNORECASE)
        t = re.sub(r"\bw/\s*", "with ", t, flags=re.IGNORECASE)
        t = t.replace("€0", "zero euros").replace("$0", "zero dollars")
        t = re.sub(r"<\s*(\d+(?:\.\d+)?)%", r"under \1 percent", t)
        t = re.sub(r">\s*(\d+(?:\.\d+)?)%", r"over \1 percent", t)
        t = re.sub(r"(\d+(?:\.\d+)?)%", r"\1 percent", t)
        t = re.sub(r"\s*[:;—–]\s*", ", ", t)
        t = t.replace("...", ", ")
    else:
        # Pure Bangladeshi spoken Bengali pronunciation rules
        t = re.sub(r"<\s*([0-9০-৯]+(?:[.,][0-9০-৯]+)?)\s*%", r"\1 পার্সেন্টের কম", t)
        t = re.sub(r">\s*([0-9০-৯]+(?:[.,][0-9০-৯]+)?)\s*%", r"\1 পার্সেন্টের বেশি", t)
        t = re.sub(r"([0-9০-৯]+(?:[.,][0-9০-৯]+)?)\s*%", r"\1 পার্সেন্ট", t)
        t = re.sub(r"([0-9০-৯]+(?:\.[0-9০-৯]+)?)\s*[xX]\b", r"\1 গুণ", t)
        t = re.sub(r"([0-9০-৯]+)\s*[-–]\s*([0-9০-৯]+)", r"\1 থেকে \2", t)
        t = re.sub(r"([0-9০-৯]+)\s*ms\b", r"\1 মিলিসেকেন্ড", t, flags=re.IGNORECASE)
        t = re.sub(r"([0-9০-৯]+)\s*fps\b", r"\1 এফপিএস", t, flags=re.IGNORECASE)
        t = re.sub(r"\$\s*0\b", "শূন্য ডলার", t)
        t = re.sub(r"\$\s*([0-9০-৯]+)", r"\1 ডলার", t)
        t = re.sub(r"৳\s*([0-9০-৯]+)", r"\1 টাকা", t)
        t = re.sub(r"\bvs\.?\b", "বনাম", t, flags=re.IGNORECASE)
        t = t.replace("&", " এবং ")
        for pat, bn_rep in _BN_EN_PHONETIC_MAP:
            t = re.sub(pat, bn_rep, t, flags=re.IGNORECASE)
        # Convert remaining ASCII digits to Bangla digits so bn-BD reads numbers natively
        t = t.translate(_ASCII_TO_BN_DIGITS)
        # Gentle natural Bangladeshi pause phrasing instead of abrupt colons/em-dashes
        t = re.sub(r"\s*[:;—–]+\s*", ", ", t)
        t = t.replace("...", ", ")
        t = re.sub(r"^(প্রথম কথা হলো|দ্বিতীয়ত|তৃতীয়ত|মূল কথা হলো|প্রশ্ন|মনে রাখবেন)\s*,?\s*", r"\1, ", t)
    return " ".join(t.split())


def _energy_prosody(energy: str, base_speed: float, is_bangla: bool = False) -> tuple[str, str, float]:
    """Natural human cadence without robotic vocoder pitch artifacts (+0Hz always!)."""
    e = (energy or "normal").lower()
    if is_bangla:
        # Bangladeshi Bangla voices sound crispest and most natural near 1.0x without over-speeding
        if e == "hook":
            return _format_rate(base_speed, +2), "+0Hz", 0.12
        if e in ("lesson", "calm"):
            return _format_rate(base_speed, -3 if e == "lesson" else -2), "+0Hz", 0.16
        if e == "question":
            return _format_rate(base_speed, +1), "+0Hz", 0.14
        if e == "cta":
            return _format_rate(base_speed, +2), "+0Hz", 0.11
        return _format_rate(base_speed, +0), "+0Hz", 0.12
    if e == "hook":
        return _format_rate(base_speed, +3), "+0Hz", 0.12
    if e in ("lesson", "calm"):
        return _format_rate(base_speed, -3 if e == "lesson" else -2), "+0Hz", 0.16
    if e == "question":
        return _format_rate(base_speed, +2), "+0Hz", 0.14
    if e == "cta":
        return _format_rate(base_speed, +3), "+0Hz", 0.10
    return _format_rate(base_speed, +1), "+0Hz", 0.11


def _decode_mp3_to_pcm16(audio_bytes: bytes, ffmpeg_exe: str, work_dir: Path, idx: int, sr: int = 44100) -> np.ndarray:
    """Fast in-memory PyAV stereo int16 decode (with FFmpeg fallback)."""
    try:
        import av

        with av.open(io.BytesIO(audio_bytes), format="mp3") as container:
            resampler = av.AudioResampler(format="s16p", layout="stereo", rate=sr)
            chunks: list[np.ndarray] = []
            for frame in container.decode(audio=0):
                for rf in resampler.resample(frame):
                    chunks.append(rf.to_ndarray().T)
            for rf in resampler.resample(None):
                chunks.append(rf.to_ndarray().T)
            if chunks:
                return np.concatenate(chunks, axis=0).astype("<i2", copy=False).copy()
    except Exception:
        pass

    tmp_mp3 = work_dir / f"_dec_{idx}.mp3"
    tmp_wav = work_dir / f"_dec_{idx}.wav"
    tmp_mp3.write_bytes(audio_bytes)
    subprocess.run(
        [ffmpeg_exe, "-y", "-loglevel", "error", "-i", str(tmp_mp3), "-ac", "2", "-ar", str(sr), "-c:a", "pcm_s16le", str(tmp_wav)],
        check=True,
    )
    with wave.open(str(tmp_wav), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    return np.frombuffer(raw, dtype="<i2").reshape(-1, 2).copy()


def _trim_clip_silence(
    arr: np.ndarray,
    words: list[WordTiming],
    sr: int = 44100,
) -> tuple[np.ndarray, list[WordTiming]]:
    """Trim dead Edge-TTS head/tail silence (often 400-1500ms in Bangla) while preserving accurate word timestamps."""
    if len(arr) < int(0.15 * sr):
        return arr, words
    amp = np.abs(arr).max(axis=1)
    nz = np.where(amp > 140)[0]
    if len(nz) == 0:
        return arr, words

    lead_pad = int(0.032 * sr)
    tail_pad = int(0.065 * sr)
    start_idx = max(0, int(nz[0]) - lead_pad)
    wb_end_idx = int(round(max((w.end for w in words), default=0.0) * sr)) + int(0.09 * sr)
    end_idx = min(len(arr), max(int(nz[-1]) + tail_pad, wb_end_idx))
    if end_idx <= start_idx + int(0.08 * sr):
        return arr, words

    trimmed = arr[start_idx:end_idx].copy()
    shift_s = start_idx / float(sr)
    max_t = len(trimmed) / float(sr)
    shifted_words = [
        WordTiming(
            start=round(max(0.0, w.start - shift_s), 3),
            end=round(min(max_t, max(0.06, w.end - shift_s)), 3),
            text=w.text,
        )
        for w in words
    ]
    return trimmed, shifted_words


async def _synth_clip_strict(
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    out_mp3: Path,
    sem: asyncio.Semaphore,
) -> tuple[bytes, list[WordTiming]]:
    """Synthesize a beat with strict single-voice pinning (retries same voice; never mixes speakers mid-video)."""
    import edge_tts

    TTS_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    # Cache key v3 hashes the exact voice ID + steady prosody so mixed fallbacks never poison cache
    cache_id = hashlib.sha1(f"v3|{voice}|{rate}|{pitch}|{text}".encode("utf-8")).hexdigest()[:16]
    cached_mp3 = TTS_CACHE_DIR / f"tts_{cache_id}.mp3"
    cached_wb = TTS_CACHE_DIR / f"tts_{cache_id}.json"
    if cached_mp3.is_file() and cached_wb.is_file():
        try:
            raw_bytes = cached_mp3.read_bytes()
            wb_list = [
                WordTiming(start=float(w["start"]), end=float(w["end"]), text=str(w["text"]))
                for w in json.loads(cached_wb.read_text(encoding="utf-8"))
            ]
            if len(raw_bytes) > 256:
                out_mp3.write_bytes(raw_bytes)
                return raw_bytes, wb_list
        except Exception:
            pass

    last_exc: Exception | None = None
    backoff = [0.3, 0.8, 1.5, 2.5]
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary")
                words: list[WordTiming] = []
                audio_bytes = bytearray()
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        audio_bytes.extend(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        off_s = chunk["offset"] / 10_000_000.0
                        dur_s = chunk["duration"] / 10_000_000.0
                        words.append(WordTiming(start=off_s, end=off_s + max(0.06, dur_s), text=chunk["text"]))
                if not audio_bytes:
                    raise RuntimeError(f"Empty audio from {voice}")
                raw = bytes(audio_bytes)
                out_mp3.write_bytes(raw)
                try:
                    cached_mp3.write_bytes(raw)
                    cached_wb.write_text(
                        json.dumps([{"start": w.start, "end": w.end, "text": w.text} for w in words], ensure_ascii=False),
                        encoding="utf-8",
                    )
                except Exception:
                    pass
                return raw, words
            except Exception as exc:
                last_exc = exc
                if attempt < len(backoff):
                    await asyncio.sleep(backoff[attempt])
    assert last_exc is not None
    raise last_exc


def _synthesize_expressive_per_scene(
    ffmpeg_exe: str,
    ffprobe_exe: str | None,
    scenes: list[dict[str, Any]],
    fallback_chain: list[str],
    base_speed: float,
    natural_flow: bool,
    auto_sync_scenes: bool,
    work_dir: Path,
    consistent_voice: bool = True,
) -> tuple[Path, list[WordTiming], set[int], list[dict[str, Any]], float]:
    """Synthesize scenes with ONE strictly locked voice, uniform tone/loudness, and throttled concurrency."""
    import copy

    seg_dir = work_dir / "voice_beats"
    seg_dir.mkdir(parents=True, exist_ok=True)
    is_bn_voice = any(v.startswith("bn-") for v in fallback_chain)

    async def _run_with_voice(locked_voice: str):
        sem = asyncio.Semaphore(3)
        tasks = []
        meta = []
        for idx, sc in enumerate(scenes):
            txt = (sc.get("text") or "").strip()
            if not txt:
                meta.append((idx, sc, None, 0.0, "+0%", "+0Hz"))
                continue
            sc_is_bn = is_bn_voice or bool(re.search(r"[\u0980-\u09FF]", txt))
            if consistent_voice or not natural_flow:
                # Strict uniform steady rate & +0Hz pitch across every beat so voice never shifts mid-video
                rate = _format_rate(base_speed, 0)
                pitch = "+0Hz"
                pause_s = 0.14
            else:
                rate, pitch, pause_s = _energy_prosody(
                    str(sc.get("voiceEnergy") or "normal"),
                    base_speed,
                    is_bangla=sc_is_bn,
                )
            spoken_txt = _humanize_spoken_text(txt, is_bangla=sc_is_bn)
            mp3_path = seg_dir / f"beat_{idx:02d}.mp3"
            meta.append((idx, sc, mp3_path, pause_s, rate, pitch))
            tasks.append(_synth_clip_strict(spoken_txt, locked_voice, rate, pitch, mp3_path, sem))
        results = await asyncio.gather(*tasks) if tasks else []
        return meta, results

    # Pin ONE voice for ALL scenes; only fall back to the next voice across the WHOLE video if needed
    meta = []
    clip_results = []
    last_voice_exc: Exception | None = None
    for candidate_voice in fallback_chain:
        try:
            meta, clip_results = asyncio.run(_run_with_voice(candidate_voice))
            last_voice_exc = None
            break
        except Exception as exc:
            last_voice_exc = exc
    if last_voice_exc is not None:
        raise last_voice_exc

    sr = 44100
    decode_items = []
    res_cursor = 0
    for idx, sc, mp3_path, pause_s, _, _ in meta:
        if mp3_path is None:
            decode_items.append(None)
        else:
            decode_items.append((idx, *clip_results[res_cursor]))
            res_cursor += 1

    decoded_pcms: dict[int, tuple[np.ndarray, list[WordTiming]]] = {}
    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = {
            pool.submit(_decode_mp3_to_pcm16, item[1], ffmpeg_exe, seg_dir, item[0], sr): item
            for item in decode_items
            if item is not None
        }
        for fut, item in futs.items():
            idx_i, _, raw_words = item
            decoded_pcms[idx_i] = (fut.result(), raw_words)

    all_words: list[WordTiming] = []
    scene_breaks: set[int] = set()
    synced_scenes = copy.deepcopy(scenes)

    if not auto_sync_scenes and scenes:
        total_end = max(float(s.get("end", 0.0)) for s in scenes)
        full_dur = max(2.0, round(total_end, 3))
        total_samples = int(round(full_dur * sr))
        canvas = np.zeros((total_samples, 2), dtype="<i2")

        for idx, sc, mp3_path, _, _, _ in meta:
            if mp3_path is None or idx not in decoded_pcms:
                continue
            s0 = max(0.0, float(sc.get("start", 0.0)))
            s1 = max(s0 + 0.35, float(sc.get("end", s0 + 3.0)))
            slot_dur = max(0.35, s1 - s0)

            arr_raw, raw_words = decoded_pcms[idx]
            arr, trimmed_words = _trim_clip_silence(arr_raw, raw_words, sr=sr)
            aligned = _align_script_words(str(sc.get("text") or ""), trimmed_words)
            clip_dur = len(arr) / float(sr)
            scale_factor = 1.0

            if clip_dur > slot_dur - 0.04:
                scale_factor = min(1.85, max(1.0, clip_dur / max(0.3, slot_dur - 0.04)))
                in_wav = seg_dir / f"in_{idx:02d}.wav"
                fit_wav = seg_dir / f"fit_{idx:02d}.wav"
                with wave.open(str(in_wav), "wb") as wf:
                    wf.setnchannels(2)
                    wf.setsampwidth(2)
                    wf.setframerate(sr)
                    wf.writeframes(arr.tobytes())
                subprocess.run(
                    [
                        ffmpeg_exe, "-y", "-loglevel", "error", "-i", str(in_wav),
                        "-filter:a", f"atempo={scale_factor:.4f}", "-ac", "2", "-ar", str(sr), str(fit_wav),
                    ],
                    check=True,
                )
                with wave.open(str(fit_wav), "rb") as wf:
                    arr = np.frombuffer(wf.readframes(wf.getnframes()), dtype="<i2").reshape(-1, 2)

            max_samples = max(1, int(round((slot_dur - 0.02) * sr)))
            arr = arr[:max_samples]
            start_sample = min(total_samples - 1, int(round(s0 * sr)))
            end_sample = min(total_samples, start_sample + len(arr))
            if end_sample > start_sample:
                canvas[start_sample:end_sample] = arr[: end_sample - start_sample]

            scene_breaks.add(len(all_words))
            for wt in aligned:
                w_st = min(s1 - 0.05, s0 + wt.start / scale_factor)
                w_en = min(s1 - 0.02, max(w_st + 0.06, s0 + wt.end / scale_factor))
                all_words.append(WordTiming(start=round(w_st, 3), end=round(w_en, 3), text=wt.text))

        combined_wav = work_dir / "voice_manual_slots.wav"
        with wave.open(str(combined_wav), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(canvas.tobytes())
        return combined_wav, all_words, scene_breaks, synced_scenes, full_dur

    pcm_chunks: list[np.ndarray] = []
    pre_samples = int(0.12 * sr)
    pcm_chunks.append(np.zeros((pre_samples, 2), dtype="<i2"))
    cursor_s = 0.12

    for idx, sc, mp3_path, pause_s, _, _ in meta:
        scene_start = round(cursor_s if idx > 0 else 0.0, 3)
        if mp3_path is None or idx not in decoded_pcms:
            span = max(1.5, float(sc.get("end", 2.0)) - float(sc.get("start", 0.0)))
            pcm_chunks.append(np.zeros((int(round(span * sr)), 2), dtype="<i2"))
            cursor_s += span
            synced_scenes[idx]["start"] = scene_start
            synced_scenes[idx]["end"] = round(cursor_s, 3)
            continue

        arr_raw, raw_words = decoded_pcms[idx]
        arr, trimmed_words = _trim_clip_silence(arr_raw, raw_words, sr=sr)
        aligned = _align_script_words(str(sc.get("text") or ""), trimmed_words)

        # Level per-beat active RMS loudness so one scene never sounds softer or sharper than the next
        if len(arr) > 400:
            arr_f = arr.astype(np.float32) / 32768.0
            abs_v = np.abs(arr_f).max(axis=1)
            active = abs_v[abs_v > 0.015]
            if len(active) > 120:
                rms = float(np.sqrt(np.mean(active ** 2)))
                if rms > 0.01:
                    gain = min(2.2, max(0.5, 0.18 / rms))
                    arr = np.clip(arr_f * gain * 32767.0, -32767.0, 32767.0).astype("<i2")

        fade_len = min(380, max(1, len(arr) // 10))
        if fade_len > 8:
            ramp_in = np.linspace(0.0, 1.0, fade_len, dtype=np.float32)[:, None]
            ramp_out = np.linspace(1.0, 0.0, fade_len, dtype=np.float32)[:, None]
            arr[:fade_len] = (arr[:fade_len].astype(np.float32) * ramp_in).astype("<i2")
            arr[-fade_len:] = (arr[-fade_len:].astype(np.float32) * ramp_out).astype("<i2")
        clip_dur = len(arr) / float(sr)

        scene_breaks.add(len(all_words))
        for wt in aligned:
            all_words.append(
                WordTiming(
                    start=round(cursor_s + wt.start, 3),
                    end=round(cursor_s + wt.end, 3),
                    text=wt.text,
                )
            )

        pcm_chunks.append(arr)
        cursor_s += clip_dur

        tail_pause = 0.45 if idx == len(meta) - 1 else pause_s
        pcm_chunks.append(np.zeros((int(round(tail_pause * sr)), 2), dtype="<i2"))
        cursor_s += tail_pause

        synced_scenes[idx]["start"] = scene_start
        synced_scenes[idx]["end"] = round(cursor_s, 3)

    full_pcm = np.vstack(pcm_chunks)
    combined_wav = work_dir / "voice_expressive.wav"
    with wave.open(str(combined_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(full_pcm.tobytes())

    final_dur = round(len(full_pcm) / float(sr), 3)
    if synced_scenes:
        synced_scenes[-1]["end"] = final_dur
    return combined_wav, all_words, scene_breaks, synced_scenes, final_dur


def _extract_audio_envelopes(
    ffmpeg_exe: str,
    audio_path: Path,
    duration: float,
    tmp_dir: Path,
) -> tuple[list[float], list[float]]:
    samples: np.ndarray | None = None
    sr = 16000
    try:
        import av

        with av.open(str(audio_path)) as cont:
            streams = [s for s in cont.streams if s.type == "audio"]
            if streams:
                resampler = av.AudioResampler(format="flt", layout="mono", rate=sr)
                chunks = [rf.to_ndarray()[0] for f in cont.decode(streams[0]) for rf in resampler.resample(f)]
                chunks.extend(rf.to_ndarray()[0] for rf in resampler.resample(None))
                if chunks:
                    samples = np.concatenate(chunks).astype(np.float32, copy=False)
    except Exception:
        samples = None

    if samples is None:
        pcm_wav = tmp_dir / "envelope_16k.wav"
        cmd = [
            ffmpeg_exe, "-y", "-loglevel", "error", "-i", str(audio_path),
            "-ac", "1", "-ar", str(sr), "-c:a", "pcm_s16le", str(pcm_wav),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0 or not pcm_wav.is_file():
            n60 = max(60, int(round(duration * 60)))
            return [0.0] * n60, [0.1] * 180
        with wave.open(str(pcm_wav), "rb") as wf:
            raw = wf.readframes(wf.getnframes())
        samples = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0

    if len(samples) == 0:
        n60 = max(60, int(round(duration * 60)))
        return [0.0] * n60, [0.1] * 180

    n60 = max(1, int(round(duration * 60)))
    step = max(1, sr // 60)
    env: list[float] = []
    for i in range(n60):
        s0 = i * step
        s1 = min(len(samples), s0 + step)
        if s0 >= len(samples):
            env.append(0.0)
        else:
            rms = float(np.sqrt(np.mean(samples[s0:s1] ** 2)))
            env.append(round(min(1.0, rms * 3.8), 3))

    bars = 180
    chunk = max(1, len(samples) // bars)
    peaks: list[float] = []
    for b in range(bars):
        s0 = b * chunk
        s1 = min(len(samples), s0 + chunk)
        if s0 >= len(samples):
            peaks.append(0.05)
        else:
            pk = float(np.max(np.abs(samples[s0:s1])))
            peaks.append(round(min(1.0, pk * 1.15), 3))
    return env, peaks


def _sync_scenes_to_exact_words(
    scenes: list[dict[str, Any]],
    words: list[WordTiming],
    speech_end: float,
    outro_tail: float,
) -> tuple[list[dict[str, Any]], float]:
    """Align each scene's start/end accurately onto custom recorded audio word timings."""
    updated = [dict(s) for s in scenes]
    total_dur = round(max(speech_end + outro_tail, 4.0), 2)
    if not updated or not words:
        return updated, total_dur

    counts = [max(1, len((s.get("text") or "").split())) for s in updated]
    total_toks = sum(counts)
    n_words = len(words)

    w_cursor = 0
    for idx, (sc, cnt) in enumerate(zip(updated, counts)):
        if idx == 0:
            sc["start"] = 0.0
        else:
            w_idx = min(n_words - 1, w_cursor)
            prev_end = words[w_idx - 1].end if w_idx > 0 else 0.0
            boundary = max(updated[idx - 1]["start"] + 0.8, (prev_end + words[w_idx].start) * 0.5)
            sc["start"] = round(boundary, 2)
            updated[idx - 1]["end"] = sc["start"]
        share = max(1, int(round(n_words * (cnt / max(1, total_toks)))))
        w_cursor += share

    updated[-1]["end"] = round(max(updated[-1]["start"] + 1.2, total_dur), 2)
    total_dur = updated[-1]["end"]
    return updated, total_dur


def _build_even_words(scenes: list[dict[str, Any]]) -> tuple[list[WordTiming], list[dict[str, Any]]]:
    words: list[WordTiming] = []
    for scene in scenes:
        start = float(scene.get("start", 0.0))
        end = float(scene.get("end", start + 3.0))
        sents = scene.get("sentences") or split_sentences(scene.get("text", ""))
        if not sents:
            continue
        weights = [max(1, len(s)) for s in sents]
        wsum = sum(weights)
        span = max(0.5, end - start)
        cur = start
        for idx, (s, w) in enumerate(zip(sents, weights)):
            seg_len = span * (w / wsum)
            seg_end = end if idx == len(sents) - 1 else cur + seg_len
            toks = [t for t in s.split() if t.strip()]
            if toks:
                per_w = max(0.08, (seg_end - cur) / len(toks))
                for k, tk in enumerate(toks):
                    words.append(WordTiming(start=cur + k * per_w, end=cur + (k + 1) * per_w, text=tk))
            cur = seg_end
    return words, build_kinetic_caption_chunks(words)


def _read_audio_float32(path: Path, sr: int = 44100) -> np.ndarray:
    """Fast PyAV decode to stereo float32 [-1, 1] at `sr` Hz."""
    try:
        import av

        with av.open(str(path)) as cont:
            streams = [s for s in cont.streams if s.type == "audio"]
            if not streams:
                return np.zeros((0, 2), dtype=np.float32)
            resampler = av.AudioResampler(format="fltp", layout="stereo", rate=sr)
            chunks = [rf.to_ndarray().T for f in cont.decode(streams[0]) for rf in resampler.resample(f)]
            chunks.extend(rf.to_ndarray().T for rf in resampler.resample(None))
            if chunks:
                return np.concatenate(chunks, axis=0).astype(np.float32, copy=False)
    except Exception:
        pass
    if path.suffix.lower() == ".wav":
        with wave.open(str(path), "rb") as wf:
            ch = wf.getnchannels()
            raw = wf.readframes(wf.getnframes())
        arr = (np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0).reshape(-1, ch)
        if ch == 1:
            arr = np.repeat(arr, 2, axis=1)
        return arr[:, :2]
    return np.zeros((0, 2), dtype=np.float32)


def _get_cached_music_bed(preset: str, duration: float, sr: int = 44100) -> np.ndarray:
    """Generate/cache background music bed in 30s buckets so repeated previews take ~0.01s."""
    from music_engine import render_background_music_wav

    MUSIC_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    bucket_dur = max(30, int(((duration + 29.0) // 30) * 30))
    bed_path = MUSIC_CACHE_DIR / f"bed_{preset}_{bucket_dur}s.wav"
    if not bed_path.is_file():
        render_background_music_wav(preset, float(bucket_dur), bed_path, sr=sr)
    with wave.open(str(bed_path), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    arr = (np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0).reshape(-1, 2)
    need = int(round(duration * sr))
    if len(arr) >= need:
        out = arr[:need].copy()
    else:
        out = np.zeros((need, 2), dtype=np.float32)
        out[: len(arr)] = arr
    fade_out = min(len(out) // 4, int(0.85 * sr))
    if fade_out > 8:
        out[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)[:, None]
    return out


def mix_master_audio(
    ffmpeg_exe: str,
    voice_audio: Path | None,
    voice_delay_s: float,
    sfx_wav: Path | None,
    out_path: Path,
    duration: float,
    include_music: bool,
    master_voice: bool,
    cleanup_noise: bool = False,
    music_preset: str = "orbital_hans",
) -> None:
    """Fast natural vocal mastering (zero metallic comb-echo), sidechain ducking, and AAC encode (<0.5s)."""
    sr = 44100
    n_total = max(sr, int(round(duration * sr)))
    mix = np.zeros((n_total, 2), dtype=np.float32)
    voice_env = np.zeros(n_total, dtype=np.float32)
    has_voice = False

    if voice_audio is not None and voice_audio.is_file():
        if cleanup_noise:
            clean_wav = out_path.with_name("_cleaned_voice.wav")
            subprocess.run(
                [ffmpeg_exe, "-y", "-loglevel", "error", "-i", str(voice_audio), "-af", "highpass=f=82,afftdn=nf=-21", "-ac", "2", "-ar", str(sr), str(clean_wav)],
                check=False,
            )
            v_arr = _read_audio_float32(clean_wav if clean_wav.is_file() else voice_audio, sr=sr)
        else:
            v_arr = _read_audio_float32(voice_audio, sr=sr)

        if len(v_arr) > 0:
            has_voice = True
            if master_voice:
                sos_hp = butter(2, 82.0 / (0.5 * sr), btype="highpass", output="sos")
                v_arr = sosfilt(sos_hp, v_arr, axis=0).astype(np.float32)
                v_abs = np.abs(v_arr).max(axis=1)
                active = v_abs[v_abs > 0.018]
                if len(active) > 100:
                    rms = float(np.sqrt(np.mean(active ** 2)))
                    gain = min(2.6, 0.20 / max(1e-4, rms))
                    v_arr = v_arr * gain
                v_arr = np.tanh(v_arr * 1.05) * 0.92

            delay_n = max(0, int(round(voice_delay_s * sr)))
            end_n = min(n_total, delay_n + len(v_arr))
            if end_n > delay_n:
                seg = v_arr[: end_n - delay_n]
                mix[delay_n:end_n] += seg
                mono = np.abs(seg).mean(axis=1)
                win = int(0.14 * sr)
                if len(mono) > win:
                    kernel = np.ones(win, dtype=np.float32) / win
                    env = np.convolve(mono, kernel, mode="same")
                else:
                    env = mono
                voice_env[delay_n:end_n] = env

    if sfx_wav is not None and sfx_wav.is_file():
        s_arr = _read_audio_float32(sfx_wav, sr=sr)
        if len(s_arr) > 0:
            use_n = min(n_total, len(s_arr))
            mix[:use_n] += s_arr[:use_n] * 0.42

    if include_music:
        m_arr = _get_cached_music_bed(music_preset, duration, sr=sr)
        use_m = min(n_total, len(m_arr))
        if has_voice:
            duck = np.clip(1.0 - voice_env[:use_m] * 11.5, 0.24, 0.78)[:, None]
            mix[:use_m] += m_arr[:use_m] * duck * 0.85
        else:
            mix[:use_m] += m_arr[:use_m] * 0.55

    mix = np.clip(np.tanh(mix * 0.96) / 0.96, -0.97, 0.97)
    pcm16 = (mix * 32767.0).astype("<i2")
    tmp_mix_wav = out_path.with_name("_master_mix.wav")
    with wave.open(str(tmp_mix_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())

    res = subprocess.run(
        [ffmpeg_exe, "-y", "-loglevel", "error", "-i", str(tmp_mix_wav), "-c:a", "aac", "-b:a", "192k", str(out_path)],
        capture_output=True,
        text=True,
    )
    tmp_mix_wav.unlink(missing_ok=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg AAC encode failed: {res.stderr[-800:]}")


def prepare_audio_and_captions(
    project: dict[str, Any],
    work_dir: Path | str,
) -> NarrationResult:
    """Synthesize expressive per-beat voice OR Whisper-align uploaded recording + master audio."""
    work_dir = Path(work_dir)
    work_dir.mkdir(parents=True, exist_ok=True)
    ffmpeg_exe, ffprobe_exe = find_ffmpeg_pair()
    if not ffmpeg_exe:
        raise RuntimeError("FFmpeg executable not found on system.")

    scenes = [dict(s) for s in (project.get("scenes") or [])]
    script = " ".join((sc.get("text") or "").strip() for sc in scenes if (sc.get("text") or "").strip()).strip()
    if not script:
        script = (project.get("script") or "").strip()

    raw_voice = project.get("voice")
    voice = (raw_voice if isinstance(raw_voice, str) else "").strip()
    custom_voice_file = (project.get("custom_voice_path") or "").strip()
    speed = float(project.get("voice_speed", 1.0))
    natural_flow = bool(project.get("natural_flow", True))
    music_enabled = bool(project.get("music_enabled", True))
    music_preset = str(project.get("music_preset") or "orbital_hans")
    sfx_enabled = bool(project.get("sfx_enabled", True))
    master_voice = bool(project.get("voice_mastering", True))
    target_duration = float(project.get("duration", 45.0))
    if scenes:
        target_duration = max(target_duration, float(scenes[-1].get("end", target_duration)))

    from voice_clone_engine import resolve_voice_request, synthesize_with_local_clone

    is_local_clone, clone_profile_id = resolve_voice_request(raw_voice, project)

    # Path A1: User recorded / uploaded custom voice behind the video -> Whisper exact word sync!
    if (voice == "custom_upload" or custom_voice_file) and custom_voice_file and Path(custom_voice_file).is_file():
        from whisper_engine import transcribe_audio_with_words

        voice_src = Path(custom_voice_file)
        lang_hint = project.get("language")
        tx = transcribe_audio_with_words(voice_src, language_hint=lang_hint)
        raw_words = [WordTiming(start=w["start"], end=w["end"], text=w["text"]) for w in tx["words"]]
        pre_roll = 0.20
        outro_tail = 1.1
        voice_dur = probe_audio_duration(voice_src, ffprobe_exe) or float(tx.get("duration") or 10.0)
        shifted_words = [
            WordTiming(start=round(w.start + pre_roll, 3), end=round(w.end + pre_roll, 3), text=w.text)
            for w in raw_words
        ]
        speech_end = pre_roll + voice_dur
        if project.get("auto_sync_scenes", True):
            synced_scenes, final_duration = _sync_scenes_to_exact_words(scenes, shifted_words, speech_end, outro_tail)
        else:
            final_duration = max(target_duration, speech_end + outro_tail)
            synced_scenes = scenes

        chunks = build_kinetic_caption_chunks(shifted_words)
        sfx_events = build_sfx_events(synced_scenes) if sfx_enabled else []
        sfx_wav = render_sfx_wav(sfx_events, final_duration, work_dir / "sfx.wav") if sfx_events else None
        audio_out = work_dir / "final_audio.m4a"
        mix_master_audio(
            ffmpeg_exe=ffmpeg_exe,
            voice_audio=voice_src,
            voice_delay_s=pre_roll,
            sfx_wav=sfx_wav,
            out_path=audio_out,
            duration=final_duration,
            include_music=music_enabled,
            master_voice=master_voice,
            cleanup_noise=True,
            music_preset=music_preset,
        )
        env, peaks = _extract_audio_envelopes(ffmpeg_exe, audio_out, final_duration, work_dir)
        return NarrationResult(
            audio_path=audio_out,
            voice_only_path=voice_src,
            duration=final_duration,
            words=shifted_words,
            caption_chunks=chunks,
            envelope_60hz=env,
            waveform_peaks=peaks,
            sfx_events=sfx_events,
            synced_scenes=synced_scenes,
            tts_used=True,
            tts_error=None,
        )

    # Path A2: Silent mode
    if not script or voice.lower() == "silent":
        words, chunks = _build_even_words(scenes)
        sfx_events = build_sfx_events(scenes) if sfx_enabled else []
        audio_out = work_dir / "final_audio.m4a"
        mix_master_audio(
            ffmpeg_exe=ffmpeg_exe,
            voice_audio=None,
            voice_delay_s=0.0,
            sfx_wav=render_sfx_wav(sfx_events, target_duration, work_dir / "sfx.wav") if sfx_events else None,
            out_path=audio_out,
            duration=target_duration,
            include_music=music_enabled,
            master_voice=False,
            music_preset=music_preset,
        )
        env, peaks = _extract_audio_envelopes(ffmpeg_exe, audio_out, target_duration, work_dir)
        return NarrationResult(
            audio_path=audio_out,
            voice_only_path=None,
            duration=target_duration,
            words=words,
            caption_chunks=chunks,
            envelope_60hz=env,
            waveform_peaks=peaks,
            sfx_events=sfx_events,
            synced_scenes=scenes,
            tts_used=False,
            tts_error=None if voice.lower() == "silent" else "No narration text provided.",
        )

    # Path A2b: Local consented voice cloning (EN: Coqui XTTS v2, BN: FreeVC24 + automatic Edge-TTS fallback)
    if is_local_clone and script:
        sr = 44100
        seg_dir = work_dir / "clone_beats"
        seg_dir.mkdir(parents=True, exist_ok=True)
        auto_sync = bool(project.get("auto_sync_scenes", True))
        simulate_fail = bool(project.get("_simulate_clone_failure", False))
        synced_scenes = [dict(s) for s in scenes]
        pcm_chunks: list[np.ndarray] = [np.zeros((int(0.12 * sr), 2), dtype="<i2")]
        cursor_s = 0.12
        all_words: list[WordTiming] = []
        scene_breaks: set[int] = set()
        fallback_used_any = False
        fallback_reasons: list[str] = []
        attributions: list[str] = []
        used_providers: list[str] = []

        for idx, sc in enumerate(scenes):
            txt = (sc.get("text") or "").strip()
            scene_start = round(cursor_s if idx > 0 else 0.0, 3)
            if not txt:
                span = max(1.5, float(sc.get("end", 2.0)) - float(sc.get("start", 0.0)))
                pcm_chunks.append(np.zeros((int(round(span * sr)), 2), dtype="<i2"))
                cursor_s += span
                synced_scenes[idx]["start"] = scene_start
                synced_scenes[idx]["end"] = round(cursor_s, 3)
                continue

            sc_lang = "bangla" if (project.get("language") == "bangla" or re.search(r"[\u0980-\u09FF]", txt)) else "english"
            beat_wav = seg_dir / f"beat_{idx:02d}.wav"
            syn_res = synthesize_with_local_clone(
                _humanize_spoken_text(txt, is_bangla=(sc_lang == "bangla")),
                language=sc_lang,
                profile_id=clone_profile_id,
                out_wav=beat_wav,
                speed=speed,
                allow_fallback=True,
                simulate_failure=simulate_fail,
            )
            if syn_res.get("fallback_used"):
                fallback_used_any = True
                if syn_res.get("fallback_reason"):
                    fallback_reasons.append(str(syn_res["fallback_reason"]))
            if syn_res.get("attribution"):
                attributions.append(str(syn_res["attribution"]))
            if syn_res.get("provider"):
                used_providers.append(str(syn_res["provider"]))

            dec_wav = seg_dir / f"dec_{idx:02d}.wav"
            subprocess.run(
                [ffmpeg_exe, "-y", "-loglevel", "error", "-i", str(beat_wav), "-ac", "2", "-ar", str(sr), "-c:a", "pcm_s16le", str(dec_wav)],
                check=True,
            )
            with wave.open(str(dec_wav), "rb") as wf:
                arr_raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype="<i2").reshape(-1, 2).copy()

            raw_words = [
                WordTiming(start=float(w["start"]), end=float(w["end"]), text=str(w["text"]))
                for w in (syn_res.get("words") or [])
            ]
            if not raw_words:
                toks = [t for t in txt.split() if t.strip()]
                dur_w = max(0.3, len(arr_raw) / float(sr))
                per_w = max(0.08, dur_w / max(1, len(toks)))
                raw_words = [WordTiming(start=round(k * per_w, 3), end=round((k + 1) * per_w, 3), text=tk) for k, tk in enumerate(toks)]

            arr, trimmed_words = _trim_clip_silence(arr_raw, raw_words, sr=sr)
            aligned = _align_script_words(txt, trimmed_words)
            if len(arr) > 400:
                arr_f = arr.astype(np.float32) / 32768.0
                abs_v = np.abs(arr_f).max(axis=1)
                active = abs_v[abs_v > 0.015]
                if len(active) > 120:
                    rms = float(np.sqrt(np.mean(active ** 2)))
                    if rms > 0.01:
                        gain = min(2.2, max(0.5, 0.18 / rms))
                        arr = np.clip(arr_f * gain * 32767.0, -32767.0, 32767.0).astype("<i2")

            fade_len = min(380, max(1, len(arr) // 10))
            if fade_len > 8:
                ramp_in = np.linspace(0.0, 1.0, fade_len, dtype=np.float32)[:, None]
                ramp_out = np.linspace(1.0, 0.0, fade_len, dtype=np.float32)[:, None]
                arr[:fade_len] = (arr[:fade_len].astype(np.float32) * ramp_in).astype("<i2")
                arr[-fade_len:] = (arr[-fade_len:].astype(np.float32) * ramp_out).astype("<i2")

            clip_dur = len(arr) / float(sr)
            scene_breaks.add(len(all_words))
            for wt in aligned:
                all_words.append(
                    WordTiming(start=round(cursor_s + wt.start, 3), end=round(cursor_s + wt.end, 3), text=wt.text)
                )
            pcm_chunks.append(arr)
            cursor_s += clip_dur

            pause_s = 0.25 if idx == len(scenes) - 1 else 0.16
            pcm_chunks.append(np.zeros((max(1, int(round(pause_s * sr))), 2), dtype="<i2"))
            cursor_s += pause_s

            if auto_sync:
                synced_scenes[idx]["start"] = scene_start
                synced_scenes[idx]["end"] = round(cursor_s, 3)

        outro_tail = 0.90
        pcm_chunks.append(np.zeros((int(round(outro_tail * sr)), 2), dtype="<i2"))
        final_duration = round(cursor_s + outro_tail, 2)
        if auto_sync and synced_scenes:
            synced_scenes[-1]["end"] = final_duration

        combined_wav = work_dir / "voice_cloned_continuous.wav"
        all_pcm = np.concatenate(pcm_chunks, axis=0)
        with wave.open(str(combined_wav), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(all_pcm.tobytes())

        chunks = build_kinetic_caption_chunks(all_words, hard_breaks=scene_breaks)
        sfx_events = build_sfx_events(synced_scenes) if sfx_enabled else []
        sfx_wav = render_sfx_wav(sfx_events, final_duration, work_dir / "sfx.wav") if sfx_events else None
        audio_out = work_dir / "final_audio.m4a"
        mix_master_audio(
            ffmpeg_exe=ffmpeg_exe,
            voice_audio=combined_wav,
            voice_delay_s=0.0,
            sfx_wav=sfx_wav,
            out_path=audio_out,
            duration=final_duration,
            include_music=music_enabled,
            master_voice=master_voice,
            music_preset=music_preset,
        )
        env, peaks = _extract_audio_envelopes(ffmpeg_exe, audio_out, final_duration, work_dir)
        fb_msg = fallback_reasons[0] if fallback_reasons else None
        attr_str = attributions[0] if attributions else ("Edge-TTS Fallback" if fallback_used_any else "AI cloned voice (Kazi, mit Einwilligung)")
        prov_str = used_providers[0] if used_providers else ("edge_tts_fallback" if fallback_used_any else "local_clone")
        project["voice_attribution"] = attr_str
        return NarrationResult(
            audio_path=audio_out,
            voice_only_path=combined_wav,
            duration=final_duration,
            words=all_words,
            caption_chunks=chunks,
            envelope_60hz=env,
            waveform_peaks=peaks,
            sfx_events=sfx_events,
            synced_scenes=synced_scenes,
            tts_used=True,
            tts_error=fb_msg,
            fallback_used=fallback_used_any,
            fallback_reason=fb_msg,
            voice_provider=prov_str,
            voice_attribution=attr_str,
        )

    # Path A3: Expressive Per-Beat Edge-TTS Flow with natural breath pauses & exact 0.000s scene alignment
    eff_voice = voice if (voice and voice != "custom_upload") else "en-US-AndrewMultilingualNeural"
    is_bn = eff_voice.startswith("bn-") or project.get("language") == "bangla"
    fallback_chain = (
        [eff_voice, "bn-BD-PradeepNeural", "bn-BD-NabanitaNeural"]
        if is_bn
        else [eff_voice, "en-US-BrianMultilingualNeural", "en-US-AvaNeural", "en-US-GuyNeural"]
    )
    if is_bn and eff_voice.startswith("bn-IN-"):
        # Enforce pure Bangladeshi Bangla voices instead of Kolkata/IN voices
        fallback_chain = ["bn-BD-PradeepNeural", "bn-BD-NabanitaNeural"]
    # Deduplicate keeping order
    fallback_chain = list(dict.fromkeys(fallback_chain))

    try:
        auto_sync = bool(project.get("auto_sync_scenes", True))
        consistent_voice = bool(project.get("consistent_voice", True))
        combined_wav, shifted_words, scene_breaks, synced_scenes, final_duration = _synthesize_expressive_per_scene(
            ffmpeg_exe=ffmpeg_exe,
            ffprobe_exe=ffprobe_exe,
            scenes=scenes,
            fallback_chain=fallback_chain,
            base_speed=speed,
            natural_flow=natural_flow,
            auto_sync_scenes=auto_sync,
            work_dir=work_dir,
            consistent_voice=consistent_voice,
        )
    except Exception as exc:
        words, chunks = _build_even_words(scenes)
        sfx_events = build_sfx_events(scenes) if sfx_enabled else []
        audio_out = work_dir / "final_audio.m4a"
        mix_master_audio(
            ffmpeg_exe=ffmpeg_exe,
            voice_audio=None,
            voice_delay_s=0.0,
            sfx_wav=render_sfx_wav(sfx_events, target_duration, work_dir / "sfx.wav") if sfx_events else None,
            out_path=audio_out,
            duration=target_duration,
            include_music=music_enabled,
            master_voice=False,
            music_preset=music_preset,
        )
        env, peaks = _extract_audio_envelopes(ffmpeg_exe, audio_out, target_duration, work_dir)
        return NarrationResult(
            audio_path=audio_out,
            voice_only_path=None,
            duration=target_duration,
            words=words,
            caption_chunks=chunks,
            envelope_60hz=env,
            waveform_peaks=peaks,
            sfx_events=sfx_events,
            synced_scenes=scenes,
            tts_used=False,
            tts_error=f"edge-tts failed ({type(exc).__name__}: {exc}). Fallback evenly timed audio.",
        )

    chunks = build_kinetic_caption_chunks(shifted_words, hard_breaks=scene_breaks)
    sfx_events = build_sfx_events(synced_scenes) if sfx_enabled else []
    sfx_wav = render_sfx_wav(sfx_events, final_duration, work_dir / "sfx.wav") if sfx_events else None

    audio_out = work_dir / "final_audio.m4a"
    mix_master_audio(
        ffmpeg_exe=ffmpeg_exe,
        voice_audio=combined_wav,
        voice_delay_s=0.0,
        sfx_wav=sfx_wav,
        out_path=audio_out,
        duration=final_duration,
        include_music=music_enabled,
        master_voice=master_voice,
        music_preset=music_preset,
    )
    env, peaks = _extract_audio_envelopes(ffmpeg_exe, audio_out, final_duration, work_dir)
    return NarrationResult(
        audio_path=audio_out,
        voice_only_path=combined_wav,
        duration=final_duration,
        words=shifted_words,
        caption_chunks=chunks,
        envelope_60hz=env,
        waveform_peaks=peaks,
        sfx_events=sfx_events,
        synced_scenes=synced_scenes,
        tts_used=True,
        tts_error=None,
    )
