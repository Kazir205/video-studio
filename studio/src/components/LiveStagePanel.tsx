import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import {
  CheckCircle2,
  Film,
  Layers,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DokkhoLabVideo } from '../remotion/DokkhoLabVideo';
import {
  PLATFORM_EXPORT_OPTIONS,
  SIZE_PRESETS,
  resolveProjectDimensions,
  type ProjectData,
  type VerificationResult,
} from '../types/studio';

interface LiveStagePanelProps {
  project: ProjectData;
  currentTime: number;
  seekVersion: number;
  isPlaying: boolean;
  audioUrl: string;
  renderProgress: number;
  renderStage: string;
  isRendering: boolean;
  advancedMode?: boolean;
  verification: VerificationResult | null;
  selectedPlatforms: string[];
  onTogglePlatform: (id: string) => void;
  onTimeChange: (t: number) => void;
  onPlayingChange: (playing: boolean) => void;
  onJumpToScene: (start: number) => void;
  onResizeProject: (next: {
    format: ProjectData['format'];
    customWidth?: number;
    customHeight?: number;
    captionBottomPx?: number;
  }) => void;
  onRenderProfileChange: (profile: 'turbo_720p' | 'fast_30fps' | 'master_60fps') => void;
  onRenderSingle: () => void;
  onRenderBatch: () => void;
  onRenderPlatforms: () => void;
}

interface MemoPlayerProps {
  playerRef: React.RefObject<PlayerRef | null>;
  project: ProjectData;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
}

const MemoRemotionPlayer = React.memo<MemoPlayerProps>(
  ({ playerRef, project, width, height, fps, durationInFrames }) => {
    const inputProps = useMemo(() => ({ project }), [project]);
    return (
      <Player
        ref={playerRef}
        component={DokkhoLabVideo as unknown as React.ComponentType<Record<string, unknown>>}
        inputProps={inputProps}
        compositionWidth={width}
        compositionHeight={height}
        fps={fps}
        durationInFrames={durationInFrames}
        style={{ width: '100%', height: '100%' }}
        acknowledgeRemotionLicense
        controls={false}
      />
    );
  }
);

