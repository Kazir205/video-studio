import React, { useState } from 'react';
import { Lock, Plus, RefreshCw, Sparkles, Tag, Trash2, Unlock, Upload, Video } from 'lucide-react';
import { resolveProjectDimensions, SIZE_PRESETS, type EffectCatalogEntry, type EffectId, type OverlayBlock, type ProjectData, type StylePreset, type TalkingHeadConfig, type TransitionId } from '../types/studio';
import { StyleAndPresetsDrawer } from './StyleAndPresetsDrawer';

interface ModeBTalkingHeadProps {
  project: ProjectData;
  effects: EffectCatalogEntry[];
  presets: StylePreset[];
  selectedOverlayId: string | null;
  currentTime: number;
  isBusy: boolean;
  onProjectChange: (next: ProjectData) => void;
  onSelectOverlay: (id: string) => void;
  onJumpToTime: (t: number) => void;
  onUploadTalkingVideo: (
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
  ) => void;
  onRegenerateAutoEdit: () => void;
  onApplyBackgroundMode: () => void;
  onSavePreset: (preset: StylePreset) => void;
  onResetDefaultStyle: () => void;
}

export const ModeBLeftPane: React.FC<ModeBTalkingHeadProps> = ({
  project,
  presets,
  currentTime,
  isBusy,
  onProjectChange,
  onSelectOverlay,
  onJumpToTime,
  onUploadTalkingVideo,
  onRegenerateAutoEdit,
  onApplyBackgroundMode,
  onSavePreset,
  onResetDefaultStyle,
}) => {
  const [tab, setTab] = useState<'video' | 'style'>('video');
  const th = project.talkingHead;
  const [bgMode, setBgMode] = useState<'keep' | 'blur' | 'cutout'>(th?.backgroundMode || 'keep');
  const [trimSilence, setTrimSilence] = useState(th?.trimSilence ?? true);
  const [cleanupAudio, setCleanupAudio] = useState(th?.cleanupAudio ?? true);
  const [langHint, setLangHint] = useState<'auto' | 'english' | 'bangla'>(th?.languageHint || 'auto');
  const [animStyle, setAnimStyle] = useState<'smart_mix' | 'split_presenter' | 'floating_only' | 'popup_text_focus' | '3d_floating_hud' | 'screen_zoom_focus'>(th?.animationStyle || 'smart_mix');
  const [presenterPip, setPresenterPip] = useState<boolean>(th?.presenterPip ?? true);
  const [autoPopText, setAutoPopText] = useState<boolean>(th?.autoPopText ?? true);
  const [speakerTag, setSpeakerTag] = useState<string>(th?.speakerTag || '');
  const [kwInput, setKwInput] = useState<string>((th?.focusKeywords || []).join(', '));

  const patchTH = (p: Partial<TalkingHeadConfig>) => {
    if (!th) return;
    onProjectChange({ ...project, talkingHead: { ...th, ...p } });
  };

  const parsedKwList = kwInput.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);

  return (
    <aside className="dl-pane">
      <div className="dl-pane-header">
        <div className="dl-tabs" style={{ width: '100%' }}>
          <button type="button" className={`dl-tab ${tab === 'video' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setTab('video')}>
            Keyword Tracker &amp; Video
          </button>
          <button type="button" className={`dl-tab ${tab === 'style' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setTab('style')}>
            Style &amp; Presets
          </button>
        </div>
      </div>

      <div className="dl-pane-body">
        {tab === 'video' ? (
          <>
            <div className="dl-card" style={{ borderStyle: 'dashed', borderColor: 'rgba(255,107,26,0.45)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Video size={22} style={{ color: 'var(--accent-2)', margin: '0 auto' }} />
              <div style={{ fontSize: 12.5, fontWeight: 700 }}>Upload Physical Explanation Video</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                Tracks spoken keywords → smooth captions, relevant images, live charts &amp; cutaway/split transitions
              </div>
              <label className="dl-btn dl-btn-primary dl-btn-sm" style={{ margin: '0 auto' }}>
                <Upload size={13} /> {isBusy ? 'Tracking Keywords...' : 'Choose MP4 / MOV / WebM'}
                <input
                  type="file"
                  accept="video/*"
                  disabled={isBusy}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onUploadTalkingVideo(file, {
                        bgMode,
                        trimSilence,
                        cleanupAudio,
                        langHint,
                        format: project.format || '9:16',
                        customWidth: project.customWidth,
                        customHeight: project.customHeight,
                        animationStyle: animStyle,
                        presenterPip,
                        autoPopText,
                        speakerTag: speakerTag.trim(),
                        focusKeywords: parsedKwList,
                      });
                    }
                  }}
                />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="dl-field">
                <span className="dl-label">Video Size ({(() => { const d = resolveProjectDimensions(project); return `${d.w}×${d.h}`; })()})</span>
                <select
                  className="dl-select"
                  value={project.format || '9:16'}
                  onChange={(e) => {
                    const nextFmt = e.target.value as ProjectData['format'];
                    const sp = SIZE_PRESETS.find((x) => x.id === nextFmt);
                    onProjectChange({
                      ...project,
                      format: nextFmt,
                      customWidth: nextFmt === 'custom' ? project.customWidth || 1080 : undefined,
                      customHeight: nextFmt === 'custom' ? project.customHeight || 1920 : undefined,
                      style: sp ? { ...project.style, caption_bottom_px: sp.captionBottomPx } : project.style,
                      talkingHead: th ? { ...th, format: nextFmt } : th,
                    });
                  }}
                >
                  <option value="9:16">Mobile / Reels / Shorts (9:16)</option>
                  <option value="16:9">YouTube Widescreen (16:9)</option>
                  <option value="4:5">Instagram / FB Feed (4:5)</option>
                  <option value="1:1">Square (1:1)</option>
                  <option value="custom">Custom (use Stage W×H)</option>
                </select>
              </div>
              <div className="dl-field">
                <span className="dl-label">Cutaway &amp; Layout Style</span>
                <select
                  className="dl-select"
                  value={th?.animationStyle || animStyle}
                  onChange={(e) => {
                    const v = e.target.value as 'smart_mix' | 'split_presenter' | 'floating_only' | 'popup_text_focus' | '3d_floating_hud' | 'screen_zoom_focus';
                    setAnimStyle(v);
                    if (th) patchTH({ animationStyle: v });
                  }}
                >
                  <option value="smart_mix">Smart Mix (Cutaway + Split + Pop-Up Text)</option>
                  <option value="3d_floating_hud">3D WebGL Spatial HUD + Neural Overlays (Pro)</option>
                  <option value="screen_zoom_focus">OS Screen-Zoom + Tech Breakdown Focus</option>
                  <option value="popup_text_focus">Pop-Up Text &amp; Stat Stickers Focus</option>
                  <option value="split_presenter">Split Screen Presenter + Chart</option>
                  <option value="floating_only">Floating Cards Only</option>
                </select>
              </div>
            </div>

            <div className="dl-field">
              <span className="dl-label">Speaker / Opening Hook Banner (optional)</span>
              <input
                className="dl-input"
                placeholder="e.g. Kazi · DokkhoLab বা AI Explained"
                value={th ? (th.speakerTag ?? speakerTag) : speakerTag}
                onChange={(e) => {
                  const val = e.target.value;
                  setSpeakerTag(val);
                  if (th) patchTH({ speakerTag: val });
                }}
              />
            </div>

            <div className="dl-field">
              <span className="dl-label">Focus Keywords to Track (optional, comma-separated)</span>
              <input
                className="dl-input"
                placeholder="e.g. AI agent, revenue, privacy, বাংলাদেশ"
                value={kwInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setKwInput(val);
                  if (th) patchTH({ focusKeywords: val.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean) });
                }}
              />
            </div>

            <div className="dl-field">
              <span className="dl-label">Background Mode</span>
              <select
                className="dl-select"
                value={th ? th.backgroundMode : bgMode}
                onChange={(e) => {
                  const v = e.target.value as 'keep' | 'blur' | 'cutout';
                  setBgMode(v);
                  if (th) patchTH({ backgroundMode: v });
                }}
              >
                <option value="keep">Keep Original Framing</option>
                <option value="blur">Blur Background (Vertical Fill)</option>
                <option value="cutout">Replace with Studio Stage (Person Cutout)</option>
              </select>
            </div>

            <div className="dl-field">
              <span className="dl-label">Whisper Speech Language</span>
              <select
                className="dl-select"
                value={th ? th.languageHint : langHint}
                onChange={(e) => {
                  const v = e.target.value as 'auto' | 'english' | 'bangla';
                  setLangHint(v);
                  if (th) patchTH({ languageHint: v });
                }}
              >
                <option value="auto">Auto-Detect (Bangla + English)</option>
                <option value="english">Force English</option>
                <option value="bangla">Force Bangla</option>
              </select>
            </div>

            <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <input
                  type="checkbox"
                  checked={th ? th.trimSilence : trimSilence}
                  onChange={(e) => {
                    setTrimSilence(e.target.checked);
                    if (th) patchTH({ trimSilence: e.target.checked });
                  }}
                  style={{ accentColor: 'var(--accent)' }}
                />
                Auto Silence Trimming (&gt;0.75s gaps)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <input
                  type="checkbox"
                  checked={th ? th.cleanupAudio : cleanupAudio}
                  onChange={(e) => {
                    setCleanupAudio(e.target.checked);
                    if (th) patchTH({ cleanupAudio: e.target.checked });
                  }}
                  style={{ accentColor: 'var(--accent)' }}
                />
                Vocal Noise Cleanup + Dynamic Gain
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <input
                  type="checkbox"
                  checked={th ? (th.autoPopText ?? true) : autoPopText}
                  onChange={(e) => {
                    setAutoPopText(e.target.checked);
                    if (th) patchTH({ autoPopText: e.target.checked });
                  }}
                  style={{ accentColor: 'var(--accent)' }}
                />
                Auto Kinetic Pop-Up Text &amp; Stat Stickers
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <input
                  type="checkbox"
                  checked={th ? (th.presenterPip ?? true) : presenterPip}
                  onChange={(e) => {
                    setPresenterPip(e.target.checked);
                    if (th) patchTH({ presenterPip: e.target.checked });
                  }}
                  style={{ accentColor: 'var(--accent)' }}
                />
                Circular Speaker PiP during Full Cutaways
              </label>
            </div>

            {th && th.popTexts && th.popTexts.length > 0 && (
              <div className="dl-field">
                <span className="dl-label"><Sparkles size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />Auto Pop-Up Text Cues ({th.popTexts.length})</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {th.popTexts.map((pt, i) => (
                    <button
                      key={`${pt.id || pt.text}-${i}`}
                      type="button"
                      className="dl-btn dl-btn-sm"
                      style={{ fontSize: 11, padding: '3px 8px', borderColor: 'rgba(56,189,248,0.4)' }}
                      onClick={() => onJumpToTime(pt.start + 0.05)}
                      title={`${pt.start.toFixed(1)}s–${pt.end.toFixed(1)}s · ${pt.styleKind || 'kinetic_pill'}`}
                    >
                      <span>{pt.badge ? `${pt.badge}: ` : ''}{pt.text}</span>
                      <span style={{ opacity: 0.65, fontSize: 10 }}>{pt.start.toFixed(1)}s</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {th && th.trackedKeywords && th.trackedKeywords.length > 0 && (
              <div className="dl-field">
                <span className="dl-label"><Tag size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />Tracked Keyword Cues ({th.trackedKeywords.length})</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {th.trackedKeywords.map((kw, i) => (
                    <button
                      key={`${kw.word}-${i}`}
                      type="button"
                      className="dl-btn dl-btn-sm"
                      style={{ fontSize: 11, padding: '3px 8px', borderColor: 'rgba(255,107,26,0.38)' }}
                      onClick={() => {
                        if (kw.overlayId) onSelectOverlay(kw.overlayId);
                        onJumpToTime(kw.start);
                      }}
                    >
                      <span>{kw.word}</span>
                      <span style={{ opacity: 0.65, fontSize: 10 }}>{kw.displayMode}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {th && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
                <button type="button" className="dl-btn dl-btn-sm" onClick={onApplyBackgroundMode} disabled={isBusy}>
                  <RefreshCw size={12} /> Re-render Video Pipeline (Format / BG / Whisper)
                </button>
                <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" onClick={onRegenerateAutoEdit} disabled={isBusy}>
                  <Sparkles size={12} /> Track Keywords &amp; Refresh Images / Charts
                </button>
              </div>
            )}

            {/* Real-Time Clickable Word Transcript */}
            {th && th.words?.length > 0 && (
              <div className="dl-field">
                <span className="dl-label">Whisper Word-Level Transcript ({th.words.length} words)</span>
                <div className="dl-card" style={{ maxHeight: 190, overflowY: 'auto', display: 'flex', flexWrap: 'wrap', gap: 4, lineHeight: 1.5 }}>
                  {th.words.map((w, idx) => {
                    const active = currentTime >= w.start && currentTime <= w.end;
                    return (
                      <button
                        key={`${w.start}-${idx}`}
                        type="button"
                        onClick={() => onJumpToTime(w.start)}
                        style={{
                          border: w.isKeyword && !active ? '1px solid var(--accent)' : 'none',
                          borderRadius: 5,
                          padding: '2px 5px',
                          cursor: 'pointer',
                          fontSize: 12,
                          fontWeight: active || w.isKeyword ? 700 : 400,
                          background: active ? 'var(--accent)' : w.isKeyword ? 'rgba(255,107,26,0.16)' : 'rgba(255,255,255,0.04)',
                          color: active ? '#0B0F14' : w.isKeyword ? 'var(--accent-2)' : 'var(--text)',
                        }}
                      >
                        {w.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          <StyleAndPresetsDrawer
            style={project.style}
            presets={presets}
            onChange={(next) => onProjectChange({ ...project, style: next })}
            onSavePreset={onSavePreset}
            onResetDefault={onResetDefaultStyle}
          />
        )}
      </div>
    </aside>
  );
};

export const ModeBOverlayInspector: React.FC<{
  project: ProjectData;
  effects: EffectCatalogEntry[];
  selectedOverlayId: string | null;
  currentTime: number;
  onProjectChange: (next: ProjectData) => void;
  onSelectOverlay: (id: string) => void;
  onJumpToTime: (t: number) => void;
}> = ({
  project,
  effects,
  selectedOverlayId,
  currentTime,
  onProjectChange,
  onSelectOverlay,
  onJumpToTime,
}) => {
  const overlays = project.overlays || [];
  const active = overlays.find((o) => o.id === selectedOverlayId) || overlays[0];

  const patchOverlay = (partial: Partial<OverlayBlock>) => {
    if (!active) return;
    onProjectChange({
      ...project,
      overlays: overlays.map((o) => (o.id === active.id ? { ...o, ...partial } : o)),
    });
  };

  const addManualOverlay = () => {
    const start = Number(currentTime.toFixed(2));
    const end = Number(Math.min(project.duration || start + 3, start + 3.0).toFixed(2));
    const id = `ov_manual_${Date.now()}`;
    const nextOv: OverlayBlock = {
      id,
      origin: 'manual',
      locked: true,
      start,
      end: Math.max(start + 1.2, end),
      effect: 'liquid_glass',
      title: 'KEY TAKEAWAY',
      number: '100%',
      items: ['Manual custom overlay'],
      textLines: ['Manual custom overlay'],
      position: 'top-card',
      accentColor: project.style.accent_color,
    };
    onProjectChange({
      ...project,
      overlays: [...overlays, nextOv].sort((a, b) => a.start - b.start),
    });
    onSelectOverlay(id);
  };

  const deleteOverlay = () => {
    if (!active) return;
    const rem = overlays.filter((o) => o.id !== active.id);
    onProjectChange({ ...project, overlays: rem });
    if (rem[0]) onSelectOverlay(rem[0].id);
  };

  return (
    <aside className="dl-pane">
      <div className="dl-pane-header">
        <span>Auto &amp; Manual Overlays ({overlays.length})</span>
        <button type="button" className="dl-btn dl-btn-sm" onClick={addManualOverlay}>
          <Plus size={12} /> Add Overlay
        </button>
      </div>

      <div className="dl-pane-body">
        {overlays.length === 0 ? (
          <div style={{ fontSize: 12.5, color: 'var(--muted)', padding: 12, textAlign: 'center' }}>
            Upload a talking-head video on the left pane or click <strong>Add Overlay</strong> to place animated cards synced to your speech.
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {overlays.map((ov, idx) => {
                const isSel = ov.id === active?.id;
                return (
                  <button
                    key={ov.id}
                    type="button"
                    onClick={() => {
                      onSelectOverlay(ov.id);
                      onJumpToTime(ov.start + 0.05);
                    }}
                    className={`dl-btn dl-btn-sm ${isSel ? 'dl-btn-primary' : ''}`}
                    style={{ fontSize: 11, padding: '4px 8px' }}
                  >
                    {ov.locked ? <Lock size={10} /> : null} #{idx + 1} {ov.effect}
                  </button>
                );
              })}
            </div>

            {active && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <button
                    type="button"
                    className="dl-btn dl-btn-sm"
                    onClick={() => patchOverlay({ locked: !active.locked, origin: !active.locked ? 'manual' : active.origin })}
                  >
                    {active.locked ? <Lock size={12} /> : <Unlock size={12} />}
                    {active.locked ? 'Locked (Kept on Regen)' : 'Auto (Replaceable)'}
                  </button>
                  <button type="button" className="dl-btn dl-btn-danger dl-btn-sm" onClick={deleteOverlay}>
                    <Trash2 size={12} /> Delete
                  </button>
                </div>

                <label className="dl-field">
                  <span className="dl-label">Pop-Up Motion Effect</span>
                  <select
                    className="dl-select"
                    value={active.effect}
                    onChange={(e) => patchOverlay({ effect: e.target.value as EffectId })}
                  >
                    {effects.map((eff) => (
                      <option key={eff.id} value={eff.id}>{eff.label}</option>
                    ))}
                  </select>
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <label className="dl-field">
                    <span className="dl-label">Display Mode</span>
                    <select className="dl-select" value={active.displayMode || 'floating'} onChange={(e) => patchOverlay({ displayMode: e.target.value as OverlayBlock['displayMode'] })}>
                      <option value="cutaway">Full Cutaway + PiP</option>
                      <option value="split">Split Presenter + Visual</option>
                      <option value="floating">Floating Overlay</option>
                    </select>
                  </label>
                  <label className="dl-field">
                    <span className="dl-label">Modern Transition</span>
                    <select className="dl-select" value={active.transition || 'cross_zoom'} onChange={(e) => patchOverlay({ transition: e.target.value as TransitionId })}>
                      <option value="cross_zoom">Cross Zoom</option>
                      <option value="iris_wipe">Iris Wipe</option>
                      <option value="slide_up">Slide Up</option>
                      <option value="flip_3d">3D Flip</option>
                      <option value="flash_cut">Flash Cut</option>
                    </select>
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <label className="dl-field">
                    <span className="dl-label">Position</span>
                    <select className="dl-select" value={active.position} onChange={(e) => patchOverlay({ position: e.target.value as OverlayBlock['position'] })}>
                      <option value="top-card">Top Safe Card</option>
                      <option value="upper-right">Upper Right</option>
                      <option value="upper-left">Upper Left</option>
                      <option value="center">Center Stage</option>
                      <option value="lower-card">Lower Floating Card</option>
                    </select>
                  </label>
                  <label className="dl-field">
                    <span className="dl-label">Accent Color</span>
                    <input type="color" value={active.accentColor || project.style.accent_color} onChange={(e) => patchOverlay({ accentColor: e.target.value })} style={{ width: '100%', height: 34, borderRadius: 8, background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer' }} />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <label className="dl-field">
                    <span className="dl-label">Title</span>
                    <input className="dl-input" value={active.title} onChange={(e) => patchOverlay({ title: e.target.value })} />
                  </label>
                  <label className="dl-field">
                    <span className="dl-label">Number / Badge</span>
                    <input className="dl-input" value={active.number || ''} onChange={(e) => patchOverlay({ number: e.target.value })} />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <label className="dl-field">
                    <span className="dl-label">Tracked Keyword</span>
                    <input className="dl-input" value={active.keyword || ''} onChange={(e) => patchOverlay({ keyword: e.target.value })} />
                  </label>
                  <label className="dl-field">
                    <span className="dl-label">Chart Values (comma)</span>
                    <input
                      className="dl-input"
                      placeholder="30, 52, 74, 96"
                      value={(active.chartData || []).join(', ')}
                      onChange={(e) => {
                        const nums = e.target.value.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
                        patchOverlay({ chartData: nums.length ? nums : undefined });
                      }}
                    />
                  </label>
                </div>

                <label className="dl-field">
                  <span className="dl-label">Image URL / Local Media (`/media/uploads/...`)</span>
                  <input className="dl-input" value={active.mediaSrc || ''} placeholder="/media/uploads/... or https://..." onChange={(e) => patchOverlay({ mediaSrc: e.target.value })} />
                </label>

                <label className="dl-field">
                  <span className="dl-label">Card Lines / Items</span>
                  <textarea
                    rows={3}
                    className="dl-textarea"
                    value={(active.items || active.textLines || []).join('\n')}
                    onChange={(e) => {
                      const arr = e.target.value.split('\n').filter(Boolean);
                      patchOverlay({ items: arr, textLines: arr });
                    }}
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <label className="dl-field">
                    <span className="dl-label">Start (s)</span>
                    <input type="number" step={0.1} className="dl-input" value={active.start} onChange={(e) => patchOverlay({ start: Number(e.target.value) })} />
                  </label>
                  <label className="dl-field">
                    <span className="dl-label">End (s)</span>
                    <input type="number" step={0.1} className="dl-input" value={active.end} onChange={(e) => patchOverlay({ end: Math.max(active.start + 0.5, Number(e.target.value)) })} />
                  </label>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
