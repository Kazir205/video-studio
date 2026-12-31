import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  FileText,
  ImagePlus,
  Loader2,
  Lock,
  Mic,
  Plus,
  Sparkles,
  Square,
  Trash2,
  Unlock,
  Upload,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  buildExternalAiPrompt,
  CAPTION_STYLE_OPTIONS,
  resolveProjectDimensions,
  resolveVoiceSelectValue,
  SIZE_PRESETS,
  type BilingualScriptResponse,
  type CameraRigId,
  type EffectCatalogEntry,
  type EffectId,
  type ProjectData,
  type StageCatalogEntry,
  type StageStyleId,
  type StudioScene,
  type StylePreset,
  type TransitionId,
  type VoiceCloneProfile,
  type VoiceCloneStatus,
  type VoiceEnergyId,
  type WorldChromeId,
  type LayoutVariantId,
  type AnimationPresetId,
} from '../types/studio';
import { StyleAndPresetsDrawer } from './StyleAndPresetsDrawer';
import { VoiceClonePanel } from './VoiceClonePanel';
import { CHARTS_CATALOG } from './Charts/catalog';
import { LIVE_ASSETS_CATALOG } from './LiveAssets/catalog';

interface ModeAScriptStudioProps {
  project: ProjectData;
  voices: Array<{ id: string; label: string; lang: string }>;
  voiceProfiles?: VoiceCloneProfile[];
  voiceCloneStatus?: VoiceCloneStatus | null;
  musicPresets: Array<{ id: string; label: string; mood: string }>;
  effects: EffectCatalogEntry[];
  stages: StageCatalogEntry[];
  presets: StylePreset[];
  selectedSceneId: string | null;
  outputDir: string;
  isBusy: boolean;
  advancedMode?: boolean;
  voiceLocked?: boolean;
  onToggleVoiceLock?: () => void;
  onVoiceProfilesChange?: (profiles: VoiceCloneProfile[]) => void;
  onNotice?: (msg: string) => void;
  onProjectChange: (next: ProjectData) => void;
  onSelectScene: (id: string) => void;
  onJumpToTime: (t: number) => void;
  onAutoParseScript: () => void;
  onBuildExplanatory?: (targetMinutes: number) => void;
  onGenerateFullVideo: () => void;
  onSyncVoiceAndAudio: () => void;
  onUploadCustomVoice: (file: File) => void;
  onUploadSceneMedia: (sceneId: string, file: File) => void;
  onOutputDirChange: (dir: string) => void;
  onPickFolder: () => void;
  onSavePreset: (preset: StylePreset) => void;
  onResetDefaultStyle: () => void;
  onApplyEditedJson?: (rawText: string) => Promise<void>;
  onCopyAllStyles?: () => Promise<boolean>;
}

