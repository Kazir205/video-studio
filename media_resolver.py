"""Free zero-API-key visual media resolver & local cache for LLM Blueprint imageQuery & URLs."""

from __future__ import annotations

import hashlib
import io
import json
import re
import textwrap
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageFont

from bin_utils import FONTS_DIR, UPLOADS_DIR

HEADERS = {
    "User-Agent": "DokkhoLabVideoStudio/2.0 (https://localhost; educational-motion-tool)",
    "Accept": "application/json, image/*",
}


def _safe_cache_stem(raw_key: str) -> str:
    h = hashlib.sha1(raw_key.encode("utf-8", errors="ignore")).hexdigest()[:16]
    return f"mcache_{h}"


def _verify_and_save_image(raw_bytes: bytes, dest_jpg: Path, max_dim: int = 1280) -> bool:
    try:
        im = Image.open(io.BytesIO(raw_bytes))
        if im.width < 180 or im.height < 140:
            return False
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGB")
        if im.mode == "RGBA":
            bg = Image.new("RGB", im.size, (11, 15, 20))
            bg.paste(im, mask=im.split()[3])
            im = bg
        if max(im.width, im.height) > max_dim:
            im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        dest_jpg.parent.mkdir(parents=True, exist_ok=True)
        im.save(dest_jpg, format="JPEG", quality=88, optimize=True)
        return dest_jpg.is_file() and dest_jpg.stat().st_size > 2048
    except Exception:
        return False


def _fetch_bytes(url: str, timeout: float = 6.5) -> bytes | None:
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status >= 400:
                return None
            data = resp.read(8 * 1024 * 1024)
            return data if len(data) > 1024 else None
    except Exception:
        return None


def _search_wikipedia_image(query: str) -> bytes | None:
    """Fallback free visual search via English Wikipedia pageimages API (no API key needed)."""
    clean_q = " ".join(query.strip().split()[:6])
    if not clean_q:
        return None
    attempts = [clean_q]
    words = clean_q.split()
    if len(words) > 2:
        attempts.append(" ".join(words[:2]))
    for q_try in attempts:
        params = urllib.parse.urlencode(
            {
                "action": "query",
                "generator": "search",
                "gsrsearch": q_try,
                "gsrlimit": "5",
                "prop": "pageimages",
                "piprop": "thumbnail",
                "pithumbsize": "960",
                "format": "json",
            }
        )
        raw = _fetch_bytes(f"https://en.wikipedia.org/w/api.php?{params}", timeout=5.5)
        if not raw:
            continue
        try:
            payload = json.loads(raw.decode("utf-8"))
            pages = (payload.get("query") or {}).get("pages") or {}
            ranked = sorted(pages.values(), key=lambda item: int(item.get("index") or 99))
            for pg in ranked:
                thumb = pg.get("thumbnail") or {}
                src_url = str(thumb.get("source") or "")
                tw = int(thumb.get("width") or 0)
                th = int(thumb.get("height") or 0)
                if not src_url or tw < 260 or th < 180:
                    continue
                img_bytes = _fetch_bytes(src_url, timeout=6.0)
                if img_bytes:
                    return img_bytes
        except Exception:
            continue
    return None


def _search_wikimedia_image(query: str) -> bytes | None:
    """Query public Wikimedia Commons image search API (no API key needed)."""
    clean_q = " ".join(query.strip().split()[:6])
    if not clean_q:
        return None
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrsearch": f"{clean_q} filetype:bitmap",
            "gsrlimit": "6",
            "prop": "imageinfo",
            "iiprop": "url|mime|dimensions",
            "iiurlwidth": "1080",
            "format": "json",
        }
    )
    api_url = f"https://commons.wikimedia.org/w/api.php?{params}"
    raw = _fetch_bytes(api_url, timeout=6.0)
    if not raw:
        return _search_wikipedia_image(query)
    try:
        payload = json.loads(raw.decode("utf-8"))
        pages = (payload.get("query") or {}).get("pages") or {}
        for _, pg in pages.items():
            infos = pg.get("imageinfo") or []
            if not infos:
                continue
            info = infos[0]
            mime = str(info.get("mime") or "")
            if mime not in ("image/jpeg", "image/png", "image/webp"):
                continue
            w = int(info.get("width") or 0)
            h = int(info.get("height") or 0)
            if w < 420 or h < 280:
                continue
            img_url = str(info.get("thumburl") or info.get("url") or "")
            if not img_url:
                continue
            img_bytes = _fetch_bytes(img_url, timeout=6.5)
            if img_bytes:
                return img_bytes
    except Exception:
        return _search_wikipedia_image(query)
    return _search_wikipedia_image(query)


def _parse_hex(hex_str: str, fallback: tuple[int, int, int]) -> tuple[int, int, int]:
    h = (hex_str or "").strip().lstrip("#")
    if len(h) == 6:
        try:
            return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        except ValueError:
            pass
    return fallback


