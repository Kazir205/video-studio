# Code Video Studio Pro (60fps Interactive Engine)

Complete 60fps Canvas2D + `edge-tts` (`WordBoundary` + Studio Mastering) + FFmpeg vertical/landscape/square motion-graphics generator and interactive multi-track NLE video editor. Zero paid APIs, zero AI video generation.

## What's Inside
- **60fps Subpixel Motion Engine** ([static/engine.js](file:///c:/dev/mab-briefings-app/video-studio/static/engine.js)): Shared 1:1 between real-time live playback inside the editor and headless lossless-PNG FFmpeg export. Features camera push/drift, 3D-shaded lip-synced character rigs (`3D Toy Robot`, `3D Glasses Presenter`, `Orb Bot`, `Owl Bot`), interactive animated pointer cursor clicks, directional arrows, 3D reaction badges, physics confetti cannons, and word-by-word kinetic highlighted captions.
- **Consistent Single-Pass Voice & Foley SFX** ([tts_engine.py](file:///c:/dev/mab-briefings-app/video-studio/tts_engine.py), [sfx_engine.py](file:///c:/dev/mab-briefings-app/video-studio/sfx_engine.py)): Synthesizes the entire script in one continuous pass (`en-US-AndrewMultilingualNeural` / `bn-BD-PradeepNeural`), applies FFmpeg vocal EQ + compression + `-16 LUFS` loudness mastering, extracts 60Hz lip-sync envelopes + timeline waveform peaks, and mixes synthesized clicks/pops/chimes/confetti SFX + soft ambient sine music.
- **Interactive Multi-Track NLE Video Editor** ([app.py](file:///c:/dev/mab-briefings-app/video-studio/app.py), [templates/index.html](file:///c:/dev/mab-briefings-app/video-studio/templates/index.html)): Live 60fps Canvas player synced with real voice+SFX playback, draggable timeline playhead, multi-track Scenes / Captions / Voice Waveform / SFX lanes, undo/redo, JSON save/load, and one-click 60fps MP4 export.
- **CLI Renderer** ([render.py](file:///c:/dev/mab-briefings-app/video-studio/render.py)): Reusable `LANGUAGES` config in [config_templates.py](file:///c:/dev/mab-briefings-app/video-studio/config_templates.py).

## CLI Usage

```powershell
# Render both 60fps Bangla and English MP4s
python render.py --lang all

# Render one language or saved JSON project
python render.py --lang bangla
python render.py --lang english
python render.py --project projects/custom.json
```

## Launch Video Studio Pro

```powershell
python app.py --port 5055
```

Open `http://127.0.0.1:5055` in any browser.
