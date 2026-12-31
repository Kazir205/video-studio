import React, { useEffect, useRef } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import type { ProjectData } from '../types/studio';

interface TimelineDockProps {
  project: ProjectData;
  currentTime: number;
  selectedSceneId: string | null;
  selectedOverlayId: string | null;
  onSeek: (timeSec: number) => void;
  onSelectScene: (sceneId: string) => void;
  onSelectOverlay: (overlayId: string) => void;
}

export const TimelineDock: React.FC<TimelineDockProps> = React.memo(({
  project,
  currentTime,
  selectedSceneId,
  selectedOverlayId,
  onSeek,
  onSelectScene,
  onSelectOverlay,
}) => {
  const duration = Math.max(4, Number(project.duration || 10));
  const playPct = Math.min(100, Math.max(0, (currentTime / duration) * 100));
  const needleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPlayhead = (ev: Event) => {
      const t = Number((ev as CustomEvent<number>).detail || 0);
      if (needleRef.current) {
        const pct = Math.min(100, Math.max(0, (t / duration) * 100));
        needleRef.current.style.left = `${pct}%`;
      }
    };
    window.addEventListener('dl-playhead', onPlayhead);
    return () => window.removeEventListener('dl-playhead', onPlayhead);
  }, [duration]);

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    onSeek(Number((frac * duration).toFixed(2)));
  };

  const peaks = project.audio_data?.waveform_peaks || [];
  const captions = project.audio_data?.caption_chunks || [];
  const sfx = project.audio_data?.sfx_events || [];

  return (
    <div
      style={{
        height: 176,
        margin: '0 12px 10px 12px',
        background: 'var(--panel)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* Header + Scrubber Bar */}
      <div
        style={{
          height: 30,
          padding: '0 12px',
          borderBottom: '1px solid var(--border)',
          display: 'grid',
          gridTemplateColumns: '115px 1fr',
          alignItems: 'center',
          gap: 10,
          background: 'rgba(255,255,255,0.02)',
        }}
      >
        <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--muted)' }}>
          TIMELINE · 60FPS
        </span>
        <div
          onClick={handleRulerClick}
          style={{
            position: 'relative',
            height: 22,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 10,
            fontFamily: 'JetBrainsMonoLocal, monospace',
            color: 'var(--muted)',
          }}
          title="Click anywhere to scrub timeline"
        >
          {[0, 0.2, 0.4, 0.6, 0.8, 1].map((frac) => (
            <span key={frac}>{(duration * frac).toFixed(1)}s</span>
          ))}
        </div>
      </div>

      {/* Tracks Container */}
      <div style={{ flex: 1, position: 'relative', padding: '6px 12px', display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto' }}>
        {/* Track 1: Scenes (Mode A) OR Auto/Manual Pop-Up Overlays (Mode B) */}
        <div style={{ display: 'grid', gridTemplateColumns: '115px 1fr', alignItems: 'center', gap: 10, height: 32 }}>
          <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--accent-2)' }}>
            {project.mode === 'talking_head' ? 'Pop-Up Overlays' : 'Motion Scenes'}
          </span>
          <div style={{ position: 'relative', height: '100%', background: '#0c1016', borderRadius: 7, overflow: 'hidden', border: '1px solid var(--border)' }}>
            {project.mode !== 'talking_head'
              ? project.scenes.map((sc, idx) => {
                  const left = (sc.start / duration) * 100;
                  const width = Math.max(2.5, ((sc.end - sc.start) / duration) * 100);
                  const active = sc.id === selectedSceneId;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        onSelectScene(sc.id);
                        onSeek(sc.start + 0.05);
                      }}
                      style={{
                        position: 'absolute',
                        left: `${left}%`,
                        width: `calc(${width}% - 2px)`,
                        top: 2,
                        bottom: 2,
                        borderRadius: 5,
                        border: active ? '1.5px solid #F7F5F0' : '1px solid rgba(255,107,26,0.45)',
                        background: active ? 'rgba(255, 107, 26, 0.34)' : 'rgba(255, 107, 26, 0.14)',
                        color: 'var(--text)',
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '0 6px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                      title={`${sc.microLabel}: ${sc.effect}`}
                    >
                      #{idx + 1} {sc.effect}
                    </button>
                  );
                })
              : project.overlays.map((ov) => {
                  const left = (ov.start / duration) * 100;
                  const width = Math.max(3.5, ((ov.end - ov.start) / duration) * 100);
                  const active = ov.id === selectedOverlayId;
                  return (
                    <button
                      key={ov.id}
                      type="button"
                      onClick={() => {
                        onSelectOverlay(ov.id);
                        onSeek(ov.start + 0.05);
                      }}
                      style={{
                        position: 'absolute',
                        left: `${left}%`,
                        width: `calc(${width}% - 2px)`,
                        top: 2,
                        bottom: 2,
                        borderRadius: 5,
                        border: active
                          ? '1.5px solid #F7F5F0'
                          : ov.origin === 'manual' || ov.locked
                            ? '1px solid #38bdf8'
                            : '1px solid rgba(255,107,26,0.55)',
                        background:
                          ov.origin === 'manual' || ov.locked
                            ? 'rgba(56, 189, 248, 0.22)'
                            : 'rgba(255, 107, 26, 0.24)',
                        color: 'var(--text)',
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '0 6px',
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        cursor: 'pointer',
                      }}
                    >
                      {ov.locked || ov.origin === 'manual' ? <Lock size={9} /> : <Sparkles size={9} />}
                      {ov.effect}
                    </button>
                  );
                })}
          </div>
        </div>

        {/* Track 2: Synced Captions */}
        <div style={{ display: 'grid', gridTemplateColumns: '115px 1fr', alignItems: 'center', gap: 10, height: 28 }}>
          <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--muted)' }}>
            Synced Captions
          </span>
          <div
            onClick={handleRulerClick}
            style={{ position: 'relative', height: '100%', background: '#0c1016', borderRadius: 7, overflow: 'hidden', border: '1px solid var(--border)', cursor: 'pointer' }}
          >
            {captions.map((c, idx) => {
              const left = (c.start / duration) * 100;
              const width = Math.max(1.5, ((c.end - c.start) / duration) * 100);
              const isCur = currentTime >= c.start && currentTime <= c.end;
              return (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    left: `${left}%`,
                    width: `calc(${width}% - 2px)`,
                    top: 3,
                    bottom: 3,
                    borderRadius: 4,
                    background: isCur ? 'rgba(255, 138, 61, 0.35)' : 'rgba(255,255,255,0.08)',
                    border: isCur ? '1px solid var(--accent-2)' : 'none',
                    fontSize: 9.5,
                    color: 'var(--text)',
                    padding: '0 4px',
                    display: 'flex',
                    alignItems: 'center',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {c.text}
                </div>
              );
            })}
          </div>
        </div>

        {/* Track 3: Audio Waveform + Ducked SFX Markers */}
        <div style={{ display: 'grid', gridTemplateColumns: '115px 1fr', alignItems: 'center', gap: 10, height: 34 }}>
          <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--muted)' }}>
            Voice &amp; SFX ({sfx.length})
          </span>
          <div
            onClick={handleRulerClick}
            style={{
              position: 'relative',
              height: '100%',
              background: '#0c1016',
              borderRadius: 7,
              overflow: 'hidden',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              padding: '0 4px',
              cursor: 'pointer',
            }}
          >
            {(peaks.length ? peaks : Array.from({ length: 90 }, (_, i) => 0.12 + 0.18 * Math.abs(Math.sin(i * 0.4)))).slice(0, 140).map((pk, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: `${Math.max(12, Math.min(92, pk * 100))}%`,
                  borderRadius: 2,
                  background: 'rgba(255, 107, 26, 0.42)',
                }}
              />
            ))}
            {sfx.map((ev, idx) => (
              <div
                key={idx}
                title={`${ev.time}s: ${ev.kind} (${ev.label})`}
                style={{
                  position: 'absolute',
                  left: `${(ev.time / duration) * 100}%`,
                  top: 2,
                  width: 4,
                  height: 10,
                  borderRadius: 2,
                  background: '#38bdf8',
                }}
              />
            ))}
          </div>
        </div>

        {/* Global Red/Orange Playhead Indicator across Tracks Column */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '137px',
            right: '12px',
            pointerEvents: 'none',
          }}
        >
          <div
            ref={needleRef}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${playPct}%`,
              width: 2,
              background: 'var(--accent)',
              boxShadow: '0 0 10px var(--accent)',
            }}
          />
        </div>
      </div>
    </div>
  );
});