def generate_stylized_visual_card(
    query: str,
    dest_png: Path,
    bg_hex: str = "#0B0F14",
    accent_hex: str = "#FF6B1A",
    text_hex: str = "#F7F5F0",
) -> Path:
    """Crisp 1080x720 clean vector ambient backdrop (free of overlapping center typography)."""
    w, h = 1080, 720
    bg = _parse_hex(bg_hex, (11, 15, 20))
    acc = _parse_hex(accent_hex, (255, 107, 26))
    _fg = _parse_hex(text_hex, (247, 245, 240))

    im = Image.new("RGB", (w, h), bg)
    draw = ImageDraw.Draw(im)

    # Soft ambient gradient halos + sparse dot grid (keeps foreground card captions completely legible)
    soft_acc = (
        int(bg[0] * 0.72 + acc[0] * 0.28),
        int(bg[1] * 0.72 + acc[1] * 0.28),
        int(bg[2] * 0.72 + acc[2] * 0.28),
    )
    draw.ellipse((w - 460, -140, w + 180, 500), fill=soft_acc)
    draw.ellipse((-220, h - 420, 380, h + 180), fill=soft_acc)

    for gx in range(56, w, 72):
        for gy in range(56, h, 72):
            draw.ellipse((gx - 2, gy - 2, gx + 2, gy + 2), fill=acc if (gx + gy) % 144 == 0 else (76, 86, 106))

    cx, cy = int(w * 0.76), int(h * 0.34)
    for radius, width_px in [(175, 3), (120, 2)]:
        draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), outline=acc, width=width_px)

    draw.rounded_rectangle((36, 36, w - 36, h - 36), radius=30, outline=acc, width=2)
    dest_png.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest_png, format="PNG")
    return dest_png


def resolve_scene_media(
    image_query: str = "",
    media_src: str = "",
    bg_hex: str = "#0B0F14",
    accent_hex: str = "#FF6B1A",
    text_hex: str = "#F7F5F0",
    allow_network: bool = True,
) -> str:
    """Return a clean local `/media/uploads/...` asset path ONLY when an actual image is fetched or uploaded."""
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    src = (media_src or "").strip()
    query = (image_query or "").strip()

    # Preserve already-local uploaded assets or cached fetched photographs; drop legacy synthetic placeholder cards
    if src.startswith("/media/uploads/"):
        fname = Path(src).name
        cand = UPLOADS_DIR / fname
        if re.match(r"^mcache_[a-f0-9]+\.png$", fname, flags=re.IGNORECASE):
            cand.unlink(missing_ok=True)
            src = ""
        elif cand.is_file():
            return src

    # Try explicit external URL first if provided
    if src.startswith("http://") or src.startswith("https://"):
        stem = _safe_cache_stem(src)
        cached_jpg = UPLOADS_DIR / f"{stem}.jpg"
        if cached_jpg.is_file():
            return f"/media/uploads/{cached_jpg.name}"
        if allow_network:
            raw = _fetch_bytes(src, timeout=6.5)
            if raw and _verify_and_save_image(raw, cached_jpg):
                return f"/media/uploads/{cached_jpg.name}"

    if not query:
        return ""

    q_stem = _safe_cache_stem(f"q::{query}::{accent_hex}::{bg_hex}")
    cached_q_jpg = UPLOADS_DIR / f"{q_stem}.jpg"
    stale_q_png = UPLOADS_DIR / f"{q_stem}.png"
    if stale_q_png.is_file():
        stale_q_png.unlink(missing_ok=True)
    if cached_q_jpg.is_file():
        return f"/media/uploads/{cached_q_jpg.name}"

    if allow_network:
        raw_wiki = _search_wikimedia_image(query)
        if raw_wiki and _verify_and_save_image(raw_wiki, cached_q_jpg):
            return f"/media/uploads/{cached_q_jpg.name}"

    # No real image fetched: omit popup asset cleanly instead of generating a radar-ring text card
    return ""


def resolve_project_media(project: dict[str, Any], allow_network: bool = True) -> dict[str, Any]:
    """Resolve imageQuery / external mediaSrc concurrently across all scenes in an imported LLM JSON."""
    scenes = project.get("scenes") or []
    style = project.get("style") or {}
    bg_hex = str(style.get("bg_color") or "#0B0F14")
    accent_hex = str(style.get("accent_color") or "#FF6B1A")
    text_hex = str(style.get("text_color") or "#F7F5F0")

    tasks: list[tuple[int, str, str]] = []
    for idx, sc in enumerate(scenes):
        data = sc.get("data") or {}
        iq = str(data.get("imageQuery") or "").strip()
        ms = str(data.get("mediaSrc") or "").strip()
        if ms and re.search(r"/mcache_[a-f0-9]+\.png(?:[?#].*)?$", ms, flags=re.IGNORECASE):
            data.pop("mediaSrc", None)
            ms = ""
        if iq or ms:
            tasks.append((idx, iq, ms))

    if not tasks:
        return project

    def _work(item: tuple[int, str, str]) -> tuple[int, str]:
        i, iq, ms = item
        resolved = resolve_scene_media(
            image_query=iq,
            media_src=ms,
            bg_hex=bg_hex,
            accent_hex=accent_hex,
            text_hex=text_hex,
            allow_network=allow_network,
        )
        return i, resolved

    with ThreadPoolExecutor(max_workers=4) as pool:
        for idx, local_url in pool.map(_work, tasks):
            scenes[idx].setdefault("data", {})
            if local_url:
                scenes[idx]["data"]["mediaSrc"] = local_url
            else:
                scenes[idx]["data"].pop("mediaSrc", None)

    return project
