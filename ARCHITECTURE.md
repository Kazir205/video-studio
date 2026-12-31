# DokkhoLab Video Studio — Architecture Inspection

**Inspected workspace:** `c:\dev\mab-briefings-app\video-studio` (sub-project inside `c:\dev\mab-briefings-app`, whose root is a separate `mab-briefings-app` Power Apps Vite app with its own `docs/ARCHITECTURE.md`).
**Inspection constraints:** Static source and runtime-directory inspection only; no source code was edited. Any unmeasured or unverified detail is explicitly marked `unknown`. No credentials, API keys, or passwords exist or appear in this report.

---

## 1. Folder Structure, Tech Stack, and How to Run It

### 1.1 Folder Structure (`video-studio/`)

```text
c:\dev\mab-briefings-app\video-studio\
├── app.py                              # Flask HTTP server + API routes + background job threads
├── render.py                           # Orchestrates TTS/audio -> Remotion Node render -> FFmpeg mux -> ffprobe + 5 PNG verify frames + provenance JSON
├── bin_utils.py                        # FFmpeg/FFprobe, Chromium, Node discovery; Google/Noto font + MediaPipe model auto-download
├── config_templates.py                 # 25 stages, 8 transitions, 6 camera rigs, 49 effects catalog, 24 style presets, 14 voice presets, 10 Whatastory styles, script/explanatory generators
├── themes_registry.py                  # Reference-link Theme Gallery registry, 7-axis rule extractor, built-in + custom themes, 5s sample renderer
├── blueprint_library.py                # 1,200 combinatorial blueprints (25 stages × 8 archetypes × 6 palettes), 44-icon catalog, LLM prompt exporter & JSON repair/importer
├── tts_engine.py                       # Per-scene & full-video audio pipeline: Edge-TTS, local voice clone routing, whisper/proportional word sync, caption chunker, ducked audio master
├── voice_clone_engine.py               # Local Coqui XTTS v2 (EN) + FreeVC24 (BN) manager, consent & WAV SNR/clipping QA, Edge-TTS/SAPI fallback
├── _clone_worker.py                    # Isolated CLI worker executed inside .venv_clone for XTTS v2 / FreeVC24 synthesis
├── talking_head_engine.py              # Mode B: FFmpeg silence cutting, MediaPipe selfie cutout/blur, faster-whisper alignment, keyword auto-pop-ups
├── whisper_engine.py                   # Local faster-whisper transcription + word-level timestamps with SHA cache
├── media_resolver.py                   # Zero-key Wikimedia Commons + Wikipedia image fetcher & local cache (plus unused card generator)
├── music_engine.py                     # 8 procedural NumPy/SciPy synthesized background music beds
├── sfx_engine.py                       # 6 procedural SFX WAV generators (pop, tick, whoosh, riser, boom, chime) + timeline placement
├── README.md                           # Stale v1 docs (references removed files and old CLI flags)
├── dokkholab-studio-code-review.json   # 976 KB serialized app review snapshot stored at root
├── studio\                             # React + TypeScript + Vite + Remotion 4 frontend & video renderer
│   ├── index.html, package.json, package-lock.json, tsconfig.json, vite.config.ts
│   ├── render_remotion.mjs             # Node @remotion/bundler + @remotion/renderer runner with local HTTP byte-range asset server
│   └── src\
│       ├── main.tsx, App.tsx, styles\studio.css
│       ├── types\studio.ts             # Shared TS types, size presets, platform specs, external LLM prompt builders
│       ├── components\                 # ThemeGalleryView, ModeAScriptStudio, ModeBTalkingHead, LiveStagePanel, TimelineDock,
│       │                               # StyleAndPresetsDrawer, VoiceClonePanel, BlueprintModal, RenderHistoryView, DashboardView (unused)
│       └── remotion\
│           ├── index.ts, Root.tsx, DokkhoLabVideo.tsx
│           └── effects\                # shared.tsx, effectsGroupA..G.tsx, effectsGroupWAS.tsx, effectsGroupFB.tsx
├── static\studio\                      # Compiled Vite production SPA served by Flask (`index.html`, `assets/`, `fonts/`)
├── themes\                             # `user_state.json` (favourites + recent timestamps); custom themes JSON if created
├── projects\                           # Saved project JSONs (`demo-19-effects.json`, `demo-34-variations.json`, `fb_apiary_voice_promo.json`)
├── presets\                            # Empty directory for saved custom style presets
├── templates\                          # Empty legacy directory
├── voices\                             # `profiles.json` + per-profile WAV dirs (`kazi_own_voice/`)
├── fonts\                              # 10 local TTF/variable fonts (HindSiliguri, Inter, JetBrainsMono, NotoSans, NotoSansBengali, PlusJakartaSans)
├── models\                             # `selfie_segmenter.tflite` + `whisper/`
├── assets\sfx\                         # Generated SFX WAV assets
├── samples\                            # Pre-rendered theme sample MP4s + posters + verification frame PNGs
├── uploads\                            # Uploaded raw videos, processed Mode B MP4s, cached Wikimedia images (`mcache_*.jpg`)
├── output\                             # Rendered final MP4s + `verify/<stem>/render_meta.json` & `frame_01..05.png`
├── screenshots\                        # Stored UI verification screenshots
└── .venv\, .venv_clone\, .audio_cache\, .tts_cache\, .whisper_cache\, .voice_clone_cache\, .clone_models\tts\
```

**Missing packaging/config/test files:** `video-studio/` has no `requirements.txt`, `pyproject.toml`, `.env*` files, CI config, or automated test files (`*test*`). Parent repo `.gitignore` does not explicitly ignore `video-studio/.venv`, `.venv_clone`, `output/`, `uploads/`, or `models/`.

---

### 1.2 Tech Stack