export const ModeAScriptLeftPane: React.FC<ModeAScriptStudioProps> = ({
  project,
  voices,
  voiceProfiles = [],
  voiceCloneStatus = null,
  musicPresets,
  stages,
  presets,
  selectedSceneId,
  outputDir,
  isBusy,
  advancedMode = false,
  voiceLocked = true,
  onToggleVoiceLock,
  onVoiceProfilesChange,
  onNotice,
  onProjectChange,
  onSelectScene,
  onJumpToTime,
  onAutoParseScript,
  onBuildExplanatory,
  onGenerateFullVideo,
  onSyncVoiceAndAudio,
  onUploadCustomVoice,
  onOutputDirChange,
  onPickFolder,
  onSavePreset,
  onResetDefaultStyle,
  onApplyEditedJson,
  onCopyAllStyles,
}) => {
  const [leftTab, setLeftTab] = useState<'script' | 'style'>('script');
  const [showJsonBox, setShowJsonBox] = useState(false);
  const [jsonDraft, setJsonDraft] = useState('');
  const [jsonErr, setJsonErr] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedAiPrompt, setCopiedAiPrompt] = useState(false);
  const [copiedAllStyles, setCopiedAllStyles] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [micError, setMicError] = useState('');
  const [showVoiceScript, setShowVoiceScript] = useState(false);
  const [voiceScripts, setVoiceScripts] = useState<BilingualScriptResponse | null>(null);
  const [loadingScripts, setLoadingScripts] = useState(false);
  const [scriptLangView, setScriptLangView] = useState<'both' | 'en' | 'bn'>('both');
  const [copiedLang, setCopiedLang] = useState<'en' | 'bn' | ''>('');
  const [activeBeatIdx, setActiveBeatIdx] = useState<number>(-1);
  const [targetMinutes, setTargetMinutes] = useState<number>(0);
  const [busyOp, setBusyOp] = useState<'build' | 'parse' | 'generate' | 'sync' | 'json' | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  const patch = (p: Partial<ProjectData>) => onProjectChange({ ...project, ...p });

  useEffect(() => {
    if (!isBusy) setBusyOp(null);
  }, [isBusy]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Track currently playing scene highlight gently inside Bilingual Teleprompter drawer
  useEffect(() => {
    if (!showVoiceScript || !voiceScripts?.scenes?.length) return;
    const onPlayhead = (ev: Event) => {
      const t = Number((ev as CustomEvent<number>).detail || 0);
      const found = voiceScripts.scenes.findIndex((b) => t >= b.start && t < b.end);
      setActiveBeatIdx((prev) => (prev === found ? prev : found));
    };
    window.addEventListener('dl-playhead', onPlayhead);
    return () => window.removeEventListener('dl-playhead', onPlayhead);
  }, [showVoiceScript, voiceScripts]);

  const fetchBilingualScripts = async () => {
    setShowVoiceScript(true);
    setLoadingScripts(true);
    try {
      const res = await fetch('/api/teleprompter-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project }),
      });
      const data = await res.json();
      if (res.ok && data.scenes) {
        setVoiceScripts(data as BilingualScriptResponse);
      }
    } finally {
      setLoadingScripts(false);
    }
  };

  const startMicRecording = async () => {
    setMicError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError('Browser mic capture unavailable in this context. Use audio file upload below.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        if (blob.size > 512) {
          const ext = (rec.mimeType || '').includes('mp4') ? 'm4a' : 'webm';
          const file = new File([blob], `mic-voiceover-${Date.now()}.${ext}`, { type: blob.type || 'audio/webm' });
          onUploadCustomVoice(file);
        }
      };
      rec.start(250);
      setRecordSec(0);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => setRecordSec((s) => s + 1), 1000);
    } catch (err) {
      setMicError(`Mic permission blocked or missing: ${String(err)}`);
    }
  };

  const stopMicRecording = () => {
    setIsRecording(false);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const copyScript = async (which: 'en' | 'bn') => {
    if (!voiceScripts) return;
    const text = which === 'en' ? voiceScripts.full_script_en : voiceScripts.full_script_bn;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLang(which);
      setTimeout(() => setCopiedLang(''), 1800);
    } catch {
      // Ignore clipboard permission fallback
    }
  };

  return (
    <aside className="dl-pane">
      {advancedMode && (
        <div className="dl-pane-header">
          <div className="dl-tabs" style={{ width: '100%' }}>
            <button type="button" className={`dl-tab ${leftTab === 'script' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setLeftTab('script')}>
              Script &amp; Voice
            </button>
            <button type="button" className={`dl-tab ${leftTab === 'style' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setLeftTab('style')}>
              Style &amp; Presets
            </button>
          </div>
        </div>
      )}

      <div className="dl-pane-body">
        {leftTab === 'script' || !advancedMode ? (
          <>
            {!advancedMode && (
              <label className="dl-field">
                <span className="dl-label">Video Title</span>
                <input className="dl-input" value={project.title} onChange={(e) => patch({ title: e.target.value })} />
              </label>
            )}

            {/* Quick Top Video Size Selector (Mobile, YouTube, Instagram, Square, Custom) */}
            <div className="dl-field">
              <div className="dl-label" style={{ marginBottom: 0 }}>
                <span>Video Size (Mobile / YouTube / IG)</span>
                <span style={{ fontSize: 10.5, color: 'var(--accent-2)' }}>
                  {(() => {
                    const d = resolveProjectDimensions(project);
                    return `${d.w}×${d.h}`;
                  })()}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                {SIZE_PRESETS.map((sp) => {
                  const active = project.format === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      className={`dl-btn dl-btn-sm ${active ? 'dl-btn-primary' : ''}`}
                      style={{ padding: '5px 4px', justifyContent: 'center', fontSize: 10.5 }}
                      title={sp.label}
                      onClick={() =>
                        patch({
                          format: sp.id,
                          customWidth: undefined,
                          customHeight: undefined,
                          style: { ...project.style, caption_bottom_px: sp.captionBottomPx },
                        })
                      }
                    >
                      {sp.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="dl-field">
              <div className="dl-label">
                <span>Topic or Script (English / বাংলা)</span>
                <span className="dl-pill">{project.language === 'bangla' ? 'বাংলা (BD)' : 'ENGLISH'}</span>
              </div>
              <textarea
                rows={advancedMode ? 5 : 4}
                className="dl-textarea"
                placeholder="Paste a full script OR write a topic (e.g. 'How AI Agents save 10x time' / 'বাংলাদেশে AI এজেন্ট কীভাবে কাজ করে')..."
                value={project.script}
                onChange={(e) => patch({ script: e.target.value })}
              />

              {/* Broad Video Duration Pills: Auto, 1m, 2m, 3m, 5m, 10m */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 4 }}>
                <div className="dl-label" style={{ marginBottom: 0 }}>
                  <span>Target Video Length</span>
                  <span style={{ fontSize: 10.5, color: 'var(--accent-2)' }}>
                    {targetMinutes > 0 ? `${targetMinutes} Min Explainer` : 'Auto Fit Script'}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4 }}>
                  {[
                    { val: 0, label: 'Auto' },
                    { val: 1, label: '1m' },
                    { val: 2, label: '2m' },
                    { val: 3, label: '3m' },
                    { val: 5, label: '5m' },
                    { val: 10, label: '10m' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      className={`dl-btn dl-btn-sm ${targetMinutes === opt.val ? 'dl-btn-primary' : ''}`}
                      style={{ padding: '5px 4px', justifyContent: 'center', fontSize: 11 }}
                      onClick={() => setTargetMinutes(opt.val)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
                <button
                  type="button"
                  className="dl-btn dl-btn-sm"
                  onClick={() => {
                    setBusyOp('build');
                    if (onBuildExplanatory) onBuildExplanatory(targetMinutes);
                    else onAutoParseScript();
                  }}
                  disabled={isBusy}
                  title="Expand topic or script into structured explanatory hook, numbers, visuals and outro"
                >
                  {isBusy && busyOp === 'build' ? <Loader2 size={12} className="dl-spin" /> : <Wand2 size={12} />}
                  {isBusy && busyOp === 'build'
                    ? 'Building Storyboard...'
                    : targetMinutes > 0
                      ? `Build ${targetMinutes}m Explainer`
                      : 'Build Explainer'}
                </button>
                <button
                  type="button"
                  className="dl-btn dl-btn-sm"
                  onClick={() => {
                    setBusyOp('parse');
                    onAutoParseScript();
                  }}
                  disabled={isBusy}
                >
                  {isBusy && busyOp === 'parse' ? <Loader2 size={12} className="dl-spin" /> : <Wand2 size={12} />}
                  {isBusy && busyOp === 'parse' ? 'Splitting Script...' : 'Split Exact Script'}
                </button>
              </div>
              <button
                type="button"
                className="dl-btn dl-btn-primary"
                style={{ width: '100%', marginTop: 4 }}
                onClick={() => {
                  setBusyOp('generate');
                  onGenerateFullVideo();
                }}
                disabled={isBusy}
              >
                {isBusy && busyOp === 'generate' ? <Loader2 size={13} className="dl-spin" /> : <Zap size={13} />}
                {isBusy && busyOp === 'generate' ? 'Generating Video & Voice...' : 'Generate Verified MP4 Video'}
              </button>
            </div>

            {!advancedMode && project.scenes.length > 0 && (() => {
              const activeBeat = project.scenes.find((s) => s.id === selectedSceneId) || project.scenes[0];
              return (
                <div className="dl-field">
                  <span className="dl-label">
                    <span>Scene Beats ({project.scenes.length})</span>
                    <span style={{ fontSize: 10, color: 'var(--muted)' }}>Click to preview &amp; edit</span>
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 170, overflowY: 'auto', paddingRight: 2 }}>
                    {project.scenes.map((sc, idx) => {
                      const isSel = sc.id === (activeBeat?.id || selectedSceneId);
                      return (
                        <div
                          key={sc.id}
                          onClick={() => {
                            onSelectScene(sc.id);
                            onJumpToTime(sc.start + 0.05);
                          }}
                          style={{
                            padding: '7px 9px',
                            borderRadius: 9,
                            border: `1px solid ${isSel ? 'var(--accent)' : 'var(--border)'}`,
                            background: isSel ? 'rgba(255,107,26,0.10)' : '#0c1016',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 3,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontFamily: 'JetBrainsMonoLocal, monospace', color: 'var(--accent-2)' }}>
                            <span>#{idx + 1} · {sc.data?.title || sc.microLabel}</span>
                            <span>{sc.start.toFixed(1)}s–{sc.end.toFixed(1)}s</span>
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--text)', lineHeight: 1.35 }}>{sc.text}</div>
                        </div>
                      );
                    })}
                  </div>
                  {activeBeat && (
                    <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 6 }}>
                        <input
                          className="dl-input"
                          placeholder="Beat Headline"
                          value={String(activeBeat.data?.title || '')}
                          onChange={(e) => {
                            const val = e.target.value;
                            patch({
                              scenes: project.scenes.map((s) =>
                                s.id === activeBeat.id ? { ...s, data: { ...s.data, title: val } } : s
                              ),
                            });
                          }}
                        />
                        <input
                          className="dl-input"
                          placeholder="Stat (e.g. 10x)"
                          value={String(activeBeat.data?.number || '')}
                          onChange={(e) => {
                            const val = e.target.value;
                            patch({
                              scenes: project.scenes.map((s) =>
                                s.id === activeBeat.id ? { ...s, data: { ...s.data, number: val } } : s
                              ),
                            });
                          }}
                        />
                      </div>
                      <textarea
                        rows={2}
                        className="dl-textarea"
                        placeholder="Spoken narration for this scene..."
                        value={activeBeat.text}
                        onChange={(e) => {
                          const val = e.target.value;
                          const nextScenes = project.scenes.map((s) => (s.id === activeBeat.id ? { ...s, text: val } : s));
                          patch({ scenes: nextScenes, script: nextScenes.map((s) => s.text).join(' ') });
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Stage + Format Controls (Advanced Only) */}
            {advancedMode && (
              <div className="dl-field">
                <span className="dl-label">Default Stage Environment ({stages.length || 25} Visual Worlds)</span>
                <select
                  className="dl-select"
                  value={project.stageStyle || project.style.stage_id || 'dokkholab_grid'}
                  onChange={(e) => {
                    const stId = e.target.value as StageStyleId;
                    const found = stages.find((s) => s.id === stId);
                    patch({
                      stageStyle: stId,
                      style: found
                        ? {
                            ...project.style,
                            stage_id: stId,
                            bg_color: found.bg,
                            card_bg: found.cardBg === 'transparent' ? 'rgba(255,255,255,0.04)' : found.cardBg,
                            text_color: found.text,
                            muted_color: found.muted,
                            accent_color: found.accent,
                            accent_secondary: found.accent2,
                          }
                        : project.style,
                    });
                  }}
                >
                  {stages.map((st) => (
                    <option key={st.id} value={st.id}>{st.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="dl-field">
              <div className="dl-label" style={{ marginBottom: 4 }}>
                <span>Voice (One Consistent Voice)</span>
                {onToggleVoiceLock && (
                  <button
                    type="button"
                    className={`dl-btn dl-btn-sm ${voiceLocked ? 'dl-btn-primary' : ''}`}
                    style={{ padding: '2px 8px', fontSize: 10.5 }}
                    onClick={onToggleVoiceLock}
                    title="Keep your chosen voice even when switching themes or pasting AI JSON"
                  >
                    {voiceLocked ? <Lock size={10} /> : <Unlock size={10} />}
                    {voiceLocked ? 'Voice Locked' : 'Lock Voice'}
                  </button>
                )}
              </div>
              <select
                className="dl-select"
                value={resolveVoiceSelectValue(project.voice)}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v.startsWith('local_clone:')) {
                    const pid = v.split(':')[1] || '';
                    const found = voiceProfiles.find((p) => p.profile_id === pid);
                    patch({
                      voice: { provider: 'local_clone', profile_id: pid, fallback_voice: project.language === 'bangla' ? 'bn-BD-PradeepNeural' : 'en-US-AndrewMultilingualNeural' },
                      voice_profile_id: pid,
                      voice_attribution: found?.attribution || 'AI cloned voice (Kazi, mit Einwilligung)',
                    });
                  } else {
                    patch({ voice: v, voice_attribution: '' });
                  }
                }}
              >
                {voiceProfiles.length > 0 && (
                  <optgroup label="AI Cloned Voices (Kazi · Local Free)">
                    {voiceProfiles.map((p) => (
                      <option key={p.profile_id} value={`local_clone:${p.profile_id}`}>
                        {p.name} ({p.attribution})
                      </option>
                    ))}
                  </optgroup>
                )}
                {voices.map((v) => (
                  <option key={v.id} value={v.id}>{v.label}</option>
                ))}
              </select>
              {project.voice_attribution && (
                <div style={{ fontSize: 11, color: '#d8b4fe', marginTop: 4 }}>
                  Active Voice Label: <strong>{project.voice_attribution}</strong>
                </div>
              )}
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, marginTop: 4, color: 'var(--muted)' }}>
                <input
                  type="checkbox"
                  checked={project.consistent_voice ?? true}
                  onChange={(e) => patch({ consistent_voice: e.target.checked })}
                  style={{ accentColor: 'var(--accent)' }}
                />
                Steady Single Voice (Same Tone, Loudness &amp; Pace Across All Scenes)
              </label>

              <VoiceClonePanel
                project={project}
                profiles={voiceProfiles}
                status={voiceCloneStatus}
                onProfilesUpdated={(list) => onVoiceProfilesChange?.(list)}
                onSelectClonedVoice={(prof) =>
                  patch({
                    voice: {
                      provider: 'local_clone',
                      profile_id: prof.profile_id,
                      fallback_voice: project.language === 'bangla' ? 'bn-BD-PradeepNeural' : 'en-US-AndrewMultilingualNeural',
                    },
                    voice_profile_id: prof.profile_id,
                    voice_attribution: prof.attribution,
                  })
                }
                onNotice={(msg) => onNotice?.(msg)}
              />

              {/* Manual Voice Recording + Bilingual Perfect-Fit Teleprompter Script (Advanced Only) */}
              {advancedMode && (
                <div className="dl-card" style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 7, borderColor: 'rgba(255,107,26,0.28)' }}>
                  <div className="dl-label" style={{ marginBottom: 0 }}>
                    <span>Manual Voice Adding &amp; Script Fit</span>
                    <span style={{ color: 'var(--accent-2)', fontSize: 10 }}>BN + EN</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {!isRecording ? (
                      <button type="button" className="dl-btn dl-btn-sm" onClick={startMicRecording} disabled={isBusy}>
                        <Mic size={12} style={{ color: '#f87171' }} /> Record Mic
                      </button>
                    ) : (
                      <button type="button" className="dl-btn dl-btn-danger dl-btn-sm" onClick={stopMicRecording}>
                        <Square size={11} /> Stop ({recordSec}s)
                      </button>
                    )}

                    <label className="dl-btn dl-btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={12} /> {project.custom_voice_name ? 'Replace Audio' : 'Upload Audio'}
                      <input
                        type="file"
                        accept="audio/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onUploadCustomVoice(file);
                        }}
                      />
                    </label>
                  </div>

                  <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" onClick={fetchBilingualScripts} disabled={loadingScripts || !project.scenes.length}>
                    <FileText size={12} /> {loadingScripts ? 'Fitting EN + BN Script...' : 'Get Perfect-Fit Script (EN + BN)'}
                  </button>

                  {project.custom_voice_name && (
                    <div style={{ fontSize: 11, color: '#4ade80' }}>
                      Active Custom Voice: {project.custom_voice_name} (Whisper Synced)
                    </div>
                  )}
                  {micError && (
                    <div style={{ fontSize: 11, color: '#f87171' }}>{micError}</div>
                  )}
                </div>
              )}
            </div>

            {showVoiceScript && voiceScripts && (
              <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 8, borderColor: 'var(--accent)', background: '#0b1016' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-2)' }}>
                    Teleprompter Script ({voiceScripts.summary.total_duration}s · {voiceScripts.summary.scene_count} beats)
                  </span>
                  <button type="button" className="dl-btn dl-btn-sm" style={{ padding: '3px 6px' }} onClick={() => setShowVoiceScript(false)}>
                    <X size={12} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 4 }}>
                  <button type="button" className={`dl-tab ${scriptLangView === 'both' ? 'active' : ''}`} style={{ flex: 1, fontSize: 10.5, padding: '4px 6px' }} onClick={() => setScriptLangView('both')}>
                    Both
                  </button>
                  <button type="button" className={`dl-tab ${scriptLangView === 'en' ? 'active' : ''}`} style={{ flex: 1, fontSize: 10.5, padding: '4px 6px' }} onClick={() => setScriptLangView('en')}>
                    English ({voiceScripts.summary.en_total_words}w)
                  </button>
                  <button type="button" className={`dl-tab ${scriptLangView === 'bn' ? 'active' : ''}`} style={{ flex: 1, fontSize: 10.5, padding: '4px 6px' }} onClick={() => setScriptLangView('bn')}>
                    বাংলা ({voiceScripts.summary.bn_total_words}w)
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button type="button" className="dl-btn dl-btn-sm" onClick={() => copyScript('en')}>
                    {copiedLang === 'en' ? <Check size={11} /> : <Copy size={11} />} Copy EN (~{voiceScripts.summary.recommended_en_wpm} wpm)
                  </button>
                  <button type="button" className="dl-btn dl-btn-sm" onClick={() => copyScript('bn')}>
                    {copiedLang === 'bn' ? <Check size={11} /> : <Copy size={11} />} Copy বাংলা (~{voiceScripts.summary.recommended_bn_wpm} wpm)
                  </button>
                </div>

                <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {voiceScripts.scenes.map((b, idx) => {
                    const isLive = idx === activeBeatIdx;
                    return (
                      <div
                        key={b.id}
                        onClick={() => onJumpToTime(b.start + 0.05)}
                        style={{
                          padding: '8px 9px',
                          borderRadius: 8,
                          cursor: 'pointer',
                          border: `1px solid ${isLive ? 'var(--accent)' : 'var(--border)'}`,
                          background: isLive ? 'rgba(255,107,26,0.12)' : 'rgba(255,255,255,0.02)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'JetBrainsMonoLocal, monospace', color: 'var(--accent-2)' }}>
                          <span>#{b.index} {b.start.toFixed(1)}s → {b.end.toFixed(1)}s ({b.duration}s)</span>
                          <span>{b.voiceEnergy.toUpperCase()}</span>
                        </div>
                        {(scriptLangView === 'both' || scriptLangView === 'en') && (
                          <div style={{ fontSize: 11.5, lineHeight: 1.4, color: 'var(--text)' }}>
                            <strong style={{ color: '#93c5fd' }}>EN ({b.en.words}/{b.en.targetWords}w):</strong> {b.en.text}
                          </div>
                        )}
                        {(scriptLangView === 'both' || scriptLangView === 'bn') && (
                          <div style={{ fontSize: 12, lineHeight: 1.45, color: '#fde68a', fontFamily: 'HindSiliguriLocal, NotoSansBengaliLocal, sans-serif' }}>
                            <strong>বাংলা ({b.bn.words}/{b.bn.targetWords}w):</strong> {b.bn.text}
                          </div>
                        )}
                        <div style={{ fontSize: 10, color: 'var(--muted)' }}>Cue: {b.cue}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Broad Options: Language + Format + Captions + Music */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label className="dl-field">
                <span className="dl-label">Language</span>
                <select
                  className="dl-select"
                  value={project.language || 'english'}
                  onChange={(e) => {
                    const lang = e.target.value as 'english' | 'bangla';
                    const vSel = resolveVoiceSelectValue(project.voice);
                    const isClone = vSel.startsWith('local_clone');
                    const isCustom = vSel === 'custom_upload' || vSel === 'silent';
                    const isCurBn = vSel.startsWith('bn-');
                    let lockedBn = 'bn-BD-PradeepNeural';
                    let lockedEn = 'en-US-AndrewMultilingualNeural';
                    try {
                      lockedBn = localStorage.getItem('dl_locked_bn_voice') || lockedBn;
                      lockedEn = localStorage.getItem('dl_locked_en_voice') || lockedEn;
                    } catch {
                      // ignore storage restriction
                    }
                    const nextVoice: ProjectData['voice'] =
                      isClone || isCustom
                        ? project.voice
                        : lang === 'bangla'
                          ? isCurBn
                            ? project.voice
                            : voiceLocked
                              ? lockedBn
                              : 'bn-BD-PradeepNeural'
                          : isCurBn || !vSel
                            ? voiceLocked
                              ? lockedEn
                              : 'en-US-AndrewMultilingualNeural'
                            : project.voice;
                    patch({ language: lang, voice: nextVoice });
                  }}
                >
                  <option value="english">English</option>
                  <option value="bangla">বাংলা (Bangladeshi BD)</option>
                </select>
              </label>
              <label className="dl-field">
                <span className="dl-label">Video Size &amp; Platform</span>
                <select
                  className="dl-select"
                  value={project.format}
                  onChange={(e) => {
                    const f = e.target.value as ProjectData['format'];
                    const match = SIZE_PRESETS.find((s) => s.id === f);
                    patch({
                      format: f,
                      customWidth: f === 'custom' ? project.customWidth || 1080 : undefined,
                      customHeight: f === 'custom' ? project.customHeight || 1920 : undefined,
                      style: match ? { ...project.style, caption_bottom_px: match.captionBottomPx } : project.style,
                    });
                  }}
                >
                  <option value="9:16">Mobile / Reels / Shorts (9:16 · 1080×1920)</option>
                  <option value="16:9">YouTube Widescreen (16:9 · 1920×1080)</option>
                  <option value="4:5">Instagram &amp; FB Feed (4:5 · 1080×1350)</option>
                  <option value="1:1">Square Feed (1:1 · 1080×1080)</option>
                  <option value="custom">Custom Dimensions (W×H)</option>
                </select>
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label className="dl-field">
                <span className="dl-label">Caption Style</span>
                <select
                  className="dl-select"
                  value={project.style.caption_style}
                  onChange={(e) => patch({ style: { ...project.style, caption_style: e.target.value as ProjectData['style']['caption_style'] } })}
                >
                  {CAPTION_STYLE_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>
              <label className="dl-field">
                <span className="dl-label"><span>Speed</span><span>{project.voice_speed.toFixed(2)}x</span></span>
                <input type="range" min={0.8} max={1.3} step={0.05} value={project.voice_speed} onChange={(e) => patch({ voice_speed: Number(e.target.value) })} style={{ accentColor: 'var(--accent)', marginTop: 8 }} />
              </label>
            </div>

            <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
                <input type="checkbox" checked={Boolean(project.showTopInfoBar)} onChange={(e) => patch({ showTopInfoBar: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                Show Top Info Bar (Micro-Label & Scene Counter)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <input type="checkbox" checked={project.music_enabled} onChange={(e) => patch({ music_enabled: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                Background Music ({project.music_enabled ? 'On' : 'Off'})
              </label>
              {project.music_enabled && (
                <select
                  className="dl-select"
                  value={project.music_preset || 'orbital_hans'}
                  onChange={(e) => patch({ music_preset: e.target.value })}
                >
                  {(musicPresets.length
                    ? musicPresets
                    : [{ id: 'orbital_hans', label: '01 · Cosmic Organ & Space Swell (Interstellar-Style)', mood: 'awe' }]
                  ).map((mp) => (
                    <option key={mp.id} value={mp.id}>{mp.label}</option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              className="dl-btn"
              onClick={() => {
                setBusyOp('sync');
                onSyncVoiceAndAudio();
              }}
              disabled={isBusy}
            >
              {isBusy && busyOp === 'sync' ? (
                <Loader2 size={14} className="dl-spin" style={{ color: 'var(--accent-2)' }} />
              ) : (
                <Mic size={14} style={{ color: 'var(--accent-2)' }} />
              )}
              {isBusy && busyOp === 'sync' ? 'Syncing Voice & Captions...' : 'Sync Continuous Voice + Preview'}
            </button>

            {advancedMode && (
              <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <input type="checkbox" checked={project.natural_flow ?? true} onChange={(e) => patch({ natural_flow: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                  Natural Expressive Voice Flow (Tone + Pauses)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <input type="checkbox" checked={project.auto_sync_scenes} onChange={(e) => patch({ auto_sync_scenes: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                  Auto-fit Scene Durations from Voice
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <input type="checkbox" checked={project.sfx_enabled} onChange={(e) => patch({ sfx_enabled: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                  Procedural Whoosh / Pop / Tick / Riser SFX
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <input type="checkbox" checked={project.music_enabled} onChange={(e) => patch({ music_enabled: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                  Background Music + Sidechain Voice Ducking
                </label>
                {project.music_enabled && (
                  <select
                    className="dl-select"
                    value={project.music_preset || 'orbital_hans'}
                    onChange={(e) => patch({ music_preset: e.target.value })}
                  >
                    {(musicPresets.length
                      ? musicPresets
                      : [{ id: 'orbital_hans', label: '01 · Cosmic Organ & Space Swell (Interstellar-Style)', mood: 'awe' }]
                    ).map((mp) => (
                      <option key={mp.id} value={mp.id}>{mp.label}</option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div className="dl-field">
              <span className="dl-label">MP4 Output Name</span>
              <input className="dl-input" value={project.output_name} onChange={(e) => patch({ output_name: e.target.value })} />
              {advancedMode && (
                <div style={{ display: 'flex', gap: 6 }}>
                  <input className="dl-input" value={outputDir} onChange={(e) => onOutputDirChange(e.target.value)} />
                  <button type="button" className="dl-btn dl-btn-sm" onClick={onPickFolder}>Browse</button>
                </div>
              )}
            </div>

            {onApplyEditedJson && (
              <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                  <span className="dl-label" style={{ marginBottom: 0 }}>Copy / Paste AI JSON</span>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="dl-btn dl-btn-sm"
                      onClick={async () => {
                        const txt = showJsonBox ? jsonDraft : JSON.stringify(project, null, 2);
                        await navigator.clipboard.writeText(txt);
                        setCopiedJson(true);
                        setTimeout(() => setCopiedJson(false), 1800);
                      }}
                    >
                      {copiedJson ? <Check size={11} /> : <Copy size={11} />} {copiedJson ? 'Copied' : 'Copy JSON'}
                    </button>
                    <button
                      type="button"
                      className="dl-btn dl-btn-sm"
                      onClick={async () => {
                        await navigator.clipboard.writeText(buildExternalAiPrompt(project));
                        setCopiedAiPrompt(true);
                        setTimeout(() => setCopiedAiPrompt(false), 1800);
                      }}
                    >
                      {copiedAiPrompt ? <Check size={11} /> : <Wand2 size={11} />} {copiedAiPrompt ? 'Copied Prompt' : 'Copy AI Prompt'}
                    </button>
                    {onCopyAllStyles && (
                      <button
                        type="button"
                        className="dl-btn dl-btn-sm"
                        title="Copy all studio video designs + AI matcher prompt so Claude/ChatGPT can pick the best style & insert your script, images, and animations"
                        onClick={async () => {
                          const ok = await onCopyAllStyles();
                          if (ok) {
                            setCopiedAllStyles(true);
                            setTimeout(() => setCopiedAllStyles(false), 1800);
                          }
                        }}
                      >
                        {copiedAllStyles ? <Check size={11} style={{ color: '#4ade80' }} /> : <Sparkles size={11} style={{ color: 'var(--accent-2)' }} />}
                        {copiedAllStyles ? 'Copied All!' : 'Copy All Styles'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="dl-btn dl-btn-primary dl-btn-sm"
                      onClick={() => {
                        if (!showJsonBox) setJsonDraft('');
                        setJsonErr('');
                        setShowJsonBox((v) => !v);
                      }}
                    >
                      {showJsonBox ? 'Hide Box' : 'Paste AI JSON'}
                    </button>
                  </div>
                </div>
                {showJsonBox && (
                  <>
                    <textarea
                      rows={8}
                      className="dl-textarea"
                      style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11 }}
                      placeholder="Paste full JSON returned from ChatGPT, Claude, or Gemini here..."
                      value={jsonDraft}
                      onChange={(e) => {
                        setJsonDraft(e.target.value);
                        setJsonErr('');
                      }}
                    />
                    {jsonErr && <div style={{ fontSize: 11, color: '#fca5a5' }}>{jsonErr}</div>}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="dl-btn dl-btn-sm"
                        onClick={async () => {
                          try {
                            const clip = await navigator.clipboard.readText();
                            if (clip) setJsonDraft(clip);
                          } catch {
                            setJsonErr('Press Ctrl+V in the box above.');
                          }
                        }}
                      >
                        <Copy size={11} /> Paste Clipboard
                      </button>
                      <button
                        type="button"
                        className="dl-btn dl-btn-primary dl-btn-sm"
                        style={{ flex: 1 }}
                        disabled={isBusy}
                        onClick={async () => {
                          setBusyOp('json');
                          try {
                            await onApplyEditedJson(jsonDraft);
                            setShowJsonBox(false);
                          } catch (err) {
                            setJsonErr(String(err));
                          } finally {
                            setBusyOp(null);
                          }
                        }}
                      >
                        {isBusy && busyOp === 'json' ? <Loader2 size={12} className="dl-spin" /> : null}
                        {isBusy && busyOp === 'json' ? 'Loading AI JSON...' : 'Load Pasted AI JSON Into Studio'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <StyleAndPresetsDrawer
            style={project.style}
            presets={presets}
            onChange={(next) => patch({ style: next, stageStyle: next.stage_id || project.stageStyle })}
            onSavePreset={onSavePreset}
            onResetDefault={onResetDefaultStyle}
          />
        )}
      </div>
    </aside>
  );
};

export const ModeASceneInspector: React.FC<{
  project: ProjectData;
  effects: EffectCatalogEntry[];
  stages: StageCatalogEntry[];
  transitions: Array<{ id: string; label: string }>;
  cameraRigs: Array<{ id: string; label: string }>;
  icons: string[];
  selectedSceneId: string | null;
  onProjectChange: (next: ProjectData) => void;
  onSelectScene: (id: string) => void;
  onJumpToTime: (t: number) => void;
  onUploadSceneMedia: (sceneId: string, file: File) => void;
}> = ({
  project,
  effects,
  stages,
  transitions,
  cameraRigs,
  icons,
  selectedSceneId,
  onProjectChange,
  onSelectScene,
  onJumpToTime,
  onUploadSceneMedia,
}) => {
  const scenes = project.scenes || [];
  const activeIdx = Math.max(0, scenes.findIndex((s) => s.id === selectedSceneId));
  const scene = scenes[activeIdx] || scenes[0];

  const updateScenes = (nextScenes: StudioScene[]) => {
    const dur = nextScenes.length ? Math.max(...nextScenes.map((s) => s.end)) : 10;
    onProjectChange({
      ...project,
      duration: Number(dur.toFixed(2)),
      scenes: nextScenes,
      script: nextScenes.map((s) => s.text).filter(Boolean).join(' '),
    });
  };

  const patchScene = (partial: Partial<StudioScene>) => {
    if (!scene) return;
    const next = scenes.map((s) => (s.id === scene.id ? { ...s, ...partial } : s));
    updateScenes(next);
  };

  const patchData = (partial: Partial<StudioScene['data']>) => {
    if (!scene) return;
    patchScene({ data: { ...(scene.data || {}), ...partial } });
  };

  const addScene = () => {
    const lastEnd = scenes.length ? scenes[scenes.length - 1].end : 0;
    const id = `scene_${Date.now()}`;
    const nextScene: StudioScene = {
      id,
      start: Number(lastEnd.toFixed(2)),
      end: Number((lastEnd + 4.0).toFixed(2)),
      effect: 'kinetic_typography',
      stageStyle: project.stageStyle || 'dokkholab_grid',
      transition: 'cross_zoom',
      cameraRig: 'push_in',
      voiceEnergy: 'normal',
      microLabel: `SCENE ${String(scenes.length + 1).padStart(2, '0')}`,
      counterLabel: `${String(scenes.length + 1).padStart(2, '0')} / ${String(scenes.length + 1).padStart(2, '0')}`,
      text: 'Key insight with crisp motion.',
      data: {
        title: 'NEW MOTION BEAT',
        number: '01',
        textLines: ['KEY', 'MOTION', 'BEAT'],
        items: ['Fast 60fps card'],
      },
    };
    updateScenes([...scenes, nextScene]);
    onSelectScene(id);
    onJumpToTime(nextScene.start + 0.05);
  };

  const moveScene = (dir: -1 | 1) => {
    const target = activeIdx + dir;
    if (!scene || target < 0 || target >= scenes.length) return;
    const copy = [...scenes];
    const [removed] = copy.splice(activeIdx, 1);
    copy.splice(target, 0, removed);
    let cur = 0;
    const repacked = copy.map((s, idx) => {
      const span = Math.max(1.2, s.end - s.start);
      const out = {
        ...s,
        start: Number(cur.toFixed(2)),
        end: Number((cur + span).toFixed(2)),
        counterLabel: `${String(idx + 1).padStart(2, '0')} / ${String(copy.length).padStart(2, '0')}`,
      };
      cur += span;
      return out;
    });
    updateScenes(repacked);
  };

  const removeScene = () => {
    if (!scene || scenes.length <= 1) return;
    const filtered = scenes.filter((s) => s.id !== scene.id);
    updateScenes(filtered);
    onSelectScene(filtered[0].id);
  };

  const effMeta = effects.find((e) => e.id === scene?.effect);

  return (
    <aside className="dl-pane">
      <div className="dl-pane-header">
        <span>Scene Inspector ({scenes.length} Scenes)</span>
        <button type="button" className="dl-btn dl-btn-sm" onClick={addScene}>
          <Plus size={12} /> Add Scene
        </button>
      </div>

      <div className="dl-pane-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, maxHeight: 108, minHeight: 38, flexShrink: 0, overflowY: 'auto', paddingRight: 2 }}>
          {scenes.map((s, idx) => {
            const active = s.id === scene?.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onSelectScene(s.id);
                  onJumpToTime(s.start + 0.05);
                }}
                className={`dl-btn dl-btn-sm ${active ? 'dl-btn-primary' : ''}`}
                style={{ padding: '4px 8px', fontSize: 11 }}
              >
                #{idx + 1} {s.effect}
              </button>
            );
          })}
        </div>

        {scene && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span className="dl-pill">{scene.microLabel}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="dl-btn dl-btn-sm" onClick={() => moveScene(-1)} disabled={activeIdx === 0}><ArrowUp size={12} /></button>
                <button type="button" className="dl-btn dl-btn-sm" onClick={() => moveScene(1)} disabled={activeIdx >= scenes.length - 1}><ArrowDown size={12} /></button>
                <button type="button" className="dl-btn dl-btn-danger dl-btn-sm" onClick={removeScene} disabled={scenes.length <= 1}><Trash2 size={12} /></button>
              </div>
            </div>

            <div className="dl-field">
              <span className="dl-label">Slide Design ({effects.length || 85} Components)</span>
              <select
                className="dl-select"
                value={scene.effect}
                onChange={(e) => patchScene({ effect: e.target.value as EffectId })}
              >
                {effects.map((eff) => (
                  <option key={eff.id} value={eff.id}>{eff.label}</option>
                ))}
              </select>
              {effMeta && <span style={{ fontSize: 11, color: 'var(--muted)' }}>{effMeta.desc}</span>}
            </div>

            <div className="dl-field">
              <span className="dl-label">Quick Insert: Charts &amp; Live Motion Assets</span>
              <select
                className="dl-select"
                value={scene.effect}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) patchScene({ effect: val as any });
                }}
              >
                <option value={scene.effect}>-- Select Chart or Live Asset --</option>
                <optgroup label="Animated Charts (8)">
                  {CHARTS_CATALOG.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </optgroup>
                <optgroup label="Live Motion Assets (10)">
                  {LIVE_ASSETS_CATALOG.map((la) => (
                    <option key={la.id} value={la.id}>{la.label}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label className="dl-field">
                <span className="dl-label">Scene Stage World</span>
                <select
                  className="dl-select"
                  value={scene.stageStyle || ''}
                  onChange={(e) => patchScene({ stageStyle: (e.target.value || undefined) as StageStyleId | undefined })}
                >
                  <option value="">Project Default</option>
                  {stages.map((st) => (
                    <option key={st.id} value={st.id}>{st.label}</option>
                  ))}
                </select>
              </label>

              <label className="dl-field">
                <span className="dl-label">Transition</span>
                <select
                  className="dl-select"
                  value={scene.transition || 'auto'}
                  onChange={(e) => patchScene({ transition: e.target.value as TransitionId })}
                >
                  {transitions.map((tr) => (
                    <option key={tr.id} value={tr.id}>{tr.label}</option>
                  ))}
                </select>
              </label>

              <label className="dl-field">
                <span className="dl-label">Camera Rig</span>
                <select
                  className="dl-select"
                  value={scene.cameraRig || 'auto'}
                  onChange={(e) => patchScene({ cameraRig: e.target.value as CameraRigId })}
                >
                  {cameraRigs.map((cr) => (
                    <option key={cr.id} value={cr.id}>{cr.label}</option>
                  ))}
                </select>
              </label>

              <label className="dl-field">
                <span className="dl-label">World Chrome Frame</span>
                <select
                  className="dl-select"
                  value={scene.worldChrome || 'auto'}
                  onChange={(e) => patchScene({ worldChrome: e.target.value as WorldChromeId })}
                >
                  <option value="auto">Auto (Theme Chrome)</option>
                  <option value="pastel_macos">Pastel macOS Window</option>
                  <option value="editorial_paper">Editorial Research Paper</option>
                  <option value="terminal_hud">Terminal &amp; Code HUD</option>
                  <option value="neon_cyber">Neon Synth Cyber</option>
                  <option value="midnight_constellation">Midnight Constellation</option>
                  <option value="pixar_cartoon">Pixar Cartoon Card</option>
                  <option value="cinematic_reel">Cinematic Dark Reel</option>
                  <option value="dark_waveform">Dark Waveform Audio</option>
                  <option value="bento_contrast">Bento High Contrast</option>
                  <option value="swiss_brutalist">Swiss Brutalist Grid</option>
                  <option value="arcade_hud">Arcade Game-Clip HUD</option>
                  <option value="system_blueprint">System Design Blueprint</option>
                </select>
              </label>

              <label className="dl-field">
                <span className="dl-label">Layout Angle</span>
                <select
                  className="dl-select"
                  value={scene.layoutVariant || 'center'}
                  onChange={(e) => patchScene({ layoutVariant: e.target.value as LayoutVariantId })}
                >
                  <option value="center">Center Spotlight</option>
                  <option value="split_left">Split Left Stage</option>
                  <option value="split_right">Split Right Stage</option>
                  <option value="top_focus">Elevated Top Focus</option>
                  <option value="floating_duo">Floating Asymmetric</option>
                </select>
              </label>

              <label className="dl-field">
                <span className="dl-label">Animation View</span>
                <select
                  className="dl-select"
                  value={scene.animationPreset || 'spring_pop'}
                  onChange={(e) => patchScene({ animationPreset: e.target.value as AnimationPresetId })}
                >
                  <option value="spring_pop">Spring Pop</option>
                  <option value="slide_stagger">Slide Stagger</option>
                  <option value="card_fan_deal">3D Card Deal</option>
                  <option value="zoom_tunnel">Zoom Tunnel</option>
                  <option value="kinetic_snap">Kinetic Snap</option>
                  <option value="levitate_float">Levitate Float</option>
                </select>
              </label>

              <label className="dl-field">
                <span className="dl-label">Voice Energy</span>
                <select
                  className="dl-select"
                  value={scene.voiceEnergy || 'normal'}
                  onChange={(e) => patchScene({ voiceEnergy: e.target.value as VoiceEnergyId })}
                >
                  <option value="hook">Hook (+ Energy)</option>
                  <option value="normal">Normal Flow</option>
                  <option value="lesson">Calm Lesson</option>
                  <option value="calm">Calm Steady</option>
                  <option value="question">Question Tone</option>
                  <option value="cta">CTA Finish</option>
                </select>
              </label>
            </div>

            {/* Scene Kinetic Pop-Ups Editor */}
            <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 8 }}>
              <div className="dl-label" style={{ marginBottom: 0 }}>
                <span>Slide Pop-Ups ({scene.popups?.length || 0})</span>
                <button
                  type="button"
                  className="dl-btn dl-btn-sm"
                  style={{ padding: '2px 7px', fontSize: 10.5 }}
                  onClick={() => {
                    const existing = scene.popups || [];
                    const span = Math.max(1.2, scene.end - scene.start);
                    const nextPop = {
                      id: `pop_${Date.now()}`,
                      badge: 'KEY INSIGHT',
                      text: scene.data?.title || 'Notice the shift',
                      subtext: scene.data?.number || scene.microLabel,
                      icon: scene.data?.icon || 'Sparkles',
                      position: (existing.length % 2 === 0 ? 'upper-right' : 'upper-left') as 'upper-right' | 'upper-left',
                      styleKind: 'insight_bubble' as const,
                      delaySec: 0.45,
                      durationSec: Number(Math.min(2.6, span - 0.5).toFixed(2)),
                    };
                    patchScene({ popups: [...existing, nextPop] });
                  }}
                >
                  <Plus size={11} /> Add Pop-Up
                </button>
              </div>
              {(scene.popups || []).map((pop, pIdx) => (
                <div
                  key={pop.id || pIdx}
                  style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 5, padding: 6, borderRadius: 7, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <input
                      className="dl-input"
                      style={{ fontSize: 11, padding: '4px 6px' }}
                      value={pop.text}
                      placeholder="Pop-up headline..."
                      onChange={(e) => {
                        const list = [...(scene.popups || [])];
                        list[pIdx] = { ...pop, text: e.target.value };
                        patchScene({ popups: list });
                      }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4 }}>
                      <input
                        className="dl-input"
                        style={{ fontSize: 10.5, padding: '3px 5px' }}
                        value={pop.badge || ''}
                        placeholder="Badge"
                        onChange={(e) => {
                          const list = [...(scene.popups || [])];
                          list[pIdx] = { ...pop, badge: e.target.value };
                          patchScene({ popups: list });
                        }}
                      />
                      <select
                        className="dl-select"
                        style={{ fontSize: 10.5, padding: '3px 5px' }}
                        value={pop.position || 'upper-right'}
                        onChange={(e) => {
                          const list = [...(scene.popups || [])];
                          list[pIdx] = { ...pop, position: e.target.value as 'upper-left' | 'upper-right' | 'lower-left' | 'lower-right' };
                          patchScene({ popups: list });
                        }}
                      >
                        <option value="upper-right">Top Right</option>
                        <option value="upper-left">Top Left</option>
                        <option value="lower-right">Low Right</option>
                        <option value="lower-left">Low Left</option>
                      </select>
                      <input
                        type="number"
                        step={0.1}
                        className="dl-input"
                        style={{ fontSize: 10.5, padding: '3px 5px' }}
                        value={pop.delaySec ?? 0.45}
                        title="Delay after scene start (sec)"
                        onChange={(e) => {
                          const list = [...(scene.popups || [])];
                          list[pIdx] = { ...pop, delaySec: Math.max(0.1, Number(e.target.value) || 0.45) };
                          patchScene({ popups: list });
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="dl-btn dl-btn-danger dl-btn-sm"
                    style={{ alignSelf: 'start', padding: '4px 6px' }}
                    onClick={() => {
                      const list = (scene.popups || []).filter((_, i) => i !== pIdx);
                      patchScene({ popups: list });
                    }}
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label className="dl-field">
                <span className="dl-label">Micro-Label (EN)</span>
                <input className="dl-input" value={scene.microLabel} onChange={(e) => patchScene({ microLabel: e.target.value })} />
              </label>
              <label className="dl-field">
                <span className="dl-label">Hero Number / Badge</span>
                <input className="dl-input" value={scene.data?.number || ''} onChange={(e) => patchData({ number: e.target.value })} placeholder="e.g. +340%" />
              </label>
            </div>

            <label className="dl-field">
              <span className="dl-label">Headline / Card Title</span>
              <input className="dl-input" value={scene.data?.title || ''} onChange={(e) => patchData({ title: e.target.value })} />
            </label>

            <label className="dl-field">
              <span className="dl-label">Spoken Script &amp; Caption Text</span>
              <textarea rows={3} className="dl-textarea" value={scene.text} onChange={(e) => patchScene({ text: e.target.value })} />
            </label>

            <label className="dl-field">
              <span className="dl-label">Items / Stacked Headlines / Code Lines (One per line)</span>
              <textarea
                rows={3}
                className="dl-textarea"
                style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11.5 }}
                value={(scene.data?.items?.length ? scene.data.items : scene.data?.textLines || []).join('\n')}
                onChange={(e) => {
                  const arr = e.target.value.split('\n').filter((x) => x.length > 0);
                  patchData({ items: arr, textLines: arr });
                }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label className="dl-field">
                <span className="dl-label">Start (s)</span>
                <input type="number" step={0.1} className="dl-input" value={scene.start} onChange={(e) => patchScene({ start: Number(e.target.value) })} />
              </label>
              <label className="dl-field">
                <span className="dl-label">End (s)</span>
                <input type="number" step={0.1} className="dl-input" value={scene.end} onChange={(e) => patchScene({ end: Math.max(scene.start + 0.6, Number(e.target.value)) })} />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label className="dl-field">
                <span className="dl-label">Vector Icon Badge</span>
                <select className="dl-select" value={scene.data?.icon || ''} onChange={(e) => patchData({ icon: e.target.value })}>
                  <option value="">None / Accent Dot</option>
                  {icons.map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
              </label>

              <label className="dl-field">
                <span className="dl-label">Media Pop-Up Mode</span>
                <select
                  className="dl-select"
                  value={scene.data?.mediaPopupMode || 'auto'}
                  onChange={(e) => patchData({ mediaPopupMode: e.target.value as 'auto' | 'pip' | 'banner' | 'none' })}
                >
                  <option value="auto">Auto Pop-Up</option>
                  <option value="pip">Floating Pop-Up Frame</option>
                  <option value="none">Hide Pop-Up</option>
                </select>
              </label>
            </div>

            <label className="dl-field">
              <span className="dl-label">Visual Search Query (for Pop-Up Image)</span>
              <input
                className="dl-input"
                placeholder="e.g. modern university library berlin"
                value={scene.data?.imageQuery || ''}
                onChange={(e) => patchData({ imageQuery: e.target.value })}
              />
            </label>

            <div className="dl-field">
              <span className="dl-label">Pop-Up Image / Screenshot URL or Upload</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <label className="dl-btn dl-btn-sm" style={{ flex: 1 }}>
                  <ImagePlus size={12} /> {scene.data?.mediaSrc ? 'Change Image' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadSceneMedia(scene.id, file);
                    }}
                  />
                </label>
                {scene.data?.mediaSrc && (
                  <button type="button" className="dl-btn dl-btn-sm" onClick={() => patchData({ mediaSrc: '' })}>Clear</button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