export const LiveStagePanel: React.FC<LiveStagePanelProps> = ({
  project,
  currentTime,
  seekVersion,
  isPlaying,
  audioUrl,
  renderProgress,
  renderStage,
  isRendering,
  advancedMode = false,
  verification,
  selectedPlatforms,
  onTogglePlatform,
  onTimeChange,
  onPlayingChange,
  onJumpToScene,
  onResizeProject,
  onRenderProfileChange,
  onRenderSingle,
  onRenderBatch,
  onRenderPlatforms,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const timeTextRef = useRef<HTMLSpanElement>(null);
  const playheadSecRef = useRef<number>(currentTime);
  const lastUiSyncMsRef = useRef<number>(0);

  const [viewMode, setViewMode] = useState<'live' | 'exported' | 'verify'>('live');
  const [muted, setMuted] = useState(false);
  const [uiTime, setUiTime] = useState(currentTime);
  const [activePlatformIdx, setActivePlatformIdx] = useState(0);
  const [showCustomSize, setShowCustomSize] = useState(project.format === 'custom');
  const [showPlatformPicker, setShowPlatformPicker] = useState(false);
  const [customW, setCustomW] = useState<number>(project.customWidth || 1080);
  const [customH, setCustomH] = useState<number>(project.customHeight || 1920);

  const activeVerification = useMemo(() => {
    if (verification?.platforms && verification.platforms.length > 0) {
      return verification.platforms[Math.min(activePlatformIdx, verification.platforms.length - 1)] || verification;
    }
    return verification;
  }, [verification, activePlatformIdx]);

  const fps = project.fps || 30;
  const dims = resolveProjectDimensions(project);
  const durationSec = Math.max(2, Number(project.duration || 10));
  const durationFrames = Math.max(60, Math.round(durationSec * fps));

  useEffect(() => {
    setShowCustomSize(project.format === 'custom');
    if (project.customWidth) setCustomW(project.customWidth);
    if (project.customHeight) setCustomH(project.customHeight);
  }, [project.format, project.customWidth, project.customHeight]);

  const verifyCacheKey = useMemo(
    () => (activeVerification ? `${activeVerification.file}-${activeVerification.size_bytes}-${Date.now()}` : '0'),
    [activeVerification]
  );

  const effectiveAudioSrc = useMemo(() => {
    if (audioUrl) return audioUrl;
    if (project.mode === 'talking_head' && project.talkingHead?.processedVideoUrl) {
      return project.talkingHead.processedVideoUrl;
    }
    return '';
  }, [audioUrl, project.mode, project.talkingHead]);

  useEffect(() => {
    if (verification?.verified || verification?.platforms?.length) {
      setActivePlatformIdx(0);
      setViewMode('verify');
    }
  }, [verification]);

  // Explicit user seek only (never runs in feedback loop from playback ticks)
  useEffect(() => {
    playheadSecRef.current = currentTime;
    setUiTime(currentTime);
    if (timeTextRef.current) {
      timeTextRef.current.textContent = `${currentTime.toFixed(2)}s / ${durationSec.toFixed(2)}s`;
    }
    const targetFrame = Math.min(durationFrames - 1, Math.max(0, Math.round(currentTime * fps)));
    if (playerRef.current) {
      playerRef.current.seekTo(targetFrame);
    }
    if (audioRef.current) {
      try {
        audioRef.current.currentTime = Math.min(
          audioRef.current.duration || currentTime,
          Math.max(0, currentTime)
        );
      } catch {
        // Ignore seek before metadata loaded
      }
    }
    window.dispatchEvent(new CustomEvent('dl-playhead', { detail: currentTime }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seekVersion]);

  // Lightweight playback listeners: zero 60fps root React re-renders
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const handleFrame = (e: { detail: { frame: number } }) => {
      const t = e.detail.frame / fps;
      playheadSecRef.current = t;
      if (timeTextRef.current) {
        timeTextRef.current.textContent = `${t.toFixed(2)}s / ${durationSec.toFixed(2)}s`;
      }
      window.dispatchEvent(new CustomEvent('dl-playhead', { detail: t }));

      // Throttle local word-sync highlight pill updates to ~4Hz
      const now = performance.now();
      if (now - lastUiSyncMsRef.current >= 240) {
        lastUiSyncMsRef.current = now;
        setUiTime(t);
      }
    };
    const handlePlay = () => {
      onPlayingChange(true);
      if (audioRef.current && effectiveAudioSrc && !muted) {
        audioRef.current.currentTime = (player.getCurrentFrame() || 0) / fps;
        audioRef.current.play().catch(() => {});
      }
    };
    const handlePause = () => {
      onPlayingChange(false);
      audioRef.current?.pause();
      setUiTime(playheadSecRef.current);
      onTimeChange(Number(playheadSecRef.current.toFixed(2)));
    };
    const handleEnded = () => {
      onPlayingChange(false);
      audioRef.current?.pause();
      setUiTime(durationSec);
      onTimeChange(Number(durationSec.toFixed(2)));
    };

    player.addEventListener('frameupdate', handleFrame);
    player.addEventListener('play', handlePlay);
    player.addEventListener('pause', handlePause);
    player.addEventListener('ended', handleEnded);
    return () => {
      player.removeEventListener('frameupdate', handleFrame);
      player.removeEventListener('play', handlePlay);
      player.removeEventListener('pause', handlePause);
      player.removeEventListener('ended', handleEnded);
    };
  }, [durationSec, effectiveAudioSrc, fps, muted, onPlayingChange, onTimeChange]);

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (p.isPlaying()) {
      p.pause();
    } else {
      if (playheadSecRef.current >= durationSec - 0.15) {
        p.seekTo(0);
        playheadSecRef.current = 0;
        if (audioRef.current) audioRef.current.currentTime = 0;
      }
      p.play();
    }
  };

  const rewind = () => {
    playerRef.current?.pause();
    playerRef.current?.seekTo(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    playheadSecRef.current = 0;
    setUiTime(0);
    if (timeTextRef.current) {
      timeTextRef.current.textContent = `0.00s / ${durationSec.toFixed(2)}s`;
    }
    window.dispatchEvent(new CustomEvent('dl-playhead', { detail: 0 }));
    onPlayingChange(false);
    onTimeChange(0);
  };

  const activeWords = project.audio_data?.words || [];
  const activeWordIdx = activeWords.findIndex((w) => uiTime >= w.start && uiTime <= w.end);

  return (
    <section className="dl-pane">
      <div className="dl-pane-header">
        <div className="dl-tabs">
          <button type="button" className={`dl-tab ${viewMode === 'live' ? 'active' : ''}`} onClick={() => setViewMode('live')}>
            <Sparkles size={13} /> Live {project.format} Stage
          </button>
          <button type="button" className={`dl-tab ${viewMode === 'exported' ? 'active' : ''}`} onClick={() => setViewMode('exported')} disabled={!verification?.video_url}>
            <Film size={13} /> Exported MP4
          </button>
          <button type="button" className={`dl-tab ${viewMode === 'verify' ? 'active' : ''}`} onClick={() => setViewMode('verify')} disabled={!verification}>
            <ShieldCheck size={13} /> Probe &amp; Frames
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className="dl-pill">
            {dims.w}×{dims.h} · {fps}FPS
          </span>
        </div>
      </div>

      {/* Prominent Always-Visible Size & Platform Resizer Bar */}
      <div
        style={{
          padding: '7px 14px',
          borderBottom: '1px solid var(--border)',
          background: 'rgba(255,255,255,0.015)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 10.5, fontFamily: 'JetBrainsMonoLocal, monospace', color: 'var(--accent-2)', fontWeight: 700, marginRight: 2 }}>
              SIZE:
            </span>
            {SIZE_PRESETS.map((sp) => {
              const active = project.format === sp.id && !showCustomSize;
              const IconComp = sp.id === '9:16' ? Smartphone : sp.id === '16:9' ? Monitor : Square;
              return (
                <button
                  key={sp.id}
                  type="button"
                  className={`dl-btn dl-btn-sm ${active ? 'dl-btn-primary' : ''}`}
                  style={{ padding: '4px 9px', fontSize: 11 }}
                  title={`${sp.label} (${sp.platformHint})`}
                  onClick={() => {
                    setShowCustomSize(false);
                    setViewMode('live');
                    onResizeProject({ format: sp.id, captionBottomPx: sp.captionBottomPx });
                  }}
                >
                  <IconComp size={11} /> {sp.shortLabel}
                </button>
              );
            })}
            <button
              type="button"
              className={`dl-btn dl-btn-sm ${project.format === 'custom' || showCustomSize ? 'dl-btn-primary' : ''}`}
              style={{ padding: '4px 9px', fontSize: 11 }}
              onClick={() => {
                setCustomW(dims.w);
                setCustomH(dims.h);
                setShowCustomSize((v) => !v);
              }}
            >
              <SlidersHorizontal size={11} /> Custom {project.format === 'custom' ? `${dims.w}×${dims.h}` : 'W×H'}
            </button>
          </div>

          <button
            type="button"
            className="dl-btn dl-btn-sm"
            style={{ fontSize: 11, padding: '4px 9px', borderColor: 'rgba(255,107,26,0.38)' }}
            onClick={() => setShowPlatformPicker((v) => !v)}
            title="Choose multiple sizes to export together (YouTube, Instagram, Mobile)"
          >
            <Sparkles size={11} style={{ color: 'var(--accent-2)' }} /> Multi-Size ({selectedPlatforms.length})
          </button>
        </div>

        {(showCustomSize || project.format === 'custom') && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', padding: '6px 8px', borderRadius: 8, background: '#0c1016', border: '1px solid var(--border)' }}>
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>Width:</span>
            <input
              type="number"
              min={320}
              max={3840}
              step={2}
              className="dl-input"
              style={{ width: 82, padding: '4px 7px', fontSize: 11.5 }}
              value={customW}
              onChange={(e) => setCustomW(Number(e.target.value) || 320)}
            />
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>× Height:</span>
            <input
              type="number"
              min={320}
              max={3840}
              step={2}
              className="dl-input"
              style={{ width: 82, padding: '4px 7px', fontSize: 11.5 }}
              value={customH}
              onChange={(e) => setCustomH(Number(e.target.value) || 320)}
            />
            <button
              type="button"
              className="dl-btn dl-btn-primary dl-btn-sm"
              style={{ fontSize: 11 }}
              onClick={() => {
                const evenW = Math.max(320, Math.min(3840, Math.floor(Math.round(customW) / 2) * 2));
                const evenH = Math.max(320, Math.min(3840, Math.floor(Math.round(customH) / 2) * 2));
                setCustomW(evenW);
                setCustomH(evenH);
                setViewMode('live');
                onResizeProject({ format: 'custom', customWidth: evenW, customHeight: evenH });
              }}
            >
              Apply Size
            </button>
            <button
              type="button"
              className="dl-btn dl-btn-sm"
              style={{ fontSize: 11 }}
              onClick={() => {
                const wNext = dims.h;
                const hNext = dims.w;
                setCustomW(wNext);
                setCustomH(hNext);
                setViewMode('live');
                onResizeProject({ format: 'custom', customWidth: wNext, customHeight: hNext });
              }}
              title="Swap Width and Height (Portrait ↔ Landscape)"
            >
              Swap W↔H
            </button>
            {[
              { lbl: '720p Mobile', w: 720, h: 1280 },
              { lbl: '720p YT', w: 1280, h: 720 },
              { lbl: '2K YouTube', w: 2560, h: 1440 },
              { lbl: 'Social Banner', w: 1200, h: 628 },
            ].map((q) => (
              <button
                key={q.lbl}
                type="button"
                className="dl-btn dl-btn-sm"
                style={{ fontSize: 10.5, padding: '3px 7px' }}
                onClick={() => {
                  setCustomW(q.w);
                  setCustomH(q.h);
                  setViewMode('live');
                  onResizeProject({ format: 'custom', customWidth: q.w, customHeight: q.h });
                }}
              >
                {q.lbl}
              </button>
            ))}
          </div>
        )}

        {showPlatformPicker && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', padding: '5px 8px', borderRadius: 8, background: '#0c1016', border: '1px solid var(--border)' }}>
            <span style={{ fontSize: 10.5, fontFamily: 'JetBrainsMonoLocal, monospace', color: 'var(--muted)' }}>EXPORT FOR:</span>
            {PLATFORM_EXPORT_OPTIONS.map((pf) => {
              const active = selectedPlatforms.includes(pf.id);
              return (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => onTogglePlatform(pf.id)}
                  disabled={isRendering}
                  className={`dl-btn dl-btn-sm ${active ? 'dl-btn-primary' : ''}`}
                  style={{ padding: '3px 7px', fontSize: 10.5 }}
                >
                  {active ? '✓ ' : ''}{pf.label}
                </button>
              );
            })}
            <button
              type="button"
              className="dl-btn dl-btn-primary dl-btn-sm"
              style={{ marginLeft: 'auto', fontSize: 11 }}
              onClick={onRenderPlatforms}
              disabled={isRendering || selectedPlatforms.length === 0}
            >
              <Sparkles size={11} /> Export Selected ({selectedPlatforms.length})
            </button>
          </div>
        )}
      </div>

      <div className="dl-pane-body" style={{ alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px' }}>
        {effectiveAudioSrc && (
          <audio ref={audioRef} src={effectiveAudioSrc} muted={muted} preload="auto" style={{ display: 'none' }} />
        )}

        {viewMode === 'live' && (
          <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <div
              style={{
                height: dims.w > dims.h ? 'auto' : '100%',
                width: dims.w > dims.h ? '100%' : 'auto',
                maxHeight: '100%',
                maxWidth: '100%',
                aspectRatio: `${dims.w} / ${dims.h}`,
                borderRadius: 18,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.14)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.62)',
                background: project.style.bg_color || '#0B0F14',
              }}
            >
              <MemoRemotionPlayer
                playerRef={playerRef}
                project={project}
                width={dims.w}
                height={dims.h}
                fps={fps}
                durationInFrames={durationFrames}
              />
            </div>

            {project.scenes.length > 0 && project.mode !== 'talking_head' && (
              <div style={{ width: '100%', maxWidth: 460, display: 'flex', gap: 4 }}>
                {project.scenes.map((sc) => {
                  const span = Math.max(0.2, sc.end - sc.start);
                  const active = uiTime >= sc.start && uiTime < sc.end;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onJumpToScene(sc.start + 0.05)}
                      title={`${sc.microLabel} (${sc.effect} · ${sc.stageStyle || 'default'})`}
                      style={{
                        flex: span,
                        height: 6,
                        borderRadius: 99,
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        background: active
                          ? `linear-gradient(90deg, ${project.style.accent_color}, ${project.style.accent_secondary})`
                          : uiTime >= sc.end
                            ? 'rgba(255,107,26,0.45)'
                            : 'rgba(255,255,255,0.14)',
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {viewMode === 'exported' && activeVerification?.video_url && (
          <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            {verification?.platforms && verification.platforms.length > 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                {verification.platforms.map((pr, idx) => (
                  <button
                    key={pr.platform || idx}
                    type="button"
                    onClick={() => setActivePlatformIdx(idx)}
                    className={`dl-btn dl-btn-sm ${idx === activePlatformIdx ? 'dl-btn-primary' : ''}`}
                    style={{ fontSize: 11 }}
                  >
                    {pr.platform_label || pr.format}
                  </button>
                ))}
              </div>
            )}
            <video
              src={activeVerification.video_url}
              controls
              playsInline
              style={{
                height: activeVerification.width > activeVerification.height ? 'auto' : '100%',
                width: activeVerification.width > activeVerification.height ? '100%' : 'auto',
                maxHeight: '100%',
                maxWidth: '100%',
                aspectRatio: `${activeVerification.width || dims.w} / ${activeVerification.height || dims.h}`,
                borderRadius: 16,
                border: '1px solid rgba(255,107,26,0.45)',
                background: '#000',
              }}
            />
          </div>
        )}

        {viewMode === 'verify' && activeVerification && (
          <div style={{ flex: 1, minHeight: 0, width: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {verification?.platforms && verification.platforms.length > 1 && (
              <div className="dl-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-2)', marginRight: 4 }}>
                  Multi-Platform Pack ({verification.platforms.length}):
                </span>
                {verification.platforms.map((pr, idx) => (
                  <button
                    key={pr.platform || idx}
                    type="button"
                    onClick={() => setActivePlatformIdx(idx)}
                    className={`dl-btn dl-btn-sm ${idx === activePlatformIdx ? 'dl-btn-primary' : ''}`}
                    style={{ fontSize: 11 }}
                  >
                    {pr.platform_label || `${pr.width}×${pr.height}`}
                  </button>
                ))}
              </div>
            )}
            <div className="dl-card" style={{ borderColor: activeVerification.verified ? 'rgba(34,197,94,0.45)' : 'rgba(239,68,68,0.45)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: activeVerification.verified ? '#4ade80' : '#f87171' }}>
                  <CheckCircle2 size={16} /> FFprobe Render Verification {activeVerification.verified ? 'PASSED' : 'FAILED'}
                  {activeVerification.platform_label ? ` · ${activeVerification.platform_label}` : ''}
                </span>
                <button type="button" className="dl-btn dl-btn-sm" onClick={() => setViewMode('exported')}>
                  <Film size={12} /> Watch MP4
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, fontSize: 11.5, fontFamily: 'JetBrainsMonoLocal, monospace' }}>
                <div>Resolution: <strong>{activeVerification.width}×{activeVerification.height}</strong></div>
                <div>FPS: <strong>{activeVerification.fps}</strong></div>
                <div>Duration: <strong>{activeVerification.duration}s</strong></div>
                <div>Video: <strong>{activeVerification.video_codec}</strong></div>
                <div>Audio: <strong>{activeVerification.audio_codec} ({activeVerification.audio_present ? 'OK' : 'MISSING'})</strong></div>
                <div>Max Sync Drift: <strong>{(activeVerification.sync_max_drift_s ?? 0).toFixed(2)}s</strong></div>
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)', wordBreak: 'break-all' }}>
                Saved: {activeVerification.file} ({activeVerification.size_mb} MB)
              </div>
              {activeVerification.theme_ref && (
                <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', fontSize: 11.5, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>
                    Style Recorded: <strong>{activeVerification.theme_ref.theme_name}</strong> ({activeVerification.theme_ref.theme_version})
                  </span>
                  {activeVerification.theme_ref.source_url && (
                    <a href={activeVerification.theme_ref.source_url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd' }}>
                      Source: {activeVerification.theme_ref.source_label || activeVerification.theme_ref.source_url}
                    </a>
                  )}
                </div>
              )}
            </div>

            {activeVerification.frames && activeVerification.frames.length > 0 && (
              <div className="dl-card">
                <div className="dl-label" style={{ marginBottom: 8 }}>
                  <span>Extracted Verification Frames ({activeVerification.frames.length} Checkpoints)</span>
                  <span>{activeVerification.width}×{activeVerification.height}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                  {activeVerification.frames.map((src, i) => (
                    <a key={`${src}-${verifyCacheKey}`} href={src} target="_blank" rel="noreferrer" style={{ display: 'block', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <img src={`${src}?v=${encodeURIComponent(verifyCacheKey)}`} alt={`Frame ${i + 1}`} style={{ width: '100%', aspectRatio: `${activeVerification.width || dims.w} / ${activeVerification.height || dims.h}`, objectFit: 'cover', display: 'block' }} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Playback Controls + Real-Time Voice Sync Strip + Render Actions */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6, borderTop: '1px solid var(--border)' }}>
          {activeWords.length > 0 && (
            <div
              style={{
                background: '#0d1218',
                border: '1px solid var(--border)',
                borderRadius: 9,
                padding: '6px 10px',
                fontSize: 12,
                whiteSpace: 'nowrap',
                overflowX: 'auto',
                display: 'flex',
                gap: 6,
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 10, fontFamily: 'JetBrainsMonoLocal, monospace', color: 'var(--accent-2)', flexShrink: 0 }}>VOICE SYNC:</span>
              {activeWords.slice(Math.max(0, activeWordIdx - 4), Math.max(10, activeWordIdx + 8)).map((w, idx) => {
                const isCur = uiTime >= w.start && uiTime <= w.end;
                return (
                  <button
                    key={`${w.start}-${idx}`}
                    type="button"
                    onClick={() => onJumpToScene(w.start)}
                    style={{
                      border: 'none',
                      borderRadius: 5,
                      padding: '2px 6px',
                      cursor: 'pointer',
                      fontSize: 11.5,
                      fontWeight: isCur ? 700 : 500,
                      background: isCur ? 'var(--accent)' : 'transparent',
                      color: isCur ? '#0B0F14' : 'var(--text)',
                    }}
                  >
                    {w.text}
                  </button>
                );
              })}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button type="button" className="dl-btn dl-btn-sm" onClick={rewind} title="Rewind to 0s">
                <RotateCcw size={13} />
              </button>
              <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" onClick={togglePlay}>
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                {isPlaying ? 'Pause' : 'Play 60fps'}
              </button>
              <button type="button" className="dl-btn dl-btn-sm" onClick={() => setMuted((m) => !m)} title="Toggle preview sound">
                {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
              <span ref={timeTextRef} style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11.5, color: 'var(--muted)' }}>
                {uiTime.toFixed(2)}s / {durationSec.toFixed(2)}s
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {advancedMode && (
                <>
                  <select
                    className="dl-select"
                    style={{ width: 'auto', padding: '4px 8px', fontSize: 11.5 }}
                    value={project.render_profile || 'fast_30fps'}
                    onChange={(e) => onRenderProfileChange(e.target.value as 'turbo_720p' | 'fast_30fps' | 'master_60fps')}
                    disabled={isRendering}
                    title="Render speed & resolution mode"
                  >
                    <option value="turbo_720p">Turbo 720p · 30fps (Fastest)</option>
                    <option value="fast_30fps">Fast 1080p · 30fps (2x Faster)</option>
                    <option value="master_60fps">Master 1080p · 60fps</option>
                  </select>
                  {project.mode === 'script' && (
                    <button type="button" className="dl-btn dl-btn-sm" onClick={onRenderBatch} disabled={isRendering} title="Render English + Bangla MP4s in one click">
                      <Layers size={13} /> Batch (EN + BN)
                    </button>
                  )}
                </>
              )}
              <button
                type="button"
                className="dl-btn dl-btn-sm"
                style={{ borderColor: 'rgba(255,107,26,0.45)', color: 'var(--accent-2)' }}
                onClick={onRenderPlatforms}
                disabled={isRendering || selectedPlatforms.length === 0}
                title="Export tailored MP4s for Mobile, YouTube & Instagram in one click"
              >
                <Sparkles size={13} /> Export YT + IG + Mobile ({selectedPlatforms.length})
              </button>
              <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" onClick={onRenderSingle} disabled={isRendering}>
                <Film size={13} />{' '}
                {isRendering
                  ? `Rendering ${Math.round(renderProgress)}%`
                  : `Render ${project.render_profile === 'turbo_720p' ? '720p' : `${dims.w}×${dims.h}`} MP4`}
              </button>
            </div>
          </div>

          {advancedMode && !showPlatformPicker && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', paddingTop: 2 }}>
              <span style={{ fontSize: 10, fontFamily: 'JetBrainsMonoLocal, monospace', color: 'var(--muted)' }}>PLATFORMS:</span>
              {PLATFORM_EXPORT_OPTIONS.map((pf) => {
                const active = selectedPlatforms.includes(pf.id);
                return (
                  <button
                    key={pf.id}
                    type="button"
                    onClick={() => onTogglePlatform(pf.id)}
                    disabled={isRendering}
                    className={`dl-btn dl-btn-sm ${active ? 'dl-btn-primary' : ''}`}
                    style={{ padding: '2px 7px', fontSize: 10.5 }}
                  >
                    {active ? '✓ ' : ''}{pf.label}
                  </button>
                );
              })}
            </div>
          )}

          {(isRendering || renderStage) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div className="dl-progress-track">
                <div className="dl-progress-fill" style={{ width: `${renderProgress}%` }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>{renderStage}</span>
                <span style={{ fontFamily: 'JetBrainsMonoLocal, monospace' }}>{Math.round(renderProgress)}%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