| Layer | Observed Stack & Exact Versions | Source / Notes |
| :--- | :--- | :--- |
| **Backend Server** | Python `3.12.15` (`.venv`), `Flask 3.1.3` (`threaded=True`, port `5055`) | `app.py`; JSON file storage (`themes/`, `projects/`, `voices/`), no database |
| **TTS & Audio** | `edge-tts 7.4.3`, `numpy 2.6.0`, `scipy 1.18.1`, `av 19.1.0`, `pillow 13.0.0` | `.venv` (`pip list`); Windows `System.Speech` SAPI only as clone last-resort fallback |
| **STT / Vision** | `faster-whisper 1.2.1`, `ctranslate2 4.9.5`, `mediapipe 1.5.0`, `opencv-python-headless 5.1.0.95`, `onnxruntime 1.32.0` | `.venv` + `models/selfie_segmenter.tflite` + `models/whisper/` |
| **Voice Clone Worker** | Python `3.12.15` (`.venv_clone`), `torch 2.16.0+cpu`, `torchaudio 2.11.1+cpu`, `coqui-tts 0.29.0`, `transformers 5.27.1`, `librosa 1.0.1`, `soundfile 0.14.0`, `bnunicodenormalizer 0.1.7` | Invoked as subprocess by `voice_clone_engine.py` via `_clone_worker.py` |
| **Frontend UI** | `React ^19.0.0`, `TypeScript ^5.7.2` (`strict: true`), `Vite ^6.2.0`, `lucide-react ^0.511.0` | `studio/package.json`, `studio/tsconfig.json` (Note: `dokkholab-studio-code-review.json` wrongly states `React 18`) |
| **Video Rendering** | `Remotion 4.0.552` (`remotion`, `@remotion/bundler`, `@remotion/player`, `@remotion/renderer`), Node `v26.14.0`, npm `11.21.3`, FFmpeg/FFprobe + headless Chromium (`--gl=angle`) | `studio/package.json`, `studio/render_remotion.mjs`, `bin_utils.py` |
| **Reproducible env setup** | `unknown` (no pinned `requirements.txt` exists for `.venv` or `.venv_clone`) | Both virtualenvs already exist locally |

---

### 1.3 How to Run It

From `c:\dev\mab-briefings-app\video-studio` in PowerShell:

1. **Run the Web Studio (UI + API on `http://127.0.0.1:5055`):**
   ```powershell
   .venv\Scripts\python.exe app.py --host 127.0.0.1 --port 5055
   ```
   (`app.py` serves compiled static files from `static/studio/` plus `/api/*`, `/fonts/*`, `/media/<kind>/*`.)

2. **Rebuild the React/Remotion frontend after editing `studio/src/`:**
   ```powershell
   Set-Location studio
   npm run build
   ```
   (`studio/vite.config.ts` compiles directly into `../static/studio/`. For hot-reload dev on port `5173` proxying `/api`, `/fonts`, `/media` to `127.0.0.1:5055`, run `npm run dev` while `app.py` is running.)

3. **Run headless CLI batch/project render (`render.py`):**
   ```powershell
   .venv\Scripts\python.exe render.py --template demo19
   # Or render a saved JSON project:
   .venv\Scripts\python.exe render.py --project projects\fb_apiary_voice_promo.json --output-dir output
   ```
   Supported `--template` choices in `render.py`: `demo19`, `english`, `bangla`, `all`. (Do **not** use `--lang` from the stale `README.md`; it is unrecognized.)

4. **Run the Node Remotion renderer directly (advanced / debugging):**
   ```powershell
   Set-Location studio
   npm run render-cli -- --job path\to\remotion_job.json
   ```

---

## 2. The Path From Topic to Final MP4

```text
[1. Project Creation / Input]
   ├── Topic + Duration ─> POST /api/build-explanatory ─> config_templates.build_explanatory_project()
   ├── Raw Script Split ─> POST /api/parse             ─> config_templates.parse_script_to_project()
   ├── Theme Gallery    ─> GET /api/themes             ─> themes_registry.list_themes() -> blueprint_json
   ├── External AI JSON ─> POST /api/blueprint/import  ─> blueprint_library.import_and_repair_llm_json() + media_resolver.resolve_project_media()
   └── Mode B Camera    ─> POST /api/mode-b/process    ─> talking_head_engine.preprocess_talking_head() -> whisper_engine -> generate_mode_b_auto_edit()
            │
            ▼
[2. Audio & Caption Timing Synthesis] (tts_engine.prepare_audio_and_captions)
   ├── Optional preview: POST /api/synthesize -> master WAV/MP3 + word timings + kinetic captionChunks
   └── Inside render:    render.py calls prepare_audio_and_captions() AGAIN if precomputed_audio is None
            │            (Paths: A1 custom_upload, A2 silent, A2b local_clone, A3 edge-tts)
            │            Mixes voice + procedural music (music_engine) + SFX (sfx_engine) -> final_audio.m4a + audioEnvelopes
            ▼
[3. Render Job Orchestration] (app.py _run_render_job -> render.py render_project)
   ├── Resolves canvas W×H (resolve_project_dimensions) & quality preset (turbo_720p | fast_30fps | master_60fps)
   ├── Checks caption drift (_check_caption_sync_drift) & writes temp remotion_job.json
   └── Spawns Node: studio/render_remotion.mjs --job remotion_job.json
            │
            ▼
[4. Headless Frame Rendering] (studio/render_remotion.mjs)
   ├── Starts loopback HTTP asset server (startAssetServer on 127.0.0.1:0 with byte-range support)
   ├── Rewrites /fonts/* and /media/* paths -> http://127.0.0.1:<port>/... (rewriteMediaUrls)
   ├── Reuses or rebuilds studio/.remotion_bundle (checks mtime vs .bundle_stamp)
   └── Calls @remotion/renderer renderMedia(muted: true, H.264 yuv420p, Chromium --gl=angle) -> remotion_raw.mp4
            │
            ▼
[5. Muxing, Verification & Provenance] (render.py)
   ├── FFmpeg merges remotion_raw.mp4 (-c:v copy) + final_audio.m4a (-c:a aac -b:a 192k, -shortest, +faststart) -> output/<name>.mp4
   ├── verify_with_ffprobe() validates streams/resolution/duration
   ├── extract_verification_frames() extracts 5 PNGs (4%, 24%, 48%, 72%, 90%) -> output/verify/<stem>/frame_01..05.png
   └── save_render_provenance() writes output/verify/<stem>/render_meta.json
```

### Step-by-Step Breakdown & Quirk Notes

1. **Frontend Dispatch (`studio/src/App.tsx`):**
   - `handleBuildExplanatory` calls `POST /api/build-explanatory` (`build_explanatory_project()` in `config_templates.py:1627`).
   - `handleAutoParseScript` calls `POST /api/parse` (`parse_script_to_project()` in `config_templates.py:989`).
   - `handleGenerateFullVideo` first calls `synthesizeProjectAudio` (`POST /api/synthesize`) and immediately passes the synced project to `handleRenderSingle` (`POST /api/render`).
   - **Batch / Multi-platform variants (`app.py`):** `_run_platforms_job` synthesizes audio once (`app.py:229-230` strips `customWidth`/`customHeight` per platform spec) and loops `render_project(..., precomputed_audio=...)`; `_run_batch_job` renders paired English + Bangla outputs.
