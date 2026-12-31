import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clapperboard,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  FileJson2,
  Film,
  History,
  LayoutGrid,
  Loader2,
  Save,
  SlidersHorizontal,
  Sparkles,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { BlueprintModal } from './components/BlueprintModal';
import { InstantLinkModal } from './components/InstantLinkModal';
import { LiveStagePanel } from './components/LiveStagePanel';
import { ModeASceneInspector, ModeAScriptLeftPane } from './components/ModeAScriptStudio';
import { ModeBLeftPane, ModeBOverlayInspector } from './components/ModeBTalkingHead';
import { RenderHistoryView } from './components/RenderHistoryView';
import { ThemeGalleryView } from './components/ThemeGalleryView';
import { TimelineDock } from './components/TimelineDock';
import { DEFAULT_PROJECT } from './remotion/Root';
import {
  buildAllStylesMatcherPrompt,
  buildExternalAiPrompt,
  buildPureWorldsCatalogJson,
  DEFAULT_PLATFORM_PACK,
  resolveProjectDimensions,
  resolveVoiceSelectValue,
  SIZE_PRESETS,
  type BlueprintImportReport,
  type EffectCatalogEntry,
  type ProjectData,
  type RecentRenderItem,
  type StageCatalogEntry,
  type StylePreset,
  type ThemeEntry,
  type VerificationResult,
  type VoiceCloneProfile,
  type VoiceCloneStatus,
} from './types/studio';

interface MetaResponse {
  effects: EffectCatalogEntry[];
  stages: StageCatalogEntry[];
  transitions: Array<{ id: string; label: string }>;
  camera_rigs: Array<{ id: string; label: string }>;
  icons: string[];
  blueprints_count: number;
  voices: Array<{ id: string; label: string; lang: string }>;
  voice_profiles?: VoiceCloneProfile[];
  voice_clone_status?: VoiceCloneStatus;
  music_presets: Array<{ id: string; label: string; mood: string }>;
  presets: StylePreset[];
  themes: ThemeEntry[];
  theme_categories: string[];
  default_output_dir: string;
  saved_projects: string[];
  recent_renders: RecentRenderItem[];
  templates: Record<string, ProjectData>;
}

