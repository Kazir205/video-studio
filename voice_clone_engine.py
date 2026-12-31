"""Consent-gated local free voice-cloning engine (Coqui XTTS v2 / FreeVC24 + quality gate + Edge-TTS fallback)."""

from __future__ import annotations

import asyncio
import copy
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import uuid
import wave
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np

from bin_utils import BASE_DIR, find_ffmpeg_pair

VOICES_DIR = BASE_DIR / "voices"
PROFILES_FILE = VOICES_DIR / "profiles.json"
CLONE_CACHE_DIR = BASE_DIR / ".voice_clone_cache"
CLONE_MODELS_DIR = BASE_DIR / ".clone_models"
CLONE_VENV_PYTHON = BASE_DIR / ".venv_clone" / "Scripts" / "python.exe"
CLONE_WORKER_SCRIPT = BASE_DIR / "_clone_worker.py"

REQUIRED_CONSENT_STATEMENT = "Dies ist meine eigene Stimme und ich stimme dem Klonen zu"
ATTRIBUTION_KAZI = "AI cloned voice (Kazi, mit Einwilligung)"
ATTRIBUTION_TEST = "AI cloned voice (Tech Test Placeholder — NOT Kazi)"
ATTRIBUTION_FALLBACK = "Edge-TTS Fallback (Neutral Voice)"

MIN_DURATION_SEC = 3.0
RECOMMENDED_DURATION_SEC = 30.0


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _safe_id(name: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", (name or "").strip().lower()).strip("_")
    return slug[:36] or f"kazi_voice_{uuid.uuid4().hex[:6]}"


def _probe_audio_stream(src: Path, ffprobe_exe: str | None) -> dict[str, Any]:
    if not ffprobe_exe or not src.is_file():
        return {}
    res = subprocess.run(
        [
            ffprobe_exe,
            "-v",
            "error",
            "-print_format",
            "json",
            "-show_format",
            "-show_streams",
            str(src),
        ],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        return {}
    try:
        info = json.loads(res.stdout)
        a_stream = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), None)
        fmt_info = info.get("format", {})
        if not a_stream:
            return {}
        return {
            "sample_rate": int(a_stream.get("sample_rate") or 0),
            "channels": int(a_stream.get("channels") or 1),
            "codec": str(a_stream.get("codec_name") or ""),
            "duration": float(fmt_info.get("duration") or a_stream.get("duration") or 0.0),
        }
    except Exception:
        return {}


def _convert_to_wav(src: Path, dest_wav: Path, *, sr: int = 22050, denoise: bool = False) -> None:
    ffmpeg_exe, _ = find_ffmpeg_pair()
    if not ffmpeg_exe:
        raise RuntimeError("FFmpeg not found for audio conversion.")
    cmd = [ffmpeg_exe, "-y", "-loglevel", "error", "-i", str(src)]
    if denoise:
        cmd.extend(["-af", "highpass=f=75,afftdn=nf=-20,loudnorm=I=-16:TP=-1.5:LRA=11"])
    cmd.extend(["-ac", "1", "-ar", str(sr), "-c:a", "pcm_s16le", str(dest_wav)])
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not dest_wav.is_file():
        raise RuntimeError(f"Audio decode failed ({src.name}): {res.stderr[-400:]}")