2. **Double Synthesis in Single Render (`App.tsx` -> `render.py`):**
   - `handleRenderSingle` sends `{ project, output_dir }` to `POST /api/render` without passing `precomputed_audio`. Inside `render.py:326`, `render_project()` checks `if precomputed_audio is None` and runs `prepare_audio_and_captions()` a second time from scratch.
3. **Remotion Node Runner (`studio/render_remotion.mjs`):**
   - `render.py:362` writes `"concurrency": 10` into `remotion_job.json`, but `render_remotion.mjs:204` ignores it and computes `workers = Math.min(6, Math.max(4, Math.floor((os.cpus().length || 6) * 0.75)))`.
   - It passes `project` as `inputProps` into `DokkhoLabVideo` (`studio/src/remotion/Root.tsx`).

---

## 3. Where the Script Is Generated + Sample Scene JSON

### 3.1 Where Scripts Are Actually Generated

**Important finding:** There is **no built-in local or cloud LLM integration** anywhere in `video-studio`. No OpenAI, Anthropic, or Gemini SDK or API call exists in Python or TypeScript.

Scripts come from four deterministic or external paths:

1. **Rule-Based Script Splitter — `parse_script_to_project()` (`config_templates.py:989`):**
   - If the user's text is empty, inserts a hardcoded 8-sentence DokkhoLab promo script (`"Most shorts feel stiff and robotic..."`).
   - Otherwise splits text into paragraphs/sentences (`split_sentences`), assigns each scene's `effect` purely via keyword heuristics in `infer_scene_effect()` (`config_templates.py:848`, matching `?`, `vs`, `first/second/step`, `growth/%`, `website/app`, `code/python`), estimates duration as `est_words / 2.4`, and puts the same text into `data.items` and `data.textLines`. Does **not** set `data.imageQuery`, `data.icon`, or real `chartData`.

2. **Target-Length Padding Generator — `build_explanatory_project()` (`config_templates.py:1627`):**
   - Calls `parse_script_to_project()`.
   - When `duration_minutes > 0` (e.g. `1, 2, 3, 5, 10` min), computes a target scene count (`4..72`) and appends synthetic filler scenes (`config_templates.py:1729-1743`) with templated text such as `"Step {step_num}: breaking down how {topic_label} works in practice..."` (or Bangla `"ধাপ {step_num}: ..."`), generic bullet labels (`["Core Insight #1", "Real-world evidence", "Actionable takeaway"]`), and identical dummy chart values `chartData: [24, 48, 72, 95]` on every padded scene. Still generates **no** `imageQuery` and **no** `icon`.

3. **Static Built-In Templates & Themes (`config_templates.py`, `themes_registry.py`):**
   - Pre-authored scripts hardcoded inside Python dictionaries (`AI Pulse`, `19-Effects`, `Whatastory`, `ref_*`, `fb_*`).

4. **Manual Copy-Paste External LLM Loop (`BlueprintModal.tsx`, `types/studio.ts`, `blueprint_library.py`):**
   - UI generates a prompt + JSON skeleton via `buildExternalAiPrompt()`, `buildAllStylesMatcherPrompt()`, or `POST /api/blueprint/export` (`generate_llm_blueprint_bundle()`).
   - User copies it into an external AI chat (Claude / ChatGPT / Gemini), copies back the JSON, and submits it to `POST /api/blueprint/import` -> `import_and_repair_llm_json()` (`blueprint_library.py:389`).

5. **Mode B Speech Transcription + Keyword Overlay Matcher (`talking_head_engine.py`):**
   - Transcribes user's spoken video using `faster-whisper`, then `generate_mode_b_auto_edit()` matches sentences against 4 hardcoded `_KEYWORD_RULES` categories, constructs auto pop-up text via `_build_auto_pop_texts()`, and fabricates bar/trend numbers via `_build_chart_from_sentence()`.

### 3.2 Real Sample Scene JSON (Directly Observed)

#### Sample A — Hand-crafted Reference Theme Scene (`output/verify/ref_aiseeking_blood-16x9/render_meta.json:40-80`)

```json
{
  "cameraRig": "auto",
  "counterLabel": "01 / 02",
  "data": {
    "chartData": [3120, 7],
    "chartLabels": ["Cold Run (ms)", "Cached Run (ms)"],
    "icon": "zap",
    "items": ["Incremental Cache", "Zero Rebuild", "AI Agent Ready"],
    "number": "7 ms",
    "textLines": [
      "$ blood test",
      "ok listed=0 picked=1 passed=1",
      "cached=1 · zero rebuild",
      "Elapsed: 7 ms (vs 3.12 s)"
    ],
    "title": "Blood Cached Test Run",
    "unit": "445X FASTER"
  },
  "effect": "ref_code_benchmark",
  "end": 4.491,
  "id": "scene_1",
  "microLabel": "01 · BENCHMARK",
  "sentences": [
    "The first run took three seconds, then cached tests finished in seven milliseconds!"
  ],
  "stageStyle": "ref_crimson_paper",
  "start": 0.0,
  "text": "The first run took three seconds, then cached tests finished in seven milliseconds!",
  "transition": "auto",
  "voiceEnergy": "hook"
}
```

*(Note the provenance anomaly visible in this actual file: `filename` is `"ref_aiseeking_blood-16x9.mp4"`, yet `width: 1080`, `height: 1920`, `format: "9:16"`, `language: "bangla"`, while `scene_1.text` is in English.)*

#### Sample B — Padded Explanatory Chapter Scene (`projects/fb_apiary_voice_promo.json:125-166`)

```json
{
  "cameraRig": "pull_out",
  "counterLabel": "05 / 11",
  "data": {
    "chartData": [24, 48, 72, 95],
    "chartLabels": ["P1", "P2", "P3", "NOW"],
    "items": ["বিস্তারিত পয়েন্ট 4", "বাস্তব উদাহরণ ও ডেটা", "সহজ সমাধান"],
    "number": "04",
    "textLines": ["বিস্তারিত পয়েন্ট 4", "বাস্তব উদাহরণ ও ডেটা", "সহজ সমাধান"],
    "title": "ধাপ 4: মূল বিশ্লেষণ"
  },
  "effect": "fb_waveform_promo",
  "end": 27.25,
  "id": "scene_5",
  "microLabel": "CHAPTER 04",
  "sentences": [
    "ধাপ 4: লোকাল ভয়েস ক্লোনিং প্রোমো (Dark Waveform Style)-এর এই অংশটি ভালোভাবে বুঝলে কাজ অনেক সহজ হয়ে যায় এবং সময়ও বাঁচে।"
  ],
  "stageStyle": "fb_dark_waveform",
  "start": 21.8,
  "text": "ধাপ 4: লোকাল ভয়েস ক্লোনিং প্রোমো (Dark Waveform Style)-এর এই অংশটি ভালোভাবে বুঝলে কাজ অনেক সহজ হয়ে যায় এবং সময়ও বাঁচে।",
  "transition": "flip_3d",
  "voiceEnergy": "normal"
}
```

