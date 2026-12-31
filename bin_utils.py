"""Utilities for locating FFmpeg/FFprobe/Chromium/Node binaries and ensuring local studio assets."""

from __future__ import annotations

import os
import shutil
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
STUDIO_DIR = BASE_DIR / "studio"
STATIC_STUDIO_DIR = BASE_DIR / "static" / "studio"
FONTS_DIR = BASE_DIR / "fonts"
OUTPUT_DIR = BASE_DIR / "output"
PROJECTS_DIR = BASE_DIR / "projects"
PRESETS_DIR = BASE_DIR / "presets"
SAMPLES_DIR = BASE_DIR / "samples"
THEMES_DIR = BASE_DIR / "themes"
UPLOADS_DIR = BASE_DIR / "uploads"
VOICES_DIR = BASE_DIR / "voices"
MODELS_DIR = BASE_DIR / "models"
ASSETS_SFX_DIR = BASE_DIR / "assets" / "sfx"

FONT_URLS: dict[str, list[str]] = {
    "PlusJakartaSans-Variable.ttf": [
        "https://github.com/google/fonts/raw/main/ofl/plusjakartasans/PlusJakartaSans%5Bwght%5D.ttf",
    ],
    "Inter-Variable.ttf": [
        "https://github.com/google/fonts/raw/main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf",
    ],
    "JetBrainsMono-Variable.ttf": [
        "https://github.com/google/fonts/raw/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf",
    ],
    "HindSiliguri-Regular.ttf": [
        "https://github.com/google/fonts/raw/main/ofl/hindsiliguri/HindSiliguri-Regular.ttf",
    ],
    "HindSiliguri-SemiBold.ttf": [
        "https://github.com/google/fonts/raw/main/ofl/hindsiliguri/HindSiliguri-SemiBold.ttf",
    ],
    "HindSiliguri-Bold.ttf": [
        "https://github.com/google/fonts/raw/main/ofl/hindsiliguri/HindSiliguri-Bold.ttf",
    ],
    "NotoSansBengali-Regular.ttf": [
        "https://github.com/notofonts/notofonts.github.io/raw/main/fonts/NotoSansBengali/hinted/ttf/NotoSansBengali-Regular.ttf",
    ],
    "NotoSansBengali-Bold.ttf": [
        "https://github.com/notofonts/notofonts.github.io/raw/main/fonts/NotoSansBengali/hinted/ttf/NotoSansBengali-Bold.ttf",
    ],
}

SEGMENTER_MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/"
    "selfie_segmenter.tflite"
)


def find_ffmpeg_pair() -> tuple[str | None, str | None]:
    """Find usable ffmpeg and ffprobe executables supporting libx264, aac, and sidechaincompress."""
    env_ffmpeg = os.environ.get("FFMPEG_PATH")
    env_ffprobe = os.environ.get("FFPROBE_PATH")
    if env_ffmpeg and Path(env_ffmpeg).is_file():
        return env_ffmpeg, env_ffprobe if (env_ffprobe and Path(env_ffprobe).is_file()) else None

    path_ffmpeg = shutil.which("ffmpeg")
    path_ffprobe = shutil.which("ffprobe")
    if path_ffmpeg and path_ffprobe:
        return path_ffmpeg, path_ffprobe

    local_app = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData/Local"))
    candidate_dirs = [
        BASE_DIR / "bin",
        *sorted((local_app / "hermes/tools").glob("ffmpeg-*/bin"), reverse=True),
        *sorted((local_app / "Microsoft/WinGet/Packages").glob("Gyan.FFmpeg*/**/bin")),
        Path("C:/ffmpeg/bin"),
        Path("C:/Program Files/ffmpeg/bin"),
    ]
    for folder in candidate_dirs:
        ff = folder / ("ffmpeg.exe" if os.name == "nt" else "ffmpeg")
        fp = folder / ("ffprobe.exe" if os.name == "nt" else "ffprobe")
        if ff.is_file():
            return str(ff), str(fp) if fp.is_file() else path_ffprobe

    return path_ffmpeg, path_ffprobe


def find_chromium_executable() -> str | None:
    """Locate a local Chromium/Chrome binary for Remotion headless rendering."""
    env_chrome = os.environ.get("CHROMIUM_PATH") or os.environ.get("REMOTION_CHROME_EXECUTABLE")
    if env_chrome and Path(env_chrome).is_file():
        return env_chrome

    local_app = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData/Local"))
    candidates = [
        *sorted((local_app / "ms-playwright").glob("chromium-*/chrome-win*/chrome.exe"), reverse=True),
        *sorted((local_app / "ms-playwright").glob("chromium_headless_shell-*/chrome-headless-shell-win*/chrome-headless-shell.exe"), reverse=True),
        *sorted((local_app / "hermes/tools").glob("chromium-*/chrome-win*/chrome.exe"), reverse=True),
        Path("C:/Program Files/Google/Chrome/Application/chrome.exe"),
        Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"),
    ]
    for cand in candidates:
        if cand.is_file():
            return str(cand)
    return None


def find_node_executable() -> str:
    """Locate Node.js binary."""
    env_node = os.environ.get("NODE_PATH_EXE")
    if env_node and Path(env_node).is_file():
        return env_node
    which_node = shutil.which("node")
    if which_node:
        return which_node
    pf_node = Path("C:/Program Files/nodejs/node.exe")
    if pf_node.is_file():
        return str(pf_node)
    raise RuntimeError("Node.js executable not found.")


def _is_valid_ttf(path: Path) -> bool:
    if not path.is_file() or path.stat().st_size < 20_000:
        return False
    header = path.read_bytes()[:4]
    return header in (b"\x00\x01\x00\x00", b"OTTO", b"true", b"ttcf")


def ensure_fonts() -> dict[str, Path]:
    """Ensure local Inter, Plus Jakarta Sans, JetBrains Mono, Hind Siliguri, and Noto Bengali fonts exist."""
    FONTS_DIR.mkdir(parents=True, exist_ok=True)
    result: dict[str, Path] = {}
    for filename, urls in FONT_URLS.items():
        target = FONTS_DIR / filename
        if not _is_valid_ttf(target):
            for url in urls:
                try:
                    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                    with urllib.request.urlopen(req, timeout=25) as resp:
                        target.write_bytes(resp.read())
                    if _is_valid_ttf(target):
                        break
                    target.unlink(missing_ok=True)
                except Exception:
                    pass
        if target.is_file():
            result[filename] = target
    return result


def ensure_segmenter_model() -> Path:
    """Ensure MediaPipe selfie_segmenter float16 TFLite model exists locally."""
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    target = MODELS_DIR / "selfie_segmenter.tflite"
    if not target.is_file() or target.stat().st_size < 100_000:
        req = urllib.request.Request(SEGMENTER_MODEL_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            target.write_bytes(resp.read())
    return target


def ensure_directories() -> None:
    for d in (FONTS_DIR, OUTPUT_DIR, PROJECTS_DIR, PRESETS_DIR, SAMPLES_DIR, THEMES_DIR, UPLOADS_DIR, VOICES_DIR, MODELS_DIR, ASSETS_SFX_DIR):
        d.mkdir(parents=True, exist_ok=True)
