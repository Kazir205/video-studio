"""Local free faster-whisper speech-to-word-timestamp transcription (Bangla + English, cached & PyAV-accelerated)."""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import tempfile
import threading
import wave
from pathlib import Path
from typing import Any

import numpy as np

from bin_utils import BASE_DIR, MODELS_DIR, find_ffmpeg_pair

os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

WHISPER_CACHE_DIR = BASE_DIR / ".whisper_cache"
_MODEL_LOCK = threading.Lock()
_LOADED_MODEL: Any = None
_LOADED_NAME: str | None = None


def get_whisper_model(model_size: str = "small") -> Any:
    """Lazy-load CTranslate2 faster-whisper model onto local models/whisper/ cache."""
    global _LOADED_MODEL, _LOADED_NAME
    with _MODEL_LOCK:
        if _LOADED_MODEL is not None and _LOADED_NAME == model_size:
            return _LOADED_MODEL
        from faster_whisper import WhisperModel

        cache_dir = MODELS_DIR / "whisper"
        cache_dir.mkdir(parents=True, exist_ok=True)
        threads = max(4, os.cpu_count() or 4)
        model = WhisperModel(
            model_size,
            device="cpu",
            compute_type="int8",
            cpu_threads=threads,
            num_workers=2,
            download_root=str(cache_dir),
        )
        _LOADED_MODEL = model
        _LOADED_NAME = model_size
        return model


def _decode_audio_16k_mono(media_path: Path) -> np.ndarray:
    """Decode any audio/video container to 16kHz mono float32 PCM via PyAV in-memory (FFmpeg fallback)."""
    try:
        import av

        with av.open(str(media_path)) as container:
            audio_streams = [s for s in container.streams if s.type == "audio"]
            if not audio_streams:
                return np.zeros(0, dtype=np.float32)
            resampler = av.AudioResampler(format="flt", layout="mono", rate=16000)
            chunks: list[np.ndarray] = []
            for frame in container.decode(audio_streams[0]):
                for rf in resampler.resample(frame):
                    arr = rf.to_ndarray()
                    if arr.ndim == 2:
                        chunks.append(arr[0].astype(np.float32, copy=False))
                    else:
                        chunks.append(arr.astype(np.float32, copy=False))
            for rf in resampler.resample(None):
                arr = rf.to_ndarray()
                if arr.ndim == 2:
                    chunks.append(arr[0].astype(np.float32, copy=False))
                else:
                    chunks.append(arr.astype(np.float32, copy=False))
            if chunks:
                return np.concatenate(chunks)
    except Exception:
        pass

    ffmpeg_exe, _ = find_ffmpeg_pair()
    if not ffmpeg_exe:
        raise RuntimeError("FFmpeg not found for Whisper audio decoding.")
    with tempfile.TemporaryDirectory(prefix="dl_wdec_") as td:
        wav_path = Path(td) / "whisper_16k.wav"
        cmd = [
            ffmpeg_exe,
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(media_path),
            "-vn",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-c:a",
            "pcm_s16le",
            str(wav_path),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0 or not wav_path.is_file():
            raise RuntimeError(f"FFmpeg audio decode failed: {res.stderr[-400:]}")
        with wave.open(str(wav_path), "rb") as wf:
            pcm = wf.readframes(wf.getnframes())
    return np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768.0


def _media_fingerprint(path: Path, lang_arg: str | None, model_size: str) -> str:
    st = path.stat()
    h = hashlib.sha1()
    h.update(f"{st.st_size}:{st.st_mtime_ns}:{lang_arg or 'auto'}:{model_size}".encode("utf-8"))
    with path.open("rb") as fh:
        h.update(fh.read(65536))
        if st.st_size > 65536:
            fh.seek(max(0, st.st_size - 65536))
            h.update(fh.read(65536))
    return h.hexdigest()[:20]


def transcribe_audio_with_words(
    audio_or_video_path: Path | str,
    language_hint: str | None = None,
    model_size: str = "small",
) -> dict[str, Any]:
    """Transcribe English or Bangla speech with exact per-word start/end timestamps (cached)."""
    path = Path(audio_or_video_path)
    if not path.is_file():
        raise FileNotFoundError(f"Audio/video source not found: {path}")

    lang_arg = None
    if language_hint in ("bn", "bangla"):
        lang_arg = "bn"
    elif language_hint in ("en", "english"):
        lang_arg = "en"

    # Use tiny model automatically only if explicitly requested; default 'small' preserves strong Bangla accuracy
    eff_model = model_size if model_size in ("tiny", "base", "small", "medium") else "small"

    WHISPER_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_key = _media_fingerprint(path, lang_arg, eff_model)
    cache_file = WHISPER_CACHE_DIR / f"tx_{cache_key}.json"
    if cache_file.is_file():
        try:
            cached = json.loads(cache_file.read_text(encoding="utf-8"))
            if isinstance(cached, dict) and isinstance(cached.get("words"), list):
                return cached
        except Exception:
            pass

    audio_arr = _decode_audio_16k_mono(path)
    if len(audio_arr) == 0:
        return {
            "language": "bangla" if lang_arg == "bn" else "english",
            "language_code": lang_arg or "en",
            "language_probability": 1.0,
            "duration": 0.0,
            "text": "",
            "words": [],
            "sentences": [],
        }

    model = get_whisper_model(model_size=eff_model)
    beam = 2 if lang_arg == "bn" else 1
    segments_iter, info = model.transcribe(
        audio_arr,
        language=lang_arg,
        word_timestamps=True,
        vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 280},
        beam_size=beam,
        best_of=1,
        condition_on_previous_text=False,
    )

    words: list[dict[str, Any]] = []
    sentences: list[dict[str, Any]] = []
    full_parts: list[str] = []

    for seg in segments_iter:
        seg_text = (seg.text or "").strip()
        if not seg_text:
            continue
        full_parts.append(seg_text)
        seg_words: list[dict[str, Any]] = []
        for w in (seg.words or []):
            wt = (w.word or "").strip()
            if not wt:
                continue
            item = {
                "start": round(float(w.start), 3),
                "end": round(max(float(w.start) + 0.06, float(w.end)), 3),
                "text": wt,
                "probability": round(float(getattr(w, "probability", 1.0)), 3),
            }
            words.append(item)
            seg_words.append(item)
        sentences.append(
            {
                "start": round(float(seg.start), 3),
                "end": round(max(float(seg.start) + 0.12, float(seg.end)), 3),
                "text": seg_text,
                "words": seg_words,
            }
        )

    detected_code = getattr(info, "language", None) or lang_arg or "en"
    detected_lang = "bangla" if detected_code == "bn" else "english"

    result = {
        "language": detected_lang,
        "language_code": detected_code,
        "language_probability": round(float(getattr(info, "language_probability", 1.0)), 3),
        "duration": round(float(getattr(info, "duration", 0.0)), 3),
        "text": " ".join(full_parts).strip(),
        "words": words,
        "sentences": sentences,
    }
    try:
        cache_file.write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
        old_files = sorted(WHISPER_CACHE_DIR.glob("tx_*.json"), key=lambda p: p.stat().st_mtime)
        for old in old_files[:-80]:
            old.unlink(missing_ok=True)
    except Exception:
        pass
    return result