---

## 4. Voice: Selection, Fallbacks, and Why It Changes Mid-Video

`project.voice` can be a string (`"en-US-AndrewMultilingualNeural"`, `"bn-BD-PradeepNeural"`, `"custom_upload"`, `"silent"`, `"local_clone"`, `"local_clone:<id>"`) or a dict (`{ "provider": "local_clone", "profile_id": "...", "fallback_voice": "..." }`).

`voice_clone_engine.resolve_voice_request()` (`voice_clone_engine.py:459`) normalizes this payload, and `prepare_audio_and_captions()` (`tts_engine.py:1022`) routes at line `1053` into one of four paths:

### 4.1 Voice Execution Paths & Fallback Chains

| Path | Condition | Synthesis / Alignment | Fallbacks |
| :--- | :--- | :--- | :--- |
| **A1 (`custom_upload`)** | `tts_engine.py:1056` — uploaded custom voiceover file exists | Transcribes audio via `faster-whisper` (`whisper_engine.py`); aligns scenes via `_sync_scenes_to_exact_words()` | Falls through to standard TTS branches if no valid custom file |
| **A2 (`silent`)** | `tts_engine.py:1109` — empty script or `voice == "silent"` | No TTS; builds even synthetic timing (`_build_even_words`) + music/SFX | None |
| **A2b (`local_clone`)** | `tts_engine.py:1140` — `is_local_clone == True` | **Per-scene loop** calls `synthesize_with_local_clone(..., allow_fallback=True)` (`voice_clone_engine.py:476`). **EN** (`544-571`): `.venv_clone` `_clone_worker.py` Coqui XTTS v2 -> Whisper word timings. **BN** (`572-601`): `_synth_edge_fallback_wav()` -> Coqui FreeVC24 timbre conversion | 1. **Pre-check fail** (`498-506`: no profile, not `sample_ready`, not `consent_confirmed`, `.venv_clone` missing, or `simulate_failure`) -> `_synth_edge_fallback_wav()`<br>2. **Runtime exception / 240s timeout** (`618-637`) -> `_synth_edge_fallback_wav()`<br>3. Inside `_synth_edge_fallback_wav()` (`386-446`): iterates Edge-TTS chain (`bn`: `bn-BD-PradeepNeural` -> `bn-BD-NabanitaNeural`; `en`: `en-US-AndrewMultilingualNeural` -> `en-US-BrianMultilingualNeural` -> `en-US-GuyNeural` -> `en-US-AvaNeural`, 3 retries each)<br>4. If all Edge-TTS fail & `language != "bangla"`: **Windows PowerShell `System.Speech` SAPI** |
| **A3 (`edge-tts`)** | `tts_engine.py:1293` — default neural TTS | Builds `fallback_chain` (`tts_engine.py:558-598`; `bn-IN-*` overridden to `["bn-BD-PradeepNeural", "bn-BD-NabanitaNeural"]`; EN fallback chain adds `BrianMultilingual, Ava, Guy`). Pins **one** `candidate_voice` for the entire video inside `_run_with_voice(candidate_voice)` (`_humanize_spoken_text()`, `_energy_prosody()`, `_trim_clip_silence()`, `_align_script_words()`) | Moves down `fallback_chain` **for the whole video**. If every Edge-TTS candidate fails (`1321-1349`), falls back to **silent** (`tts_used=False`, `_build_even_words`), never SAPI |

### 4.2 Five Code-Verified Reasons Voice Can Change Mid-Video

1. **Per-scene fallback inside `Path A2b` (`tts_engine.py:1140-1291`):**
   - `prepare_audio_and_captions` loops `for idx, sc in enumerate(scenes):` calling `synthesize_with_local_clone(..., allow_fallback=True)` per scene. If scene 1 succeeds with local clone (`kazi_own_voice`) and scene 2 times out (>240s) or raises a Coqui error, scene 1 plays in Kazi's cloned voice and scene 2 silently drops to Edge-TTS (`bn-BD-PradeepNeural` / `en-US-AndrewMultilingualNeural`) or Windows SAPI.
   - `tts_engine.py:1271-1273` keeps only `[0]` of `fallback_reasons` and `used_providers`, hiding mid-video provider switches.
2. **Per-scene Unicode language switch inside `Path A2b` (`tts_engine.py:1167`):**
   - Line `1167` decides `sc_lang` per scene (`"bangla"` if `project.language == "bangla"` OR `re.search(r"[\u0980-\u09FF]", txt)`). In mixed English/Bangla scripts under `language: "english"`, English scenes hit Coqui XTTS v2 while any scene containing even one Bangla character switches to Edge-TTS + FreeVC24 — producing a completely different acoustic voice/accent.
3. **Per-call Edge-TTS retry chain in `_synth_edge_fallback_wav()` (`voice_clone_engine.py:400`):**
   - Because each failed clone scene calls `_synth_edge_fallback_wav()` independently from index 0, transient Edge-TTS failure on a single scene falls over to a different speaker (e.g., male `Pradeep` -> female `Nabanita`, or `Andrew` -> `Brian` -> `Guy` -> `Ava`).
4. **Rate modulation when `consistent_voice=False` (`tts_engine.py` `_energy_prosody`):**
   - When UI checkbox `Steady Single Voice` is unchecked and `natural_flow` is enabled, `_energy_prosody()` varies speaking rate by `voiceEnergy` (`+3%` on `hook`, `-3%` on `lesson`), causing perceptible tempo/timbre shifts across beats even on the same neural voice.
5. **Ignored `fallback_voice` & incomplete UI Voice Lock (`ModeAScriptStudio.tsx`, `App.tsx`):**
   - `ModeAScriptStudio.tsx:535` writes `fallback_voice` inside dict `project.voice`, which `prepare_audio_and_captions()` / `_synth_edge_fallback_wav()` never read.
   - `ModeAScriptStudio.tsx:720-733` swaps EN<->BN Edge voices on language change directly via `onProjectChange`, bypassing theme/paste `Voice Lock` (`App.tsx:153, 1108-1128`), and `App.tsx:153` skips `local_clone` values.

