import React, { useState } from 'react';
import { Check, Copy, ExternalLink, FileJson2, Film, Play, ShieldCheck, X } from 'lucide-react';
import type { ProjectData, RecentRenderItem } from '../types/studio';

interface RenderHistoryViewProps {
  recentRenders: RecentRenderItem[];
  onVerifyRender: (path: string) => void;
  onLoadProjectJson: (proj: ProjectData) => void;
}

export const RenderHistoryView: React.FC<RenderHistoryViewProps> = ({
  recentRenders,
  onVerifyRender,
  onLoadProjectJson,
}) => {
  const [inspectMeta, setInspectMeta] = useState<{
    filename: string;
    theme_name?: string;
    theme_version?: string;
    source_url?: string;
    rendered_at?: string;
    project_json?: ProjectData;
  } | null>(null);
  const [loadingJson, setLoadingJson] = useState(false);
  const [copied, setCopied] = useState(false);

  const openRecordedJson = async (filename: string) => {
    setLoadingJson(true);
    try {
      const res = await fetch(`/api/renders/json?filename=${encodeURIComponent(filename)}`);
      const data = await res.json();
      if (res.ok && data.project_json) {
        setInspectMeta(data);
      }
    } finally {
      setLoadingJson(false);
    }
  };

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '18px 24px 28px', maxWidth: 1360, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, fontFamily: 'PlusJakartaSansLocal, sans-serif' }}>
            Generated Videos &amp; Style Provenance
          </h1>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 3 }}>
            Every generated MP4 records which reference theme/version, source link, and exact JSON blueprint produced it.
          </div>
        </div>
        <span className="dl-pill">{recentRenders.length} RENDERED VIDEOS</span>
      </div>

      {recentRenders.length === 0 ? (
        <div className="dl-card" style={{ padding: 36, textAlign: 'center', color: 'var(--muted)' }}>
          No rendered MP4 files yet. Pick a theme from the gallery and generate your first video.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 14 }}>
          {recentRenders.map((r) => (
            <div key={r.filename} className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14 }}>
              {/* First verification frame or video thumbnail */}
              <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 10, overflow: 'hidden', background: '#070a0f', border: '1px solid var(--border)' }}>
                <video
                  src={r.video_url}
                  poster={r.frames?.[1] || r.frames?.[0] || undefined}
                  controls
                  preload="metadata"
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.filename}
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'JetBrainsMonoLocal, monospace', flexShrink: 0 }}>
                    {r.size_mb} MB
                  </span>
                </div>

                {/* Recorded Theme + Version + Source Link */}
                <div style={{ padding: '7px 9px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ fontSize: 11.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span style={{ color: 'var(--accent-2)', fontWeight: 700 }}>
                      {r.theme_name || 'Legacy / Unlinked Render'}
                    </span>
                    {r.theme_version && (
                      <span className="dl-pill" style={{ padding: '1px 6px', fontSize: 10 }}>{r.theme_version}</span>
                    )}
                  </div>
                  {r.source_url ? (
                    <a
                      href={r.source_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#93c5fd', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      <ExternalLink size={10} /> {r.source_label || r.source_url}
                    </a>
                  ) : (
                    <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                      {r.rendered_at ? `Rendered ${r.rendered_at}` : 'Rendered before theme provenance tracking'}
                    </span>
                  )}
                </div>

                {/* Frames strip if available */}
                {r.frames && r.frames.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
                    {r.frames.slice(0, 5).map((src, i) => (
                      <a key={src} href={src} target="_blank" rel="noreferrer" style={{ borderRadius: 5, overflow: 'hidden', border: '1px solid var(--border)' }}>
                        <img src={src} alt={`Frame ${i + 1}`} style={{ width: '100%', height: 42, objectFit: 'cover', display: 'block' }} />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }}>
                <a href={r.video_url} target="_blank" rel="noreferrer" className="dl-btn dl-btn-sm">
                  <Play size={12} /> Open MP4
                </a>
                <button type="button" className="dl-btn dl-btn-sm" onClick={() => onVerifyRender(r.path)}>
                  <ShieldCheck size={12} /> Probe &amp; Frames
                </button>
                {r.has_recorded_json && (
                  <button
                    type="button"
                    className="dl-btn dl-btn-primary dl-btn-sm"
                    disabled={loadingJson}
                    onClick={() => openRecordedJson(r.filename)}
                  >
                    <FileJson2 size={12} /> JSON Used
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recorded JSON Inspection Modal */}
      {inspectMeta && inspectMeta.project_json && (
        <div
          onClick={() => setInspectMeta(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(6, 9, 13, 0.84)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
        >
          <div
            className="dl-card"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 760, maxHeight: '88vh', display: 'flex', flexDirection: 'column', gap: 12, padding: 18, background: '#11161d', borderColor: 'rgba(255,107,26,0.38)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Film size={15} style={{ color: 'var(--accent-2)' }} /> {inspectMeta.filename}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                  Theme: <strong style={{ color: 'var(--text)' }}>{inspectMeta.theme_name} ({inspectMeta.theme_version})</strong>
                  {inspectMeta.source_url && (
                    <>
                      {' · '}
                      <a href={inspectMeta.source_url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd' }}>
                        {inspectMeta.source_url}
                      </a>
                    </>
                  )}
                </div>
              </div>
              <button type="button" className="dl-btn dl-btn-sm" onClick={() => setInspectMeta(null)}>
                <X size={14} />
              </button>
            </div>

            <textarea
              readOnly
              rows={16}
              className="dl-textarea"
              style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11 }}
              value={JSON.stringify(inspectMeta.project_json, null, 2)}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="dl-btn dl-btn-sm"
                onClick={async () => {
                  await navigator.clipboard.writeText(JSON.stringify(inspectMeta.project_json, null, 2));
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copied' : 'Copy JSON'}
              </button>
              <button
                type="button"
                className="dl-btn dl-btn-primary dl-btn-sm"
                onClick={() => {
                  if (inspectMeta.project_json) {
                    onLoadProjectJson(inspectMeta.project_json);
                    setInspectMeta(null);
                  }
                }}
              >
                Load JSON into Studio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
