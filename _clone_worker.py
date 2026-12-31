"""Isolated Coqui TTS / Voice-Conversion worker executed inside `.venv_clone` on CPU."""

from __future__ import annotations

import argparse
import os
import sys
import warnings

# PyTorch 2.6+ defaults torch.load(weights_only=True), which rejects Coqui config pickles.
os.environ.setdefault("TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD", "1")
os.environ.setdefault("COQUI_TOS_AGREED", "1")

warnings.filterwarnings("ignore")


def _safe_torch_patch() -> None:
    import torch

    orig_load = torch.load

    def _patched_load(*args, **kwargs):
        kwargs.setdefault("weights_only", False)
        return orig_load(*args, **kwargs)

    torch.load = _patched_load  # type: ignore[assignment]


def _ensure_torchaudio_soundfile() -> None:
    """Provide lightweight soundfile fallback if torchaudio 2.11+ complains about torchcodec on Windows CPU."""
    try:
        import soundfile as sf
        import torch
        import torchaudio

        orig_load = torchaudio.load

        def _sf_load(uri, *args, **kwargs):
            try:
                data, sr = sf.read(str(uri), dtype="float32", always_2d=True)
                tensor = torch.from_numpy(data.T.copy())
                return tensor, int(sr)
            except Exception:
                return orig_load(uri, *args, **kwargs)

        torchaudio.load = _sf_load  # type: ignore[assignment]
    except Exception:
        pass


def main() -> int:
    parser = argparse.ArgumentParser(description="Coqui local XTTS v2 / FreeVC24 CPU worker")
    parser.add_argument("--mode", choices=["check", "xtts", "freevc"], required=True)
    parser.add_argument("--text", type=str, default="")
    parser.add_argument("--lang", type=str, default="en")
    parser.add_argument("--speaker-wav", type=str, default="")
    parser.add_argument("--source-wav", type=str, default="")
    parser.add_argument("--out-wav", type=str, default="")
    parser.add_argument("--speed", type=float, default=1.0)
    args = parser.parse_args()

    if args.mode == "check":
        import torch
        import TTS

        print(f"OK torch={torch.__version__} coqui_tts={TTS.__version__}")
        return 0

    _safe_torch_patch()
    _ensure_torchaudio_soundfile()

    import numpy as np
    import soundfile as sf
    import torch
    from TTS.api import TTS

    torch.set_num_threads(max(2, min(6, (os.cpu_count() or 4) - 1)))

    if args.mode == "xtts":
        if not args.text.strip() or not args.speaker_wav or not args.out_wav:
            print("ERROR: --text, --speaker-wav, and --out-wav are required for xtts", file=sys.stderr)
            return 2
        tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2", progress_bar=False).to("cpu")
        wav = tts.tts(
            text=args.text.strip(),
            speaker_wav=args.speaker_wav,
            language=(args.lang or "en").lower(),
            speed=max(0.7, min(1.35, float(args.speed))),
        )
        arr = np.asarray(wav, dtype=np.float32)
        sr = int(getattr(getattr(tts, "synthesizer", None), "output_sample_rate", 24000) or 24000)
        sf.write(args.out_wav, arr, sr, subtype="PCM_16")
        print(f"XTTS_OK:{args.out_wav}:{sr}:{len(arr)}")
        return 0

    if args.mode == "freevc":
        if not args.source_wav or not args.speaker_wav or not args.out_wav:
            print("ERROR: --source-wav, --speaker-wav, and --out-wav are required for freevc", file=sys.stderr)
            return 2
        vc = TTS("voice_conversion_models/multilingual/vctk/freevc24", progress_bar=False).to("cpu")
        vc.voice_conversion_to_file(
            source_wav=args.source_wav,
            target_wav=args.speaker_wav,
            file_path=args.out_wav,
        )
        print(f"FREEVC_OK:{args.out_wav}")
        return 0

    return 1


if __name__ == "__main__":
    raise SystemExit(main())