---

## 5. Visuals: Scene JSON -> Remotion Mapping & Why Videos Are Mostly Text

### 5.1 How Scene JSON Maps to Remotion Components (`DokkhoLabVideo.tsx`)

For each frame, `DokkhoLabVideo.tsx` (`581-1837`):
1. Finds the active scene (`start <= timeSec < end`).
2. Resolves `stageId` (`activeScene.stageStyle || project.stageStyle || baseStyle.stage_id || 'dokkholab_grid'`) against `STAGE_PALETTES` (**25 stages**).
3. Computes scene transition (`computeTransitionStyle`) and camera motion (`computeCameraTransform`).
4. Renders background stage effects (grid, radial glow, vignette), top HUD pill (`microLabel`, `18–21px` `SceneIcon` at `DokkhoLabVideo.tsx:1148`, `counterLabel`), optional global floating external photo frame (`sceneHasExternalMedia` at `696-710, 1238-1279`), the center `<EffectRenderer effect={activeScene.effect} ... />` (`effectsGroupD.tsx:409-510`), burned-in kinetic captions (`captionChunks`, **6 styles**, **10 animations**), and bottom progress bar.

### 5.2 Rendered vs. Listed-Only / Broken Features

| Visual Feature | Catalog / Schema Claim | Actually Rendered in Remotion | Gaps / Silent Fallbacks |
| :--- | :--- | :--- | :--- |
| **Effects** | `EFFECTS_CATALOG` (`config_templates.py:689-739`): **49 IDs** (UI/review docs still say `19`, `34`, or `44`) | **All 49** `effect` IDs are implemented and wired in `EffectRenderer` (`effectsGroupD.tsx:410-510` across `effectsGroupA..G`, `WAS`, `FB`) | Zero unimplemented `EffectRenderer` cases; however the 34 core effects (`effectsGroupA..G`) are primarily typographic CSS cards |
| **Stages** | `STAGES_CATALOG` (`config_templates.py`): **25 IDs** (BlueprintModal says `"20 Stages"` / `"8"`) | **25** stages in `STAGE_PALETTES` | `themes_registry.py:342` explicitly skips `"was_kinetic_dark_spline"` from built-in themes |
| **Icons (`data.icon`)** | `ICON_CATALOG` (`blueprint_library.py:21`): **44 IDs** | `shared.tsx:52-97` (`ICON_MAP`) implements those **44** Lucide icons. Renders as tiny top-left HUD icon (`DokkhoLabVideo.tsx:1148`) and inside **13 effects** (10 WAS/`ref_*` + 3 `fb_*`) | **All 34 base effects (`effectsGroupA..G`) ignore `data.icon` inside the card.** Furthermore, `themes_registry.py` uses **6 missing icon names** (`wind` line 736, `heart` line 801, `sliders` line 908, `message-square` line 969, `audio-waveform` line 1094, `play` line 1134) that silently fall back to `Sparkles` |
| **Charts (`data.chartData` / `chartLabels`)** | `blueprint_library.py:255` attaches `chartData` and instructs LLMs to set `chartData` on `kpi_trio`, `radial_gauge`, `pyramid_funnel`, `growth_curve` | Only **6 effects** read `chartData`/`chartLabels` (`growth_curve`, `was_radar_crm`, `was_bento_analytics`, `ref_code_benchmark`, `ref_countdown_constellation`, plus `fb_cartoon_explainer` badge text) | **`kpi_trio`, `radial_gauge`, and `pyramid_funnel` (`effectsGroupE/G`) plus 40 other effects (`43` total) completely ignore `chartData`!** Only parse `items`/`number` strings |
| **Images (`mediaSrc` / `imageQuery`)** | Listed on `ProjectScene.data` & external LLM prompts | **6 effects** render `mediaSrc` internally (`zoom_transition`, `broll_overlay`, `phone_mockup`, `was_saas_switcher`, `was_orbital_ribbons`, `was_glass_receipt`); others rely on `DokkhoLabVideo` floating 16:9 side/overlay card (`sceneHasExternalMedia`) | `media_resolver.py` searches only Wikimedia/Wikipedia and clears `mediaSrc` to `""` on miss; `render_theme_sample()` (`themes_registry.py:1432`) actively calls `d.pop("imageQuery", None)` |
| **Transitions & Camera Rigs** | `TRANSITIONS_CATALOG`: **8**, `CAMERA_RIGS_CATALOG`: **6** | `DokkhoLabVideo.tsx` implements **7 transitions** and **5 camera rigs** (plus `auto` / `none`) | `fb_*` themes (`themes_registry.py:707, 728, 919, 940, 961, 1067`) reference non-existent `"smooth_slide"`, `"fade"`, `"glitch_cut"`, `"whip_pan"`, `"zoom_in"`, `"slow_push"`, `"parallax"`, `"kinetic_shake"`, `"calm"` — silently falling back to `smooth_dissolve` and default sine scale |

### 5.3 Why Videos Come Out Mostly Text

1. **Automated builders never populate images or icons:** Both `parse_script_to_project()` (`config_templates.py:989`) and `build_explanatory_project()` (`config_templates.py:1627`) output zero `imageQuery`, zero `mediaSrc`, zero `icon`, repeat the narration sentence inside both `items` and `textLines`, and pad extra scenes with identical dummy `chartData: [24, 48, 72, 95]`.
2. **Core 34 effects (`effectsGroupA..G`) are text-box choreography:** Components like `HeadlineStack`, `ChecklistPop`, `QuoteSpotlight`, `HighlightZoom`, `CardFan`, `NotificationWaterfall`, `MatrixGrid`, `BrowserWindow`, and `PaperCutout` animate gradient typography, bullet rows, and CSS cards with no stock photography or rich custom illustrations.
3. **Sample previews strip `imageQuery`:** Only 3 built-in themes include `imageQuery` on even one scene, and `render_theme_sample()` (`themes_registry.py:1432`) deletes `imageQuery` before generating gallery previews.
4. **Encyclopedia-only auto image lookup (`media_resolver.py`):** Queries hit only Wikimedia Commons and English Wikipedia `pageimages`. Abstract SaaS/news concepts frequently find no relevant image, returning `""` and removing `mediaSrc`.
5. **Rigid hardcoded vector art in cartoon/UI effects:** `FbCartoonExplainerEffect` (`effectsGroupFB.tsx:266-287`) renders a hardcoded `"COLD"` -> `"HEAT OUT"` diagram whenever `badge === "diagram"` or `chartData` is present; other templates hardcode static labels (`"DL"`, `"FRAME // 01 ->"`, `"+ NEW DEAL"`, `"LIVE SCORE"`).