def analyze_voice_sample(raw_audio_path: Path) -> dict[str, Any]:
    """Validate uploaded/recorded audio (WAV/MP3/WebM/M4A/OGG) for duration, SNR, clipping, silence & sample rate."""
    if not raw_audio_path.is_file():
        raise FileNotFoundError(f"Voice sample not found: {raw_audio_path}")

    ffmpeg_exe, ffprobe_exe = find_ffmpeg_pair()
    if not ffmpeg_exe:
        raise RuntimeError("FFmpeg is required to inspect voice samples.")

    stream_info = _probe_audio_stream(raw_audio_path, ffprobe_exe)
    orig_sr = int(stream_info.get("sample_rate") or 0)

    with tempfile.TemporaryDirectory(prefix="dl_vcheck_") as tmp_dir:
        wav_path = Path(tmp_dir) / "norm_22k.wav"
        _convert_to_wav(raw_audio_path, wav_path, sr=22050, denoise=False)
        with wave.open(str(wav_path), "rb") as wf:
            n_frames = wf.getnframes()
            sr = wf.getframerate()
            pcm = np.frombuffer(wf.readframes(n_frames), dtype="<i2").astype(np.float32) / 32768.0

    dur = float(len(pcm) / max(1, sr))
    eff_sr = orig_sr or sr
    if len(pcm) < sr:
        return {
            "usable": False,
            "quality_tier": "poor",
            "duration_sec": round(dur, 2),
            "sample_rate_hz": eff_sr,
            "rms_db": -90.0,
            "noise_floor_db": -90.0,
            "snr_db": 0.0,
            "peak_amplitude": 0.0,
            "clipping_ratio": 0.0,
            "silence_ratio": 1.0,
            "warnings": [],
            "errors": ["Aufnahme ist zu kurz (< 1 Sekunde). Mindestens 30–60 Sekunden klares Sprechen empfohlen."],
        }

    abs_p = np.abs(pcm)
    peak = float(np.max(abs_p))
    clipping_ratio = float(np.mean(abs_p >= 0.985))

    # Frame RMS over 30ms windows
    hop = max(1, int(0.03 * sr))
    n_win = max(1, len(pcm) // hop)
    frames = pcm[: n_win * hop].reshape(n_win, hop)
    frame_rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    frame_db = 20.0 * np.log10(frame_rms + 1e-9)

    active_mask = frame_db > -42.0
    silence_ratio = float(1.0 - np.mean(active_mask))
    active_rms = float(np.sqrt(np.mean((frame_rms[active_mask]) ** 2))) if np.any(active_mask) else float(np.sqrt(np.mean(frame_rms ** 2)))
    rms_db = float(20.0 * np.log10(active_rms + 1e-9))

    noise_floor_rms = float(np.percentile(frame_rms, 15))
    noise_floor_db = float(20.0 * np.log10(noise_floor_rms + 1e-9))
    snr_db = max(0.0, float(rms_db - noise_floor_db))

    errors: list[str] = []
    warnings: list[str] = []

    if dur < MIN_DURATION_SEC:
        errors.append(f"Sample ist zu kurz ({dur:.1f}s). Mindestens {MIN_DURATION_SEC:.0f}s benötigt (ideal 30–180s).")
    elif dur < 20.0:
        warnings.append(f"Relativ kurz ({dur:.1f}s). Für natürliches Klonen empfehlen wir 30–60 Sekunden (ideal 2–3 Min.).")

    if rms_db < -44.0 or silence_ratio > 0.92:
        errors.append("Kaum hörbare Sprache erkannt (zu leise oder fast nur Stille).")
    elif rms_db < -32.0:
        warnings.append(f"Aufnahme ist etwas leise ({rms_db:.1f} dBFS) — wird automatisch normalisiert, aber näher ans Mikro sprechen ist besser.")

    if clipping_ratio > 0.08:
        errors.append(f"Starkes Übersteuern/Clipping ({clipping_ratio * 100:.1f}% Spitzen) — bitte neu aufnehmen mit etwas Abstand.")
    elif clipping_ratio > 0.004:
        warnings.append(f"Leichtes Clipping ({clipping_ratio * 100:.2f}%) — Mikrofon-Gain leicht senken.")

    if not errors and snr_db < 12.0:
        warnings.append(f"Hintergrundrauschen oder Hall hoch (SNR ~ {snr_db:.1f} dB) — ruhigerer Raum liefert deutlich bessere Ergebnisse.")

    if eff_sr and eff_sr < 16000:
        warnings.append(f"Geringe Sample-Rate ({eff_sr} Hz) — optimal ist WAV 22.05–44.1 kHz Mono.")

    if silence_ratio > 0.65 and not errors:
        warnings.append(f"Hoher Pausenanteil ({silence_ratio * 100:.0f}% Stille) — flüssiges Vorlesen hilft.")

    usable = len(errors) == 0
    if not usable:
        tier = "poor"
    elif len(warnings) == 0 and dur >= 25.0 and snr_db >= 20.0:
        tier = "excellent"
    elif len(warnings) <= 1 and dur >= 10.0:
        tier = "good"
    else:
        tier = "usable_with_warnings"

    return {
        "usable": usable,
        "quality_tier": tier,
        "duration_sec": round(dur, 2),
        "sample_rate_hz": eff_sr,
        "rms_db": round(rms_db, 1),
        "noise_floor_db": round(noise_floor_db, 1),
        "snr_db": round(snr_db, 1),
        "peak_amplitude": round(peak, 3),
        "clipping_ratio": round(clipping_ratio, 4),
        "silence_ratio": round(silence_ratio, 3),
        "warnings": warnings,
        "errors": errors,
    }


def _load_profiles_raw() -> list[dict[str, Any]]:
    VOICES_DIR.mkdir(parents=True, exist_ok=True)
    if PROFILES_FILE.is_file():
        try:
            data = json.loads(PROFILES_FILE.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return [p for p in data if isinstance(p, dict) and p.get("profile_id")]
        except Exception:
            pass
    return []


def _save_profiles_raw(items: list[dict[str, Any]]) -> None:
    VOICES_DIR.mkdir(parents=True, exist_ok=True)
    PROFILES_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")


def list_voice_profiles() -> list[dict[str, Any]]:
    """Return all saved consented local voice profiles with reference availability checked."""
    profiles = _load_profiles_raw()
    out: list[dict[str, Any]] = []
    for p in profiles:
        entry = copy.deepcopy(p)
        wav = Path(str(entry.get("sample_wav") or ""))
        entry["sample_ready"] = wav.is_file() and wav.stat().st_size > 1000
        entry.setdefault("attribution", ATTRIBUTION_TEST if entry.get("is_test_sample") else ATTRIBUTION_KAZI)
        out.append(entry)
    return out


def get_voice_profile(profile_id: str | None) -> dict[str, Any] | None:
    profiles = list_voice_profiles()
    if not profiles:
        return None
    if profile_id and profile_id not in ("default", "auto"):
        for p in profiles:
            if p["profile_id"] == profile_id:
                return p
        return None
    for p in profiles:
        if p.get("is_default"):
            return p
    return profiles[0]


def create_voice_profile(
    raw_audio_path: Path,
    *,
    name: str,
    consent_confirmed: bool,
    consent_statement: str = REQUIRED_CONSENT_STATEMENT,
    set_default: bool = True,
    is_test_sample: bool = False,
    original_filename: str = "",
) -> dict[str, Any]:
    """Validate consent + sample quality and persist Kazi's own local voice profile."""
    if not consent_confirmed:
        raise PermissionError(
            f"Einwilligung erforderlich: Bitte bestätigen Sie ausdrücklich '{REQUIRED_CONSENT_STATEMENT}'. "
            "Fremde Stimmen dürfen nicht geklont werden."
        )

    clean_name = (name or "").strip() or ("Tech Test Voice (Placeholder)" if is_test_sample else "Kazi Own Voice")
    quality = analyze_voice_sample(raw_audio_path)
    if not quality["usable"]:
        raise ValueError("Stimmprobe ungeeignet: " + " ".join(quality["errors"]))

    pid = _safe_id(clean_name)
    existing_ids = {p["profile_id"] for p in _load_profiles_raw()}
    if pid in existing_ids:
        pid = f"{pid}_{uuid.uuid4().hex[:4]}"

    prof_dir = VOICES_DIR / pid
    prof_dir.mkdir(parents=True, exist_ok=True)
    ref_wav = prof_dir / "reference.wav"
    ref_clean_wav = prof_dir / "reference_clean.wav"
    _convert_to_wav(raw_audio_path, ref_wav, sr=22050, denoise=False)
    _convert_to_wav(raw_audio_path, ref_clean_wav, sr=22050, denoise=True)

    profiles = _load_profiles_raw()
    make_default = bool(set_default or not profiles)
    if make_default:
        for p in profiles:
            p["is_default"] = False

    profile: dict[str, Any] = {
        "profile_id": pid,
        "name": clean_name,
        "owner": "Tech-Test-Placeholder" if is_test_sample else "Kazi",
        "is_test_sample": bool(is_test_sample),
        "is_default": make_default,
        "consent_confirmed": True,
        "consent_statement": consent_statement or REQUIRED_CONSENT_STATEMENT,
        "consent_timestamp": _now_iso(),
        "attribution": ATTRIBUTION_TEST if is_test_sample else ATTRIBUTION_KAZI,
        "original_filename": original_filename or raw_audio_path.name,
        "sample_wav": str(ref_clean_wav if ref_clean_wav.is_file() else ref_wav),
        "sample_raw_wav": str(ref_wav),
        "sample_url": f"/media/voices/{pid}/{(ref_clean_wav if ref_clean_wav.is_file() else ref_wav).name}",
        "quality": quality,
        "model_engine": "Coqui XTTS v2 (EN) + FreeVC24 (BN) · CPU Local",
        "created_at": _now_iso(),
    }
    profiles.insert(0, profile)
    _save_profiles_raw(profiles)
    return {**profile, "sample_ready": True}


def set_default_voice_profile(profile_id: str) -> dict[str, Any]:
    profiles = _load_profiles_raw()
    target = None
    for p in profiles:
        is_target = p["profile_id"] == profile_id
        p["is_default"] = is_target
        if is_target:
            target = p
    if not target:
        raise ValueError(f"Voice profile '{profile_id}' not found.")
    _save_profiles_raw(profiles)
    return target


def delete_voice_profile(profile_id: str) -> bool:
    profiles = _load_profiles_raw()
    kept = [p for p in profiles if p["profile_id"] != profile_id]
    if len(kept) == len(profiles):
        return False
    if kept and not any(p.get("is_default") for p in kept):
        kept[0]["is_default"] = True
    _save_profiles_raw(kept)
    shutil.rmtree(VOICES_DIR / profile_id, ignore_errors=True)
    return True


_CACHED_STATUS: dict[str, Any] | None = None


def clone_engine_status() -> dict[str, Any]:
    """Check whether isolated `.venv_clone` with PyTorch + Coqui TTS is operational."""
    global _CACHED_STATUS
    if _CACHED_STATUS is not None:
        return copy.deepcopy(_CACHED_STATUS)
    available = False
    detail = "Local clone runtime (.venv_clone) not installed yet."
    if CLONE_VENV_PYTHON.is_file() and CLONE_WORKER_SCRIPT.is_file():
        env = dict(os.environ)
        env["TTS_HOME"] = str(CLONE_MODELS_DIR)
        try:
            res = subprocess.run(
                [str(CLONE_VENV_PYTHON), str(CLONE_WORKER_SCRIPT), "--mode", "check"],
                capture_output=True,
                text=True,
                timeout=45,
                env=env,
            )
            if res.returncode == 0 and "OK " in res.stdout:
                available = True
                detail = res.stdout.strip().splitlines()[-1]
            else:
                detail = (res.stderr or res.stdout or "Worker check failed").strip()[-300:]
        except Exception as exc:
            detail = f"Check error: {exc}"

    out = {
        "local_model_available": available,
        "detail": detail,
        "venv_python": str(CLONE_VENV_PYTHON),
        "models_dir": str(CLONE_MODELS_DIR),
        "fallback_en": "en-US-AndrewMultilingualNeural",
        "fallback_bn": "bn-BD-PradeepNeural",
        "attribution_label": ATTRIBUTION_KAZI,
        "consent_statement": REQUIRED_CONSENT_STATEMENT,
    }
    if available:
        _CACHED_STATUS = out
    return copy.deepcopy(out)


def _synth_edge_fallback_wav(text: str, language: str, out_wav: Path, speed: float = 1.0) -> tuple[str, list[dict[str, Any]]]:
    import time
    import edge_tts

    voice_chain = (
        ["bn-BD-PradeepNeural", "bn-BD-NabanitaNeural"]
        if language == "bangla"
        else ["en-US-AndrewMultilingualNeural", "en-US-BrianMultilingualNeural", "en-US-GuyNeural", "en-US-AvaNeural"]
    )
    pct = int(round((float(speed) - 1.0) * 100.0))
    rate = f"{pct:+d}%"
    tmp_mp3 = out_wav.with_suffix(".edge.mp3")
    last_exc: Exception | None = None

    for cand_voice in voice_chain:
        for attempt, wait_s in enumerate((0.25, 0.7, 1.4)):
            words: list[dict[str, Any]] = []

            async def _go(v_id: str = cand_voice) -> bytes:
                comm = edge_tts.Communicate(text, voice=v_id, rate=rate, boundary="WordBoundary")
                buf = bytearray()
                async for ch in comm.stream():
                    if ch["type"] == "audio":
                        buf.extend(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        st = ch["offset"] / 10_000_000.0
                        dur = ch["duration"] / 10_000_000.0
                        words.append({"start": round(st, 3), "end": round(st + max(0.06, dur), 3), "text": ch["text"]})
                return bytes(buf)

            try:
                raw = asyncio.run(_go())
                if not raw:
                    raise RuntimeError(f"Empty audio from {cand_voice}")
                tmp_mp3.write_bytes(raw)
                _convert_to_wav(tmp_mp3, out_wav, sr=24000, denoise=False)
                tmp_mp3.unlink(missing_ok=True)
                return cand_voice, words
            except Exception as exc:
                last_exc = exc
                if attempt < 2:
                    time.sleep(wait_s)

    # Last-resort Windows local System.Speech offline fallback (zero cloud requirement)
    if language != "bangla":
        try:
            ps_script = (
                "Add-Type -AssemblyName System.Speech; "
                "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
                f"$s.SetOutputToWaveFile('{str(out_wav).replace(chr(39), chr(39)*2)}'); "
                f"$s.Speak('{text.replace(chr(39), chr(39)*2)}'); "
                "$s.Dispose()"
            )
            subprocess.run(["powershell", "-NoProfile", "-Command", ps_script], capture_output=True, text=True, timeout=20, check=True)
            if out_wav.is_file() and out_wav.stat().st_size > 1000:
                toks = [t for t in text.split() if t.strip()]
                return "Windows-SAPI-Local", [{"start": round(i * 0.35, 3), "end": round((i + 1) * 0.35, 3), "text": t} for i, t in enumerate(toks)]
        except Exception:
            pass

    raise RuntimeError(f"All Edge-TTS fallback voices failed: {last_exc}")


def _extract_word_timings_whisper(wav_path: Path, language: str) -> list[dict[str, Any]]:
    try:
        from whisper_engine import transcribe_audio_with_words

        tx = transcribe_audio_with_words(wav_path, language_hint=language)
        return tx.get("words") or []
    except Exception:
        return []


def resolve_voice_request(voice_field: Any, project: dict[str, Any] | None = None) -> tuple[bool, str | None]:
    """Return (is_local_clone, profile_id) from string ('local_clone:<id>') or dict ({provider, profile_id})."""
    if isinstance(voice_field, dict):
        prov = str(voice_field.get("provider") or "").strip().lower()
        if prov == "local_clone":
            pid = str(voice_field.get("profile_id") or "").strip() or None
            return True, pid
        return False, None
    v_str = str(voice_field or "").strip()
    if v_str.startswith("local_clone:"):
        return True, v_str.split(":", 1)[1].strip() or None
    if v_str == "local_clone":
        pid = str((project or {}).get("voice_profile_id") or "").strip() or None
        return True, pid
    return False, None


def synthesize_with_local_clone(
    text: str,
    *,
    language: str = "english",
    profile_id: str | None = None,
    out_wav: Path,
    speed: float = 1.0,
    allow_fallback: bool = True,
    simulate_failure: bool = False,
) -> dict[str, Any]:
    """Synthesize EN (Coqui XTTS v2) or BN (Edge-TTS + Coqui FreeVC24) using Kazi's consented voice, with Edge-TTS fallback."""
    clean_text = (text or "").strip()
    if not clean_text:
        raise ValueError("Narration text is empty.")

    lang_norm = "bangla" if (language == "bangla" or re.search(r"[\u0980-\u09FF]", clean_text)) else "english"
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    CLONE_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    CLONE_MODELS_DIR.mkdir(parents=True, exist_ok=True)

    profile = get_voice_profile(profile_id)
    fallback_reason = ""
    if simulate_failure:
        fallback_reason = "Simulierter Modell-Fehler für Fallback-Verifikation."
    elif not profile or not profile.get("sample_ready"):
        fallback_reason = "Kein aktives Stimm-Profil gefunden — automatischer Fallback auf Edge-TTS."
    elif not profile.get("consent_confirmed"):
        fallback_reason = "Stimm-Profil hat keine gültige Einwilligung — automatischer Fallback auf Edge-TTS."
    elif not (CLONE_VENV_PYTHON.is_file() and CLONE_WORKER_SCRIPT.is_file()):
        fallback_reason = "Lokale Coqui Voice-Clone Runtime (.venv_clone) nicht verfügbar — Fallback auf Edge-TTS."

    if fallback_reason:
        if not allow_fallback:
            raise RuntimeError(fallback_reason)
        fb_voice, fb_words = _synth_edge_fallback_wav(clean_text, lang_norm, out_wav, speed=speed)
        return {
            "ok": True,
            "wav_path": str(out_wav),
            "provider": "edge_tts_fallback",
            "model": fb_voice,
            "language": lang_norm,
            "profile_id": profile["profile_id"] if profile else None,
            "profile_name": profile["name"] if profile else None,
            "fallback_used": True,
            "fallback_reason": fallback_reason,
            "fallback_voice": fb_voice,
            "attribution": f"Edge-TTS Fallback ({fb_voice})",
            "words": fb_words,
        }

    assert profile is not None
    speaker_wav = Path(str(profile["sample_wav"]))
    cache_key = hashlib.sha1(
        f"vc1|{profile['profile_id']}|{speaker_wav.stat().st_mtime_ns}|{lang_norm}|{speed:.2f}|{clean_text}".encode("utf-8")
    ).hexdigest()[:18]
    cached_wav = CLONE_CACHE_DIR / f"vc_{cache_key}.wav"
    cached_words_json = CLONE_CACHE_DIR / f"vc_{cache_key}.words.json"

    model_used = "Coqui XTTS v2" if lang_norm == "english" else "bn-BD-PradeepNeural -> Coqui FreeVC24"
    env = dict(os.environ)
    env["TTS_HOME"] = str(CLONE_MODELS_DIR)
    env["TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD"] = "1"
    env["COQUI_TOS_AGREED"] = "1"

    try:
        if cached_wav.is_file() and cached_wav.stat().st_size > 1500 and cached_words_json.is_file():
            shutil.copyfile(cached_wav, out_wav)
            words = json.loads(cached_words_json.read_text(encoding="utf-8"))
        elif lang_norm == "english":
            res = subprocess.run(
                [
                    str(CLONE_VENV_PYTHON),
                    str(CLONE_WORKER_SCRIPT),
                    "--mode",
                    "xtts",
                    "--text",
                    clean_text,
                    "--lang",
                    "en",
                    "--speaker-wav",
                    str(speaker_wav),
                    "--out-wav",
                    str(cached_wav),
                    "--speed",
                    f"{speed:.2f}",
                ],
                capture_output=True,
                text=True,
                timeout=240,
                env=env,
            )
            if res.returncode != 0 or not cached_wav.is_file() or cached_wav.stat().st_size < 1500:
                raise RuntimeError((res.stderr or res.stdout or "XTTS failed")[-400:])
            words = _extract_word_timings_whisper(cached_wav, "english")
            cached_words_json.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
            shutil.copyfile(cached_wav, out_wav)
        else:
            # Bangla: authentic Bangladeshi Edge-TTS base utterance + Coqui FreeVC24 timbre transfer
            with tempfile.TemporaryDirectory(prefix="dl_freevc_") as tmp_dir:
                src_bn_wav = Path(tmp_dir) / "bn_src.wav"
                _, fb_words = _synth_edge_fallback_wav(clean_text, "bangla", src_bn_wav, speed=speed)
                conv_wav = Path(tmp_dir) / "bn_conv.wav"
                res = subprocess.run(
                    [
                        str(CLONE_VENV_PYTHON),
                        str(CLONE_WORKER_SCRIPT),
                        "--mode",
                        "freevc",
                        "--source-wav",
                        str(src_bn_wav),
                        "--speaker-wav",
                        str(speaker_wav),
                        "--out-wav",
                        str(conv_wav),
                    ],
                    capture_output=True,
                    text=True,
                    timeout=240,
                    env=env,
                )
                if res.returncode != 0 or not conv_wav.is_file() or conv_wav.stat().st_size < 1500:
                    raise RuntimeError((res.stderr or res.stdout or "FreeVC failed")[-400:])
                _convert_to_wav(conv_wav, cached_wav, sr=24000, denoise=False)
                words = fb_words
                cached_words_json.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
                shutil.copyfile(cached_wav, out_wav)

        return {
            "ok": True,
            "wav_path": str(out_wav),
            "provider": "local_clone",
            "model": model_used,
            "language": lang_norm,
            "profile_id": profile["profile_id"],
            "profile_name": profile["name"],
            "is_test_sample": bool(profile.get("is_test_sample")),
            "fallback_used": False,
            "fallback_reason": "",
            "fallback_voice": "",
            "attribution": profile.get("attribution") or ATTRIBUTION_KAZI,
            "words": words,
        }
    except Exception as exc:
        cached_wav.unlink(missing_ok=True)
        cached_words_json.unlink(missing_ok=True)
        if not allow_fallback:
            raise RuntimeError(f"Local voice cloning failed ({exc})") from exc
        fb_voice, fb_words = _synth_edge_fallback_wav(clean_text, lang_norm, out_wav, speed=speed)
        return {
            "ok": True,
            "wav_path": str(out_wav),
            "provider": "edge_tts_fallback",
            "model": fb_voice,
            "language": lang_norm,
            "profile_id": profile["profile_id"],
            "profile_name": profile["name"],
            "fallback_used": True,
            "fallback_reason": f"Lokales Voice-Clone Modell fehlgeschlagen ({type(exc).__name__}: {str(exc)[:180]}). Automatisches Edge-TTS Fallback genutzt.",
            "fallback_voice": fb_voice,
            "attribution": f"Edge-TTS Fallback ({fb_voice})",
            "words": fb_words,
        }