export function App() {
  const [view, setView] = useState<'gallery' | 'studio' | 'history'>('gallery');
  const [advancedMode, setAdvancedMode] = useState(false);
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [project, setProject] = useState<ProjectData>(DEFAULT_PROJECT);
  const [outputDir, setOutputDir] = useState('');
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(DEFAULT_PROJECT.scenes[0]?.id || null);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [seekVersion, setSeekVersion] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderStage, setRenderStage] = useState('');
  const [busyLabel, setBusyLabel] = useState('');
  const [isRendering, setIsRendering] = useState(false);
  const [verification, setVerification] = useState<VerificationResult | null>(null);
  const [saveName, setSaveName] = useState('dokkholab-project.json');
  const [notice, setNotice] = useState<{ text: string; kind: 'success' | 'error' } | null>(null);
  const [blueprintOpen, setBlueprintOpen] = useState(false);
  const [blueprintTab, setBlueprintTab] = useState<'export' | 'import'>('export');
  const [instantLinkOpen, setInstantLinkOpen] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(DEFAULT_PLATFORM_PACK);
  const [voiceLocked, setVoiceLocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dl_voice_locked') !== 'false';
    } catch {
      return true;
    }
  });
  const [lockedVoices, setLockedVoices] = useState<{ en: string; bn: string }>(() => {
    try {
      return {
        en: localStorage.getItem('dl_locked_en_voice') || 'en-US-AndrewMultilingualNeural',
        bn: localStorage.getItem('dl_locked_bn_voice') || 'bn-BD-PradeepNeural',
      };
    } catch {
      return { en: 'en-US-AndrewMultilingualNeural', bn: 'bn-BD-PradeepNeural' };
    }
  });

  const togglePlatform = (id: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const showNotice = useCallback((msg: string, kindOverride?: 'success' | 'error') => {
    const inferredKind: 'success' | 'error' =
      kindOverride || (/error|failed|notice:|blocked/i.test(msg) ? 'error' : 'success');
    const entry = { text: msg, kind: inferredKind };
    setNotice(entry);
    setTimeout(() => setNotice((cur) => (cur?.text === msg ? null : cur)), 5500);
  }, []);

  const jumpToTime = useCallback((t: number) => {
    setCurrentTime(t);
    setSeekVersion((v) => v + 1);
  }, []);

  const refreshMeta = useCallback(async (loadInitial = false) => {
    const res = await fetch('/api/meta');
    if (!res.ok) return;
    const data = (await res.json()) as MetaResponse;
    setMeta(data);
    if (!outputDir) setOutputDir(data.default_output_dir);
    if (loadInitial && data.themes && data.themes.length > 0) {
      const firstFeatured = data.themes.find((t) => t.featured) || data.themes[0];
      const bp = JSON.parse(JSON.stringify(firstFeatured.blueprint_json)) as ProjectData;
      setProject(bp);
      setSelectedSceneId(bp.scenes?.[0]?.id || null);
      setSaveName(`${firstFeatured.id}.json`);
    }
  }, [outputDir]);

  useEffect(() => {
    refreshMeta(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyVoiceConsistency = useCallback(
    (proj: ProjectData): ProjectData => {
      const next = { ...proj };
      if (next.consistent_voice === undefined) next.consistent_voice = true;
      const vStr = resolveVoiceSelectValue(next.voice);
      if (voiceLocked && vStr !== 'custom_upload' && vStr !== 'silent' && !vStr.startsWith('local_clone')) {
        const isBn = next.language === 'bangla' || vStr.startsWith('bn-');
        next.voice = isBn ? lockedVoices.bn : lockedVoices.en;
      }
      return next;
    },
    [voiceLocked, lockedVoices]
  );

  const loadTemplateProject = useCallback((proj: ProjectData) => {
    const cloned = applyVoiceConsistency(JSON.parse(JSON.stringify(proj)) as ProjectData);
    if (!cloned.render_profile) cloned.render_profile = 'fast_30fps';
    setProject(cloned);
    setSelectedSceneId(cloned.scenes?.[0]?.id || null);
    setSelectedOverlayId(cloned.overlays?.[0]?.id || null);
    setAudioUrl('');
    setVerification(null);
    jumpToTime(0);
    setView('studio');
  }, [applyVoiceConsistency, jumpToTime]);

  const synthesizeProjectAudio = async (targetProject: ProjectData): Promise<ProjectData> => {
    setIsBusy(true);
    setBusyLabel('Synthesizing continuous voice & word timings...');
    setRenderStage('Synthesizing continuous voice & word timings...');
    try {
      const res = await fetch('/api/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project: targetProject }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Voice sync failed');
      const updated: ProjectData = {
        ...targetProject,
        duration: data.duration || targetProject.duration,
        scenes: data.synced_scenes || targetProject.scenes,
        audio_data: data.audio_data,
        voice_attribution: data.voice_attribution || targetProject.voice_attribution,
      };
      setProject(updated);
      setAudioUrl(data.audio_url || '');
      if (data.fallback_used && data.fallback_reason) {
        showNotice(`Voice Fallback Notice: ${data.fallback_reason}`, 'error');
      } else if (data.tts_error) {
        showNotice(`Voice Notice: ${data.tts_error}`, 'error');
      } else {
        showNotice(`Voice + Captions synced (${data.audio_data?.words?.length || 0} words · ${data.duration}s)`, 'success');
      }
      setRenderStage('');
      return updated;
    } catch (err) {
      showNotice(`Voice sync failed: ${err}`, 'error');
      setRenderStage('');
      throw err;
    } finally {
      setBusyLabel('');
      setIsBusy(false);
    }
  };

  const handleAutoParseScript = async () => {
    setIsBusy(true);
    setBusyLabel('Splitting script into animated scene beats...');
    try {
      const res = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          raw_text: project.script,
          title: project.title,
          language: project.language,
          style: project.style,
          format: project.format,
          customWidth: project.customWidth,
          customHeight: project.customHeight,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.project) {
        throw new Error(data.error || 'Script split failed');
      }
      const next: ProjectData = {
        ...data.project,
        themeRef: project.themeRef,
        output_name: project.output_name,
        voice: project.voice,
        voice_speed: project.voice_speed,
        music_enabled: project.music_enabled,
        music_preset: project.music_preset,
        style: project.style,
        format: project.format,
        customWidth: project.customWidth,
        customHeight: project.customHeight,
        render_profile: project.render_profile || 'fast_30fps',
        natural_flow: project.natural_flow ?? true,
      };
      setProject(next);
      setSelectedSceneId(next.scenes?.[0]?.id || null);
      jumpToTime(0);
      setAudioUrl('');
      showNotice(`Auto-split into ${next.scenes.length} varied scenes (${next.language})`, 'success');
    } catch (err) {
      showNotice(`Split script failed: ${err}`, 'error');
    } finally {
      setBusyLabel('');
      setIsBusy(false);
    }
  };

  const handleBuildExplanatory = async (targetMinutes: number) => {
    setIsBusy(true);
    const msg = targetMinutes > 0 ? `Building ${targetMinutes}-min explanatory storyboard...` : 'Building explanatory storyboard...';
    setBusyLabel(msg);
    setRenderStage(msg);
    try {
      const res = await fetch('/api/build-explanatory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          raw_text: project.script,
          title: project.title,
          duration_minutes: targetMinutes,
          language: project.language,
          style: project.style,
          format: project.format,
          customWidth: project.customWidth,
          customHeight: project.customHeight,
          voice: project.voice,
          music_preset: project.music_preset,
          themeRef: project.themeRef,
          theme_id: project.themeRef?.theme_id || '',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.project) {
        throw new Error(data.error || 'Could not build storyboard');
      }
      const next: ProjectData = {
        ...data.project,
        themeRef: project.themeRef || data.project.themeRef,
        output_name: project.output_name,
        voice_speed: project.voice_speed,
        music_enabled: project.music_enabled,
        music_preset: project.music_preset || data.project.music_preset,
        style: project.style,
        format: project.format,
        customWidth: project.customWidth,
        customHeight: project.customHeight,
        render_profile: project.render_profile || 'fast_30fps',
        natural_flow: project.natural_flow ?? true,
      };
      setProject(next);
      setSelectedSceneId(next.scenes?.[0]?.id || null);
      jumpToTime(0);
      setAudioUrl('');
      const minsLabel = (Number(next.duration || 0) / 60).toFixed(1);
      showNotice(`Built ${next.scenes.length} explanatory scenes (~${minsLabel} min, ${next.language})`, 'success');
    } catch (err) {
      showNotice(`Storyboard build failed: ${err}`, 'error');
    } finally {
      setRenderStage('');
      setBusyLabel('');
      setIsBusy(false);
    }
  };

  const pollRenderJob = async (jobId: string, onSuccessMsg = 'Render complete & verified with ffprobe!') => {
    setIsRendering(true);
    try {
      while (true) {
        await new Promise((r) => setTimeout(r, 900));
        const res = await fetch(`/api/jobs/${jobId}`);
        if (!res.ok) break;
        const job = await res.json();
        setRenderProgress(Number(job.progress || 0));
        setRenderStage(String(job.stage || ''));
        if (job.status === 'completed') {
          if (job.result) {
            if (job.result.verified !== undefined) {
              setVerification(job.result);
            }
            if (job.result.synced_scenes) {
              setProject((p) => ({ ...p, scenes: job.result.synced_scenes, duration: job.result.duration || p.duration }));
            }
          }
          showNotice(onSuccessMsg);
          await refreshMeta(false);
          break;
        }
        if (job.status === 'failed') {
          showNotice(`Render Error: ${job.error || job.stage}`);
          break;
        }
      }
    } finally {
      setIsRendering(false);
    }
  };

  const handleRenderSingle = async (projOverride?: ProjectData) => {
    const target = projOverride || project;
    setIsRendering(true);
    setRenderProgress(4);
    setRenderStage('Submitting render job...');
    const res = await fetch('/api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: target, output_dir: outputDir }),
    });
    const data = await res.json();
    if (data.job_id) {
      await pollRenderJob(data.job_id);
    } else {
      setIsRendering(false);
    }
  };

  const handleGenerateFullVideo = async (projOverride?: ProjectData) => {
    const activeProj = projOverride || project;
    setIsBusy(true);
    setBusyLabel('Preparing scenes & voice for MP4 render...');
    try {
      const joinedSceneScript = (activeProj.scenes || []).map((s) => (s.text || '').trim()).filter(Boolean).join(' ');
      const hasStructuredScenes =
        (activeProj.scenes?.length || 0) >= 1 &&
        (joinedSceneScript === (activeProj.script || '').trim() || !(activeProj.script || '').trim());

      let baseProj: ProjectData = activeProj;
      if (!hasStructuredScenes) {
        const parseRes = await fetch('/api/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            raw_text: activeProj.script,
            title: activeProj.title,
            style: activeProj.style,
            format: activeProj.format,
          }),
        });
        const parsed = await parseRes.json();
        baseProj = parsed.project
          ? {
              ...parsed.project,
              themeRef: activeProj.themeRef,
              output_name: activeProj.output_name,
              voice: activeProj.voice,
              voice_speed: activeProj.voice_speed,
              music_preset: activeProj.music_preset,
              style: activeProj.style,
              format: activeProj.format,
              render_profile: activeProj.render_profile || 'fast_30fps',
              auto_sync_scenes: activeProj.auto_sync_scenes,
              natural_flow: activeProj.natural_flow ?? true,
            }
          : activeProj;
      }
      const synced = await synthesizeProjectAudio(baseProj);
      await handleRenderSingle(synced);
    } finally {
      setBusyLabel('');
      setIsBusy(false);
    }
  };

  const handleRenderBatch = async () => {
    setIsRendering(true);
    setRenderProgress(2);
    setRenderStage('Starting English + Bangla Batch...');
    const res = await fetch('/api/render-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project, output_dir: outputDir }),
    });
    const data = await res.json();
    if (data.job_id) {
      await pollRenderJob(data.job_id);
    } else {
      setIsRendering(false);
    }
  };

  const handleRenderPlatforms = async (platformsOverride?: string[], projOverride?: ProjectData) => {
    const targetProj = projOverride || project;
    const plats = platformsOverride && platformsOverride.length ? platformsOverride : selectedPlatforms;
    setIsRendering(true);
    setRenderProgress(2);
    setRenderStage(`Exporting ${plats.length} platform formats (FB + IG + YT)...`);
    const res = await fetch('/api/render-platforms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: targetProj, platforms: plats, output_dir: outputDir }),
    });
    const data = await res.json();
    if (data.job_id) {
      await pollRenderJob(data.job_id);
    } else {
      setIsRendering(false);
    }
  };

  const handleCopyAllStyles = async (topic?: string): Promise<boolean> => {
    const themesList = meta?.themes || [];
    if (!themesList.length) {
      showNotice('Studio worlds are still loading — try again in a second.', 'error');
      return false;
    }
    const payload = buildAllStylesMatcherPrompt({
      themes: themesList,
      effects: meta?.effects || [],
      stages: meta?.stages || [],
      icons: meta?.icons || [],
      musicPresets: meta?.music_presets || [],
      voices: meta?.voices || [],
      topic,
    });
    try {
      await navigator.clipboard.writeText(payload);
      showNotice(`Copied AI Matcher + all ${themesList.length} Video Worlds (${meta?.effects?.length || 85} slide designs)! Paste into Claude/ChatGPT.`);
      return true;
    } catch {
      setBlueprintTab('export');
      setBlueprintOpen(true);
      return false;
    }
  };

  const handleCopyPureWorldsJson = async (topic?: string): Promise<boolean> => {
    const themesList = meta?.themes || [];
    if (!themesList.length) {
      showNotice('Studio worlds are still loading — try again in a second.', 'error');
      return false;
    }
    const payload = buildPureWorldsCatalogJson({
      themes: themesList,
      effects: meta?.effects || [],
      stages: meta?.stages || [],
      icons: meta?.icons || [],
      musicPresets: meta?.music_presets || [],
      voices: meta?.voices || [],
      topic,
    });
    try {
      await navigator.clipboard.writeText(payload);
      showNotice(`Copied pure Worlds & Slides Directory JSON (${themesList.length} worlds × ${meta?.effects?.length || 85} slides)!`);
      return true;
    } catch {
      setBlueprintTab('export');
      setBlueprintOpen(true);
      return false;
    }
  };

  const importJsonTextAndLoad = async (rawTxt: string, fallbackName = 'project.json') => {
    setIsBusy(true);
    setBusyLabel('Validating AI JSON & resolving media...');
    try {
      const res = await fetch('/api/blueprint/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raw_json: rawTxt, resolve_media: true }),
      });
      const d = await res.json();
      if (res.ok && d.project) {
        const rpt = (d.report || {}) as BlueprintImportReport;
        if (rpt.matched_theme_id) setSaveName(`${rpt.matched_theme_id}.json`);
        loadTemplateProject(d.project as ProjectData);
        const themePart = rpt.matched_theme_name ? ` · World: ${rpt.matched_theme_name}` : '';
        const slidePart = rpt.unique_effects ? ` · ${rpt.unique_effects} unique slides` : '';
        const popPart = rpt.popups_count ? ` · ${rpt.popups_count} pop-ups` : '';
        showNotice(`Loaded ${rpt.scene_count} scenes (${rpt.duration_sec}s)${themePart}${slidePart}${popPart}!`);
      } else {
        const parsed = JSON.parse(rawTxt) as ProjectData;
        loadTemplateProject(parsed);
        showNotice(`Imported ${fallbackName}`);
      }
    } finally {
      setBusyLabel('');
      setIsBusy(false);
    }
  };

  const applyThemeChoice = async (
    theme: ThemeEntry,
    customBlueprint?: ProjectData,
    renderImmediately = false,
    targetMode: 'script' | 'talking_head' = 'script'
  ) => {
    const bp = JSON.parse(JSON.stringify(customBlueprint || theme.blueprint_json)) as ProjectData;
    bp.themeRef = {
      theme_id: theme.id,
      theme_name: theme.name,
      theme_version: theme.version,
      source_url: theme.source_url,
      source_label: theme.source_label,
      category: theme.category,
    };
    if (!bp.render_profile) bp.render_profile = 'fast_30fps';
    setSaveName(`${theme.id}.json`);
    if (targetMode === 'talking_head') {
      setProject((prev) => ({
        ...prev,
        mode: 'talking_head',
        style: bp.style,
        themeRef: bp.themeRef,
        format: prev.talkingHead ? prev.format : bp.format,
      }));
      setView('studio');
    } else {
      loadTemplateProject(bp);
    }

    fetch(`/api/themes/${encodeURIComponent(theme.id)}/use`, { method: 'POST' })
      .then(() => refreshMeta(false))
      .catch(() => {});

    if (renderImmediately && targetMode === 'script') {
      await handleGenerateFullVideo(bp);
    } else {
      showNotice(
        targetMode === 'talking_head'
          ? `Applied ${theme.name} palette & motion style to My Physical Video`
          : `Loaded style: ${theme.name} (${theme.version})`
      );
    }
  };

  const handleToggleFavorite = async (themeId: string) => {
    const res = await fetch(`/api/themes/${encodeURIComponent(themeId)}/favorite`, { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.themes) {
      setMeta((m) => (m ? { ...m, themes: data.themes } : m));
    }
  };

  const handleRenderThemeSample = async (themeId: string) => {
    setIsRendering(true);
    setRenderProgress(12);
    setRenderStage(`Rendering playable sample for ${themeId}...`);
    const res = await fetch(`/api/themes/${encodeURIComponent(themeId)}/render-sample`, { method: 'POST' });
    const data = await res.json();
    if (data.job_id) {
      await pollRenderJob(data.job_id, 'Theme sample MP4 updated!');
    } else {
      setIsRendering(false);
    }
  };

  const handleCreateThemeFromLink = async (payload: {
    source_url: string;
    name: string;
    version: string;
    category: string;
    base_theme_id: string;
    description: string;
    format: string;
    custom_json?: string;
    render_sample: boolean;
  }): Promise<ThemeEntry | null> => {
    const res = await fetch('/api/themes/from-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not create reference theme');
    }
    if (data.themes) {
      setMeta((m) => (m ? { ...m, themes: data.themes } : m));
    }
    showNotice(`Created theme "${data.theme.name}" (${data.theme.version})`);
    if (data.sample_job_id) {
      pollRenderJob(data.sample_job_id, 'Sample video rendered for new theme!').catch(() => {});
    }
    return data.theme as ThemeEntry;
  };

  const handleUploadCustomVoice = async (file: File) => {
    setIsBusy(true);
    setRenderStage('Transcribing your recorded voice with local Whisper...');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload-voice', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Voice upload failed');
      const next: ProjectData = {
        ...project,
        voice: 'custom_upload',
        custom_voice_path: data.path,
        custom_voice_name: data.filename,
        language: data.transcript?.language || project.language,
      };
      await synthesizeProjectAudio(next);
    } catch (err) {
      showNotice(String(err), 'error');
    } finally {
      setRenderStage('');
      setBusyLabel('');
      setIsBusy(false);
    }
  };

  const handleUploadSceneMedia = async (sceneId: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload-media', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setProject((p) => ({
        ...p,
        scenes: p.scenes.map((s) => (s.id === sceneId ? { ...s, data: { ...s.data, mediaSrc: data.url } } : s)),
      }));
      showNotice('Uploaded custom media to scene!');
    }
  };

  const handleUploadTalkingVideo = async (
    file: File,
    opts: {
      bgMode: 'keep' | 'blur' | 'cutout';
      trimSilence: boolean;
      cleanupAudio: boolean;
      langHint: 'auto' | 'english' | 'bangla';
      format: '9:16' | '16:9' | '4:5' | '1:1' | 'custom';
      customWidth?: number;
      customHeight?: number;
      animationStyle: 'smart_mix' | 'split_presenter' | 'floating_only' | 'popup_text_focus' | '3d_floating_hud' | 'screen_zoom_focus';
      presenterPip: boolean;
      autoPopText: boolean;
      speakerTag: string;
      focusKeywords: string[];
    }
  ) => {
    setIsBusy(true);
    setRenderStage('Tracking spoken keywords, generating pop-up text & building visuals...');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('background_mode', opts.bgMode);
      fd.append('trim_silence', String(opts.trimSilence));
      fd.append('cleanup_audio', String(opts.cleanupAudio));
      fd.append('language_hint', opts.langHint);
      fd.append('format', opts.format);
      if (opts.customWidth && opts.customHeight) {
        fd.append('custom_width', String(opts.customWidth));
        fd.append('custom_height', String(opts.customHeight));
      }
      fd.append('animation_style', opts.animationStyle);
      fd.append('presenter_pip', String(opts.presenterPip));
      fd.append('auto_pop_text', String(opts.autoPopText));
      fd.append('speaker_tag', opts.speakerTag);
      fd.append('focus_keywords', opts.focusKeywords.join(','));
      fd.append('style', JSON.stringify(project.style));
      const res = await fetch('/api/mode-b/process', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Talking-head processing failed');

      const next: ProjectData = {
        ...project,
        mode: 'talking_head',
        format: (data.format || opts.format) as ProjectData['format'],
        customWidth: opts.customWidth,
        customHeight: opts.customHeight,
        language: data.language || 'english',
        duration: data.duration,
        output_name: 'talking-head-enhanced.mp4',
        talkingHead: data.talkingHead,
        overlays: data.overlays || [],
        audio_data: data.audio_data,
      };
      setProject(next);
      setAudioUrl(data.talkingHead.processedVideoUrl);
      setSelectedOverlayId(data.overlays?.[0]?.id || null);
      jumpToTime(0);
      setRenderStage('');
      const kwCount = data.talkingHead?.trackedKeywords?.length || data.overlays?.length || 0;
      showNotice(`Tracked ${kwCount} keywords (${data.talkingHead.words.length} words) & built visuals!`);
    } catch (err) {
      showNotice(String(err));
      setRenderStage('');
    } finally {
      setIsBusy(false);
    }
  };

  const handleReprocessModeB = async (action: 'regenerate_overlays' | 'reprocess_video') => {
    if (!project.talkingHead) return;
    setIsBusy(true);
    setRenderStage(action === 'reprocess_video' ? 'Re-rendering format, BG & Whisper sync...' : 'Re-tracking keywords & resolving images/charts...');
    try {
      const res = await fetch('/api/mode-b/reprocess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          duration: project.duration,
          format: project.format,
          customWidth: project.customWidth,
          customHeight: project.customHeight,
          talkingHead: project.talkingHead,
          overlays: project.overlays,
          style: project.style,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reprocess failed');
      const next: ProjectData = {
        ...project,
        format: (data.format || project.format) as ProjectData['format'],
        duration: data.duration || project.duration,
        language: data.language || project.language,
        talkingHead: data.talkingHead || {
          ...project.talkingHead,
          trackedKeywords: data.trackedKeywords || project.talkingHead.trackedKeywords,
          words: data.words || project.talkingHead.words,
          cameraMoves: data.cameraMoves || project.talkingHead.cameraMoves,
        },
        overlays: data.overlays || project.overlays,
        audio_data: data.audio_data || project.audio_data,
      };
      setProject(next);
      if (data.talkingHead?.processedVideoUrl) setAudioUrl(data.talkingHead.processedVideoUrl);
      showNotice(action === 'reprocess_video' ? 'Updated Mode B pipeline & synced!' : 'Refreshed keyword tracking, images & charts!');
      setRenderStage('');
    } finally {
      setIsBusy(false);
    }
  };

  const handleResizeProject = (nextSize: {
    format: ProjectData['format'];
    customWidth?: number;
    customHeight?: number;
    captionBottomPx?: number;
  }) => {
    const dims = resolveProjectDimensions(nextSize);
    const sp = SIZE_PRESETS.find((s) => s.id === nextSize.format);
    const captionBottomPx =
      nextSize.captionBottomPx ??
      sp?.captionBottomPx ??
      (dims.w > dims.h ? 72 : dims.h / Math.max(1, dims.w) <= 1.38 ? 140 : 235);
    setProject((p) => ({
      ...p,
      format: nextSize.format,
      customWidth: nextSize.customWidth,
      customHeight: nextSize.customHeight,
      style: { ...p.style, caption_bottom_px: captionBottomPx },
      talkingHead: p.talkingHead
        ? {
            ...p.talkingHead,
            format: nextSize.format,
            customWidth: nextSize.customWidth,
            customHeight: nextSize.customHeight,
          }
        : p.talkingHead,
    }));
    showNotice(`Resized to ${sp?.shortLabel || 'Custom'} (${dims.w}×${dims.h})`);
  };

  const handleSaveProjectJson = async () => {
    const res = await fetch('/api/projects/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project, filename: saveName }),
    });
    const data = await res.json();
    if (res.ok) {
      showNotice(`Saved ${data.filename}`);
      refreshMeta(false);
    }
  };

  const handleSavePreset = async (preset: StylePreset) => {
    const res = await fetch('/api/presets/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preset }),
    });
    const data = await res.json();
    if (res.ok && data.presets) {
      setMeta((m) => (m ? { ...m, presets: data.presets } : m));
      setProject((p) => ({ ...p, style: data.saved }));
      showNotice(`Saved preset "${preset.label}"`);
    }
  };

  const exportJsonClient = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = saveName || 'project.json';
    a.click();
  };

  const showRightInspector = advancedMode || project.mode === 'talking_head';

  return (
    <div
      className="dl-shell"
      onDragOver={(e) => {
        if (e.dataTransfer.types?.includes('Files')) e.preventDefault();
      }}
      onDrop={async (e) => {
        const f = e.dataTransfer.files?.[0];
        if (!f || !/\.(json|txt)$/i.test(f.name)) return;
        e.preventDefault();
        try {
          await importJsonTextAndLoad(await f.text(), f.name);
        } catch (err) {
          showNotice(`Drop import failed: ${err}`);
        }
      }}
    >
      {/* Clean Top Bar */}
      <header className="dl-topbar">
        <div className="dl-brand">
          <div className="dl-logo">DL</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: '-0.01em' }}>DokkhoLab Studio</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>Sample-First Video Styles · Ready JSON · Verified MP4</div>
          </div>
        </div>

        {/* 3 Clear Navigation Tabs */}
        <div className="dl-tabs">
          <button type="button" className={`dl-tab ${view === 'gallery' ? 'active' : ''}`} onClick={() => setView('gallery')}>
            <LayoutGrid size={13} /> Theme Gallery
          </button>
          <button type="button" className={`dl-tab ${view === 'studio' ? 'active' : ''}`} onClick={() => setView('studio')}>
            <Clapperboard size={13} /> Create Video
          </button>
          <button type="button" className={`dl-tab ${view === 'history' ? 'active' : ''}`} onClick={() => setView('history')}>
            <History size={13} /> Render History ({meta?.recent_renders?.length || 0})
          </button>
        </div>

        {/* Right Controls (Minimal in Simple Mode, Full Controls in Advanced Mode) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {(isBusy || isRendering) && (
            <span className="dl-pill">
              <Loader2 size={11} className="dl-spin" />
              {isRendering ? `Rendering ${Math.round(renderProgress)}%` : 'Working...'}
            </span>
          )}

          <button
            type="button"
            className="dl-btn dl-btn-sm"
            style={{ borderColor: 'rgba(255,107,26,0.48)', color: 'var(--accent-2)' }}
            title="Paste any video link → automatically generate its full multi-slide design JSON & AI remix prompt"
            onClick={() => setInstantLinkOpen(true)}
          >
            <Zap size={12} /> Instant Link to Video
          </button>

          <button
            type="button"
            className="dl-btn dl-btn-sm"
            title="Copy current video JSON directly to clipboard"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(JSON.stringify(project, null, 2));
                showNotice('Copied JSON code to clipboard!');
              } catch {
                setBlueprintTab('export');
                setBlueprintOpen(true);
              }
            }}
          >
            <Copy size={12} /> Copy JSON
          </button>

          <button
            type="button"
            className="dl-btn dl-btn-sm"
            title="Copy AI Prompt + JSON schema to paste into ChatGPT, Claude, or Gemini"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(buildExternalAiPrompt(project));
                showNotice('Copied AI Prompt + JSON! Paste into another AI, then click Paste AI JSON.');
              } catch {
                setBlueprintTab('export');
                setBlueprintOpen(true);
              }
            }}
          >
            <Sparkles size={12} style={{ color: 'var(--accent-2)' }} /> Copy AI Prompt
          </button>

          <button
            type="button"
            className="dl-btn dl-btn-primary dl-btn-sm"
            title="Paste video JSON directly from ChatGPT, Claude, or Gemini (no file upload needed)"
            onClick={() => {
              setBlueprintTab('import');
              setBlueprintOpen(true);
            }}
          >
            <ClipboardPaste size={12} /> Paste AI JSON
          </button>

          <button
            type="button"
            className={`dl-btn dl-btn-sm ${advancedMode ? 'dl-btn-primary' : ''}`}
            onClick={() => setAdvancedMode((v) => !v)}
            title="Show or hide advanced NLE timeline, 85 slide designs, 2,400+ blueprints & multi-platform tools"
          >
            <SlidersHorizontal size={12} /> {advancedMode ? 'Advanced: ON' : 'Advanced'}
          </button>

          {advancedMode && (
            <>
              <button
                type="button"
                className="dl-btn dl-btn-sm"
                onClick={() => {
                  setBlueprintTab('export');
                  setBlueprintOpen(true);
                }}
              >
                <FileJson2 size={12} /> {meta?.blueprints_count || 2400}+ Blueprints
              </button>
              <input className="dl-input" style={{ width: 125, padding: '5px 8px', fontSize: 11.5 }} value={saveName} onChange={(e) => setSaveName(e.target.value)} />
              <button type="button" className="dl-btn dl-btn-sm" onClick={handleSaveProjectJson}>
                <Save size={12} /> Save
              </button>
              <button type="button" className="dl-btn dl-btn-sm" onClick={exportJsonClient} title="Download Project JSON">
                <Download size={12} />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      {view === 'gallery' ? (
        <ThemeGalleryView
          themes={meta?.themes || []}
          categories={meta?.theme_categories || []}
          advancedMode={advancedMode}
          isRendering={isRendering}
          onUseTheme={(theme, customBp) => applyThemeChoice(theme, customBp, false, 'script')}
          onGenerateFromTheme={(theme, customBp) => applyThemeChoice(theme, customBp, true, 'script')}
          onUseForTalkingHead={(theme, customBp) => applyThemeChoice(theme, customBp, false, 'talking_head')}
          onToggleFavorite={handleToggleFavorite}
          onRenderSample={handleRenderThemeSample}
          onCreateFromLink={handleCreateThemeFromLink}
          onOpenLegacyBlueprints={() => {
            setBlueprintTab('export');
            setBlueprintOpen(true);
          }}
          onOpenPasteJson={() => {
            setBlueprintTab('import');
            setBlueprintOpen(true);
          }}
          onCopyAllStyles={() => handleCopyAllStyles()}
          onCopyPureWorldsJson={() => handleCopyPureWorldsJson()}
          onOpenInstantLink={() => setInstantLinkOpen(true)}
        />
      ) : view === 'history' ? (
        <RenderHistoryView
          recentRenders={meta?.recent_renders || []}
          onVerifyRender={async (path) => {
            const r = await fetch('/api/verify-file', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ path }),
            });
            const d = (await r.json()) as VerificationResult;
            if (d.file) {
              setVerification(d);
              setView('studio');
            }
          }}
          onLoadProjectJson={(proj) => {
            loadTemplateProject(proj);
            showNotice('Loaded exact recorded JSON into Studio');
          }}
        />
      ) : (
        <div className="dl-workspace">
          {/* Active Theme Provenance Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '7px 14px',
              background: 'rgba(255,255,255,0.02)',
              borderBottom: '1px solid var(--border)',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span className="dl-pill">
                <Film size={11} /> {project.themeRef?.theme_name || project.style.label || 'Custom Style'} ({project.themeRef?.theme_version || 'v1.0'})
              </span>
              {project.themeRef?.source_url && (
                <a
                  href={project.themeRef.source_url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: '#93c5fd', textDecoration: 'none' }}
                >
                  <ExternalLink size={11} /> {project.themeRef.source_label || project.themeRef.source_url}
                </a>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className="dl-tabs">
                <button
                  type="button"
                  className={`dl-tab ${project.mode === 'script' ? 'active' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => setProject((p) => ({ ...p, mode: 'script' }))}
                >
                  <Clapperboard size={12} /> Script Video
                </button>
                <button
                  type="button"
                  className={`dl-tab ${project.mode === 'talking_head' ? 'active' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => setProject((p) => ({ ...p, mode: 'talking_head' }))}
                >
                  <Video size={12} /> My Physical Video (Pop-Up FX)
                </button>
              </div>
              <button type="button" className="dl-btn dl-btn-sm" onClick={() => setView('gallery')}>
                <LayoutGrid size={12} /> Change Theme
              </button>
            </div>
          </div>

          <div className={showRightInspector ? 'dl-studio-grid' : 'dl-studio-grid-simple'}>
            {project.mode === 'talking_head' ? (
              <ModeBLeftPane
                project={project}
                effects={meta?.effects || []}
                presets={meta?.presets || [DEFAULT_PROJECT.style]}
                selectedOverlayId={selectedOverlayId}
                currentTime={currentTime}
                isBusy={isBusy}
                onProjectChange={setProject}
                onSelectOverlay={setSelectedOverlayId}
                onJumpToTime={jumpToTime}
                onUploadTalkingVideo={handleUploadTalkingVideo}
                onRegenerateAutoEdit={() => handleReprocessModeB('regenerate_overlays')}
                onApplyBackgroundMode={() => handleReprocessModeB('reprocess_video')}
                onSavePreset={handleSavePreset}
                onResetDefaultStyle={() => setProject((p) => ({ ...p, style: { ...DEFAULT_PROJECT.style } }))}
              />
            ) : (
              <ModeAScriptLeftPane
                project={project}
                voices={meta?.voices || []}
                voiceProfiles={meta?.voice_profiles || []}
                voiceCloneStatus={meta?.voice_clone_status || null}
                musicPresets={meta?.music_presets || []}
                effects={meta?.effects || []}
                stages={meta?.stages || []}
                presets={meta?.presets || [DEFAULT_PROJECT.style]}
                selectedSceneId={selectedSceneId}
                outputDir={outputDir}
                isBusy={isBusy}
                advancedMode={advancedMode}
                voiceLocked={voiceLocked}
                onVoiceProfilesChange={(list) => setMeta((m) => (m ? { ...m, voice_profiles: list } : m))}
                onNotice={showNotice}
                onToggleVoiceLock={() => {
                  const nextLocked = !voiceLocked;
                  setVoiceLocked(nextLocked);
                  try {
                    localStorage.setItem('dl_voice_locked', String(nextLocked));
                    const vStr = resolveVoiceSelectValue(project.voice);
                    if (nextLocked && vStr && vStr !== 'custom_upload' && vStr !== 'silent' && !vStr.startsWith('local_clone')) {
                      const isBn = project.language === 'bangla' || vStr.startsWith('bn-');
                      const updated = {
                        en: isBn ? lockedVoices.en : vStr,
                        bn: isBn ? vStr : lockedVoices.bn,
                      };
                      setLockedVoices(updated);
                      localStorage.setItem('dl_locked_en_voice', updated.en);
                      localStorage.setItem('dl_locked_bn_voice', updated.bn);
                    }
                  } catch {
                    // ignore storage restriction
                  }
                  showNotice(nextLocked ? 'Voice Locked across themes & pasted JSON!' : 'Voice Lock turned off');
                }}
                onProjectChange={(nextProj) => {
                  const nextV = resolveVoiceSelectValue(nextProj.voice);
                  const curV = resolveVoiceSelectValue(project.voice);
                  if (
                    voiceLocked &&
                    nextV &&
                    nextV !== curV &&
                    nextV !== 'custom_upload' &&
                    nextV !== 'silent' &&
                    !nextV.startsWith('local_clone')
                  ) {
                    const isBn = nextProj.language === 'bangla' || nextV.startsWith('bn-');
                    const updated = {
                      en: isBn ? lockedVoices.en : nextV,
                      bn: isBn ? nextV : lockedVoices.bn,
                    };
                    setLockedVoices(updated);
                    try {
                      localStorage.setItem('dl_locked_en_voice', updated.en);
                      localStorage.setItem('dl_locked_bn_voice', updated.bn);
                    } catch {
                      // ignore
                    }
                  }
                  setProject(nextProj);
                }}
                onSelectScene={setSelectedSceneId}
                onJumpToTime={jumpToTime}
                onAutoParseScript={handleAutoParseScript}
                onBuildExplanatory={handleBuildExplanatory}
                onGenerateFullVideo={() => handleGenerateFullVideo()}
                onSyncVoiceAndAudio={() => synthesizeProjectAudio(project)}
                onUploadCustomVoice={handleUploadCustomVoice}
                onUploadSceneMedia={handleUploadSceneMedia}
                onOutputDirChange={setOutputDir}
                onPickFolder={async () => {
                  const r = await fetch('/api/pick-folder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ initial: outputDir }) });
                  const d = await r.json();
                  if (d.path) setOutputDir(d.path);
                }}
                onSavePreset={handleSavePreset}
                onResetDefaultStyle={() => setProject((p) => ({ ...p, style: { ...DEFAULT_PROJECT.style } }))}
                onApplyEditedJson={async (rawTxt) => {
                  await importJsonTextAndLoad(rawTxt, 'edited-blueprint.json');
                }}
                onCopyAllStyles={() => handleCopyAllStyles()}
              />
            )}

            <LiveStagePanel
              project={project}
              currentTime={currentTime}
              seekVersion={seekVersion}
              isPlaying={isPlaying}
              audioUrl={audioUrl}
              renderProgress={renderProgress}
              renderStage={renderStage}
              isRendering={isRendering}
              advancedMode={advancedMode}
              verification={verification}
              selectedPlatforms={selectedPlatforms}
              onTogglePlatform={togglePlatform}
              onTimeChange={setCurrentTime}
              onPlayingChange={setIsPlaying}
              onJumpToScene={jumpToTime}
              onResizeProject={handleResizeProject}
              onRenderProfileChange={(rp) => setProject((p) => ({ ...p, render_profile: rp, fps: rp === 'master_60fps' ? 60 : 30 }))}
              onRenderSingle={() => handleRenderSingle()}
              onRenderBatch={handleRenderBatch}
              onRenderPlatforms={() => handleRenderPlatforms()}
            />

            {showRightInspector && (
              project.mode === 'talking_head' ? (
                <ModeBOverlayInspector
                  project={project}
                  effects={meta?.effects || []}
                  selectedOverlayId={selectedOverlayId}
                  currentTime={currentTime}
                  onProjectChange={setProject}
                  onSelectOverlay={setSelectedOverlayId}
                  onJumpToTime={jumpToTime}
                />
              ) : (
                <ModeASceneInspector
                  project={project}
                  effects={meta?.effects || []}
                  stages={meta?.stages || []}
                  transitions={meta?.transitions || []}
                  cameraRigs={meta?.camera_rigs || []}
                  icons={meta?.icons || []}
                  selectedSceneId={selectedSceneId}
                  onProjectChange={setProject}
                  onSelectScene={setSelectedSceneId}
                  onJumpToTime={jumpToTime}
                  onUploadSceneMedia={handleUploadSceneMedia}
                />
              )
            )}
          </div>

          {(advancedMode || project.mode === 'talking_head') && (
            <TimelineDock
              project={project}
              currentTime={currentTime}
              selectedSceneId={selectedSceneId}
              selectedOverlayId={selectedOverlayId}
              onSeek={jumpToTime}
              onSelectScene={setSelectedSceneId}
              onSelectOverlay={setSelectedOverlayId}
            />
          )}
        </div>
      )}

      <BlueprintModal
        open={blueprintOpen}
        initialTab={blueprintTab}
        currentProject={project}
        stages={meta?.stages || []}
        musicPresets={meta?.music_presets || []}
        themes={meta?.themes || []}
        effects={meta?.effects || []}
        icons={meta?.icons || []}
        voices={meta?.voices || []}
        onClose={() => setBlueprintOpen(false)}
        onImportProject={(imported: ProjectData, report: BlueprintImportReport) => {
          if (report.matched_theme_id) setSaveName(`${report.matched_theme_id}.json`);
          loadTemplateProject(imported);
          const themePart = report.matched_theme_name ? ` · World: ${report.matched_theme_name}` : '';
          const slidePart = report.unique_effects ? ` · ${report.unique_effects} unique slides` : '';
          const popPart = report.popups_count ? ` · ${report.popups_count} pop-ups` : '';
          const reasonPart = report.match_reason ? ` — ${report.match_reason.slice(0, 90)}` : '';
          showNotice(`Loaded ${report.scene_count} scenes (${report.duration_sec}s)${themePart}${slidePart}${popPart} · ${report.media_resolved} visuals${reasonPart}`);
        }}
        onImportAndRenderSingle={(imported: ProjectData, report: BlueprintImportReport) => {
          loadTemplateProject(imported);
          showNotice(`Imported ${report.scene_count} scenes — rendering MP4 now...`);
          handleGenerateFullVideo(imported);
        }}
        onImportAndRenderPlatforms={(imported: ProjectData, _report: BlueprintImportReport, plats: string[]) => {
          loadTemplateProject(imported);
          setSelectedPlatforms(plats);
          handleRenderPlatforms(plats, imported);
        }}
      />

      <InstantLinkModal
        open={instantLinkOpen}
        categories={meta?.theme_categories || []}
        isRendering={isRendering}
        onClose={() => setInstantLinkOpen(false)}
        onNotice={showNotice}
        onOpenPasteAiJson={() => {
          setBlueprintTab('import');
          setBlueprintOpen(true);
        }}
        onSaveToLibrary={handleCreateThemeFromLink}
        onLoadProject={(imported, renderNow) => {
          setSaveName(`${imported.id}.json`);
          loadTemplateProject(imported);
          if (renderNow) {
            handleGenerateFullVideo(imported);
          } else {
            showNotice(`Loaded Instant Link design (${imported.scenes.length} slides) into Create Video!`);
          }
        }}
      />

      {/* Persistent Floating Bottom-Right Corner Activity & Completion Pop-Up */}
      {(isBusy || isRendering || notice) && (
        <div
          role="status"
          aria-live="polite"
          className={`dl-corner-toast ${
            isBusy || isRendering ? 'loading' : notice?.kind === 'error' ? 'error' : 'done'
          }`}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9, minWidth: 0 }}>
              {isBusy || isRendering ? (
                <Loader2 size={17} className="dl-spin" style={{ color: 'var(--accent-2)', flexShrink: 0, marginTop: 1 }} />
              ) : notice?.kind === 'error' ? (
                <AlertTriangle size={17} style={{ color: '#f87171', flexShrink: 0, marginTop: 1 }} />
              ) : (
                <CheckCircle2 size={17} style={{ color: '#4ade80', flexShrink: 0, marginTop: 1 }} />
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
                  {isRendering
                    ? `Rendering MP4 (${Math.round(renderProgress)}%)...`
                    : isBusy
                      ? 'Loading · Please wait...'
                      : notice?.kind === 'error'
                        ? 'Action Failed'
                        : 'Finished!'}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2, lineHeight: 1.35, wordBreak: 'break-word' }}>
                  {isBusy || isRendering
                    ? busyLabel || renderStage || 'Processing request...'
                    : notice?.text}
                </div>
              </div>
            </div>
            {!isBusy && !isRendering && notice && (
              <button
                type="button"
                aria-label="Dismiss notification"
                className="dl-btn dl-btn-sm"
                style={{ padding: '2px 5px', flexShrink: 0 }}
                onClick={() => setNotice(null)}
              >
                <X size={12} />
              </button>
            )}
          </div>
          {isRendering && (
            <div className="dl-progress-track">
              <div className="dl-progress-fill" style={{ width: `${Math.max(4, renderProgress)}%` }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