---

## 6. Where News Screenshots or Images Could Be Added

Exact insertion points already wired into the pipeline:

1. **Scene JSON `data.imageQuery` and `data.mediaSrc` (`ProjectScene.data`):**
   - `DokkhoLabVideo.tsx` (`sceneHasExternalMedia` at `696-710, 1238-1279`) automatically frames `data.mediaSrc` on any effect, and `broll_overlay`, `zoom_transition`, `phone_mockup`, `was_saas_switcher`, `was_orbital_ribbons`, and `was_glass_receipt` embed `mediaSrc` inside the component layout.
2. **Direct User Screenshot Upload (`app.py` `POST /api/upload-media` -> `uploads/`):**
   - `ModeAScriptStudio` / `ModeASceneInspector` already upload local images (`onUploadSceneMedia`), producing `/media/uploads/<filename>` URLs served both in Remotion Player and by `render_remotion.mjs` (`rewriteMediaUrls()`).
3. **Plug-in Search / Headless Screenshot Adapter (`media_resolver.py:258` `resolve_project_media`):**
   - Currently limited to `_search_wikimedia_image` and `_search_wikipedia_image` (cached as `uploads/mcache_<sha1>.jpg`). This is the cleanest single seam to add web image search, OpenGraph/article screenshot capture (using the Chromium binary `bin_utils.find_chromium_executable()` already detects!), or AI-generated image adapters. (Note: dead function `generate_stylized_visual_card()` already sits at `media_resolver.py:165`.)
4. **Script & Explanatory Builders (`config_templates.py:989, 1627`):**
   - Extending `parse_script_to_project()` and `build_explanatory_project()` to extract noun/entity `imageQuery` hints or accept an attached image list per beat feeds straight into `resolve_project_media()`.
5. **Mode B Overlay Track (`talking_head_engine.py`, `OverlayBlock`):**
   - `OverlayBlock.data` supports `mediaSrc` and `imageQuery` synced to Whisper word timestamps, currently populated only via the 4 static `_KEYWORD_RULES`.
6. **Additional Effect Components (`studio/src/remotion/effects/*.tsx`):**
   - Adding dedicated screenshot-callout / news-clipping frame layouts (e.g., headline highlight bar + zoom crop on `mediaSrc`) inside `BrowserWindow`, `NotificationWaterfall`, `QuoteSpotlight`, or new `ref_*` effects avoids relying on the single generic 16:9 floating overlay card.

---

## 7. What the UI Lets You Customize Right Now

- **Top Navigation Bar (`App.tsx:840-946`):** Switch tabs (`Theme Gallery`, `Create Video`, `Render History`), busy/render % indicator, `Copy JSON`, `Copy AI Prompt`, `Paste AI JSON`, `Advanced` mode toggle (unlocks `Blueprints`, save filename input, server-side project `Save` -> `projects/`, client `.json` download), global drag-and-drop `.json`/`.txt` import.
- **Theme Gallery (`ThemeGalleryView.tsx`):**
  - Search bar + category/filter pills (`Featured`, `★ Favourites`, `Recent`, categories, `All`), inline MP4 sample play/pause, ★ favourite toggle, `Render 5s Sample` on missing previews.
  - **`+ Add Reference Link` Modal:** URL, Name, Version, Category, Base Visual Style, Format (`Same as Base`, `16:9`, `9:16`, `4:5`, `1:1`), Style Notes, optional custom `dokkholab_llm_v2` JSON, `Auto-render playable 5s video sample` checkbox.
  - **Theme Detail Modal:** Toggle `Playable Sample MP4` vs `Live Interactive Stage` (`@remotion/player`), `Refresh/Render Sample`, clickable source URL, inline editable `Ready JSON Blueprint` (`Copy AI Prompt`, `Copy JSON`, `Paste AI JSON`, `Download`), copyable `Reusable Theme Prompt`, read-only 7-axis rule breakdown (Colors, Typography, Layout, Motion, Captions, Pacing, Voice), quick `Target Size` preset buttons, `Use This Style & Edit Script`, `Render Video Now Using This JSON`, `Apply Style to My Physical Video (Pop-Up FX)`.
  - **`Copy All Styles (AI Matcher)`:** Copies condensed JSON of all themes, effects, stages, icons, music, and voices for external AI selection.
- **Create Video — Mode A Script Studio (`ModeAScriptStudio.tsx`):**
  - **Left Pane (`ModeAScriptLeftPane`):** Mode switch (`AI / Script Video` vs `My Talking Video`), topic/prompt brief, length buttons (`Auto`, `1/2/3/5/10 Min`), narration script editor, language (`english` / `bangla`), voice selector + `Voice Lock` toggle, `Auto Split Into Scenes`, `Sync Voice`, `Video Size` presets + custom `W×H` + swap orientation, `Generate Verified MP4 Video`, quick `Copy JSON` / `Copy AI Prompt` / `Copy All Styles`, subtitle style (`6` options) + subtitle animation (`10` options), music track (`8` presets) + enable checkbox, `Steady Single Voice` + `Natural Voice Flow` toggles, custom voiceover upload, output folder picker / filename, reorder/jump/add/remove scene beat list.
  - **Advanced Drawers inside Left Pane:**
    - `StyleAndPresetsDrawer.tsx`: Pick/save `24` built-in style presets, customize `bg_color`, `card_color`, `text_color`, `accent_color`, `accent_secondary`, `grid_opacity`, `glow_strength`, `vignette`, `caption_bottom_px`, reset default.
    - `VoiceClonePanel.tsx`: Consent checkbox, mic recorder (`MediaRecorder` -> WebM) or audio file upload, inspect WAV SNR/clipping metrics, test phrase audition, delete, set active `local_clone:<id>`.
  - **Right Scene Inspector (`ModeASceneInspector`, shown only when `Advanced: ON`):** Edit scene `effect` (49 choices), `stageStyle` (25 stages), `transition`, `cameraRig`, `voiceEnergy`, `start`/`end`, `microLabel`, `counterLabel`, `text`, `title`, `number`, `unit`, `items`, `textLines`, `chartData`, `imageQuery`, upload custom scene `mediaSrc`, duplicate/delete scene.
- **Create Video — Mode B Talking-Head (`ModeBTalkingHead.tsx`):**
  - **Left Pane (`ModeBLeftPane`):** Upload/select raw camera MP4, format + custom `W×H`, background treatment (`Keep` / `Blur` / MediaPipe `Color Backdrop`), silence trim threshold/min-duration/padding, caption style + toggle, music preset + toggle, `Auto-Sync Spoken Words + Pop-Up Effects` + render trigger.
  - **Right Inspector (`ModeBOverlayInspector`):** Edit auto-generated `OverlayBlock` pop-ups, kinetic text, `stat_sticker`, `callout_card`, `icon`, `imageQuery`/`mediaSrc`, chart values, `start`/`end` timings, SFX triggers (`pop`, `tick`, `whoosh`, `riser`, `boom`, `chime`).
- **Center Live Stage & Timeline (`LiveStagePanel.tsx`, `TimelineDock.tsx`):**
  - Live Remotion `@remotion/player` synced with preview audio URL, play/pause/scrub, quick scene jump chips, duplicate `Video Size` preset/custom `W×H` picker, `Render Quality` (`turbo_720p`, `fast_30fps`, `master_60fps`), `Render MP4`, Advanced `Batch EN + BN` & multi-platform export checkboxes (`FB`, `IG`, `YT`, etc.).
  - `TimelineDock.tsx` (Advanced mode): Multi-track playhead scrub across Audio track, Scenes, Mode B Overlays, and Captions.
- **AI Copy/Paste Modal (`BlueprintModal.tsx`):**
  - Tab 1 (`Copy JSON / AI Prompt`): Copy current project prompt/JSON, `Copy All Styles JSON` + topic input, filter & generate from `1,200` catalog variations (length `1/2/3/5/10m`, format, prompt profile, caption style/anim, language, music, dynamic stage mixing).
  - Tab 2 (`Paste Video JSON`): Clipboard paste, drag-drop, `.json` upload, multi-platform toggles, force format override, auto-resolve `imageQuery` toggle, `Load`, `Paste & Render MP4 Now`, `Export Multi-Size`.
- **Render History (`RenderHistoryView.tsx`):** Browse `output/verify/*/render_meta.json`, inspect theme provenance & 5 verification PNGs, reload project JSON, play/download MP4.

---

## 8. Known Bugs, Duplicated or Unused Code, and Missing Tests

### 8.1 Known Bugs & Runtime Defects

1. **Duplicate TTS/Whisper/FFmpeg Synthesis on Primary Generate Action (`App.tsx` -> `render.py:326`):** `handleGenerateFullVideo` calls `/api/synthesize` and immediately calls `/api/render` without passing `precomputed_audio`, executing `prepare_audio_and_captions()` twice per MP4 generation.
2. **Per-Scene Local Voice Clone Fallback & Language Switching (`tts_engine.py:1140-1291`, `voice_clone_engine.py:386-446`):**
   - Mixed EN/BN scripts switch between XTTS v2 and Edge->FreeVC24 per scene (`tts_engine.py:1167`).
   - Per-scene runtime/timeout errors fall back individually (`allow_fallback=True`) to multi-speaker Edge-TTS or Windows SAPI, while keeping only `[0]` diagnostics (`1271-1273`).
   - `fallback_voice` inside dict `project.voice` (emitted at `ModeAScriptStudio.tsx:535`) is ignored by Python; `ModeAScriptStudio.tsx:720-733` swaps voice on language toggle without respecting `Voice Lock`.
3. **Invalid Transition / Camera Rig / Energy Strings in Themes (`themes_registry.py:707, 728, 919, 940, 961, 1067`):** `fb_*` themes pass `"smooth_slide"`, `"fade"`, `"glitch_cut"`, `"whip_pan"`, `"zoom_in"`, `"slow_push"`, `"parallax"`, `"kinetic_shake"`, and `"calm"`, which do not exist in Remotion and silently fall back.
4. **Six Missing Theme Icon Definitions (`themes_registry.py` vs `shared.tsx:52-97`):** `"wind"` (`736`), `"heart"` (`801`), `"sliders"` (`908`), `"message-square"` (`969`), `"audio-waveform"` (`1094`), and `"play"` (`1134`) are absent from `ICON_CATALOG` and `ICON_MAP`, silently rendering `Sparkles`.
5. **Broken `chartData` Contract (`blueprint_library.py:255` vs `effectsGroupE/G`):** Prompt builder attaches `chartData` and tells external LLMs to emit it for `kpi_trio`, `radial_gauge`, and `pyramid_funnel`, none of which read `chartData`.
6. **Hardcoded Domain / Topic Leakage:** `FbCartoonExplainerEffect` (`effectsGroupFB.tsx:266-287`) draws `"COLD"` -> `"HEAT OUT"` HVAC diagrams on any diagram/chart scene; `_EN_TO_BN_TERMS` (`config_templates.py:1373-1378`) embeds leftover terms (`"blocked account"`, `"germany"`, `"visa"`, `"scholarship"`); `build_explanatory_project()` pads chapters with `[24, 48, 72, 95]`; `PhoneMockupEffect` hardcodes `"DL"`; `WasRadarCrmEffect` hardcodes `"+ NEW DEAL"`; `WasBentoAnalyticsEffect` hardcodes `"LIVE SCORE"`.
7. **Mixed German Consent & Error Strings (`voice_clone_engine.py`, `VoiceClonePanel.tsx`, `app.py`, `voices/profiles.json`):** `REQUIRED_CONSENT_STATEMENT` (`"Dies ist meine eigene Stimme und ich stimme dem Klonen zu"`) and German attribution/validation copy appear inside an English/Bangla studio.
8. **Sticky Voice Clone Status Cache (`voice_clone_engine.py:345-383`):** `clone_engine_status()` permanently caches `available = True` once verified, failing to detect deleted/broken `.venv_clone` without server restart.
9. **Render Provenance / Naming & Platform Mismatches:**
   - Observed in `output/verify/ref_aiseeking_blood-16x9/render_meta.json`: file named `ref_aiseeking_blood-16x9.mp4` actually contains `1080×1920` (`9:16`), `language: "bangla"`, and English narration.
   - `render.py:362` sets `"concurrency": 10`, ignored by `render_remotion.mjs:204`.
   - `app.py:725, 791-807` (`api_mode_b_reprocess`) omits `customWidth`/`customHeight` in the returned `talkingHead` payload.
   - `app.py:400` (`api_parse`) ignores language override when computing `detected_language`, and `handleGenerateFullVideo` (`App.tsx:385`) omits `language`, `customWidth`, and `customHeight` when calling `/api/parse`.
   - `themes_registry.py:1432` strips `imageQuery` from rendered gallery previews (`d.pop("imageQuery", None)`).
   - `app.py` stores jobs in an unbounded in-memory `_jobs` dict with no persistence, cleanup/eviction, or CSRF/auth guard if exposed beyond `127.0.0.1`.

### 8.2 Duplicated, Stale, or Unused Code

- **Orphaned UI file:** `studio/src/components/DashboardView.tsx` (274 lines) is never imported anywhere in `studio/src/`.
- **Dead backend function & imports:** `generate_stylized_visual_card()` (`media_resolver.py:165-201`) has zero callers; `textwrap`, `ImageFont`, and `_fg` inside `media_resolver.py` are unused.
- **Triplicated UI Size Controls & Quadruplicated JSON/Prompt Actions:** Video Size controls appear twice inside `ModeAScriptStudio.tsx` (`265-299` and `740-762`) and a third time in `LiveStagePanel.tsx` (`305-432`); JSON/AI-Prompt copy buttons appear in Top Bar, `ThemeGalleryView` modal, `ModeAScriptStudio`, and `BlueprintModal`.
- **Skipped Theme ID:** `was_kinetic_dark_spline` (`config_templates.py:1935`) is skipped by `themes_registry.py:342`.
- **Stale Documentation, Empty Dirs & Inconsistent Counters:**
  - `video-studio/README.md` documents deleted `static/engine.js`, deleted `templates/index.html`, and wrong `--lang` flag instead of `--template`.
  - Empty `templates/` and `presets/` directories remain at root; `dokkholab-studio-code-review.json` (976 KB) sits in root claiming `React 18` instead of `^19.0.0`.
  - UI/docstrings still quote conflicting catalog totals: `19` / `34` / `44` vs actual **49** effects; `8` / `20` vs actual **25** stages; `128+` / `288+` / `960` vs actual **1,200** blueprints (`25 × 8 × 6`).

### 8.3 Missing Tests

- **Zero automated tests** exist anywhere in `c:\dev\mab-briefings-app\video-studio`:
  - No Python `pytest` or `unittest` suite (`tts_engine`, `voice_clone_engine`, `blueprint_library`, `themes_registry`, `config_templates`, `talking_head_engine`, `app.py` routes).
  - No TypeScript/React component tests (parent app has Vitest, `video-studio/studio` does not).
  - No Remotion schema/frame snapshot tests verifying icon names, `chartData` consumers, transitions, camera rigs, or `mediaSrc` rendering.
  - Current verification consists only of `ffprobe` + 5 extracted PNGs (`render.py`) and manual screenshot/render artifacts in `screenshots/` and `output/verify/`.

---

## 9. Top 5 Weaknesses (Ranked With Code Evidence)

1. **Rank 1 — No Real Content/Visual Generation Intelligence; Built-In Builders Emit Repetitive Text Scaffolding**
   - *Evidence:* Zero LLM SDK/API integration; `config_templates.py:989` (`parse_script_to_project`) and `config_templates.py:1627` (`build_explanatory_project`, lines `1729-1743`) never populate `imageQuery` or `icon`, duplicate narration into `items`/`textLines`, pad scenes with `"Step N..."` and dummy `chartData: [24, 48, 72, 95]`; 34/49 effects (`effectsGroupA..G`) are predominantly styled text boxes; `media_resolver.py` searches only Wikipedia/Wikimedia and strips `mediaSrc` on miss.

2. **Rank 2 — Broken Schema-to-Renderer Contracts Causing Silent Visual Fallbacks**
   - *Evidence:* `themes_registry.py` references 6 missing icons (`shared.tsx:52-97`) that fall back to `Sparkles` and 8+ unsupported transition/rig/energy names (`themes_registry.py:707, 728, 919, 940, 961, 1067`); `blueprint_library.py:255` prompts LLMs to emit `chartData` on `kpi_trio`, `radial_gauge`, and `pyramid_funnel`, which ignore it; `FbCartoonExplainerEffect` (`effectsGroupFB.tsx:266-287`) renders hardcoded `"COLD / HEAT OUT"` schematics; stale catalog numbers (`19/34/44/49`, `8/20/25`, `128/288/960/1200`) mislead users and external LLMs.

3. **Rank 3 — Voice Consistency Bugs & Silent Mid-Video Provider/Speaker Switching**
   - *Evidence:* `tts_engine.py:1140-1291` runs `synthesize_with_local_clone(..., allow_fallback=True)` per scene inside `Path A2b` and checks Unicode script per scene (`1167`), so timeouts/errors or mixed EN/BN sentences swap between Coqui XTTS v2, FreeVC24, Edge-TTS chains (`voice_clone_engine.py:386-446`), and Windows SAPI mid-video while keeping only index `[0]` error telemetry (`1271-1273`). `ModeAScriptStudio.tsx:535` sets `fallback_voice` (ignored backend-side) and language switching (`720-733`) overrides `Voice Lock`.

4. **Rank 4 — Duplicate Pipeline Work, Fragile Runtime State & UI Clutter**
   - *Evidence:* `App.tsx` triggers `prepare_audio_and_captions()` twice on "Generate Verified MP4 Video" (`render.py:326` re-runs it when `precomputed_audio` is `None`); `render.py:362` passes ignored `concurrency: 10`; `app.py` stores jobs in an uncleaned in-memory dict (`_jobs`); `video-studio/` has no `requirements.txt`; `ModeAScriptStudio.tsx` + `LiveStagePanel.tsx` repeat the Video Size UI three times alongside orphaned `DashboardView.tsx`, dead `generate_stylized_visual_card()`, German voice-clone UI strings, and stale `README.md`.

5. **Rank 5 — Complete Absence of Automated Testing or CI Checks**
   - *Evidence:* Zero test files or test runners exist in `c:\dev\mab-briefings-app\video-studio` or `video-studio/studio/package.json`. Consequently, broken icon names, dead `chartData` schemas, invalid transitions, duplicate TTS synthesis, and provenance anomalies (such as `output/verify/ref_aiseeking_blood-16x9/render_meta.json` saving a `1080×1920` `9:16` `bangla` project under a `-16x9` filename with English text) pass straight into `output/`.
