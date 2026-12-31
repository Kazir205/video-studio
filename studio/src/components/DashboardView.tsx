import React, { useState } from 'react';
import { Check, Clapperboard, Copy, Download, FileCode2, FileJson2, FolderOpen, Play, ShieldCheck, Sparkles, Video } from 'lucide-react';
import type { ProjectData } from '../types/studio';

export interface WhatAStoryStyleCard {
  id: string;
  name: string;
  referenceVideo: string;
  badge: string;
  stageStyle: string;
  effect: string;
  desc: string;
  template: ProjectData;
}

interface RecentRenderItem {
  filename: string;
  path: string;
  video_url: string;
  size_mb: number;
  mtime: number;
  frames: string[];
}

interface DashboardViewProps {
  templates: Record<string, ProjectData>;
  whatastoryStyles?: WhatAStoryStyleCard[];
  savedProjects: string[];
  recentRenders: RecentRenderItem[];
  blueprintsCount?: number;
  onLoadTemplate: (proj: ProjectData) => void;
  onLoadSavedProject: (filename: string) => void;
  onStartTalkingHead: () => void;
  onVerifyRender: (path: string) => void;
  onOpenBlueprints: (tab: 'export' | 'import') => void;
}

const TEMPLATE_CARDS = [
  {
    key: 'demo_34_variations',
    fallbackKey: 'demo_19_effects',
    badge: '34 EFFECTS · 8 STAGES',
    title: '34 Motion Variations & 8 Stages Showcase',
    desc: 'Traverses all 34 React motion effects, alternating light/dark stages, transitions & expressive voice pacing.',
  },
  {
    key: 'ai_news_english',
    badge: 'AI NEWS · 9:16 EN',
    title: 'Multi-Stage AI News (English)',
    desc: 'Hook burst → Editorial Split VS → Daylight Bento KPI → Matrix Terminal → Swiss Kinetic Type → Chat → CTA.',
  },
  {
    key: 'ai_news_bangla',
    badge: 'AI NEWS · 9:16 BN',
    title: 'Multi-Stage AI News (Bangla)',
    desc: 'Expressive bn-BD-PradeepNeural voice synced with Hind Siliguri Bangla captions across 8 animated worlds.',
  },
  {
    key: 'saas_light_16x9',
    badge: '16:9 · DAYLIGHT LIGHT',
    title: 'Daylight SaaS Explainer (16:9 Widescreen)',
    desc: 'Crisp cobalt-on-white widescreen canvas with Bento cards, browser mockup, timeline & smooth push-in camera.',
  },
  {
    key: 'editorial_mag_4x5',
    badge: '4:5 · PRINT MAGAZINE',
    title: 'Editorial Magazine Deep-Dive (4:5 Feed)',
    desc: 'Warm ivory editorial styling with quote spotlights, card fans & portrait feed sizing for social feeds.',
  },
  {
    key: 'dev_terminal_16x9',
    badge: '16:9 · CODE TERMINAL',
    title: 'Developer Terminal Walkthrough (Emerald)',
    desc: 'Live typed CLI terminal, scanline backdrop, control matrix & radial gauge built for engineering breakdowns.',
  },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  templates,
  whatastoryStyles = [],
  savedProjects,
  recentRenders,
  blueprintsCount = 960,
  onLoadTemplate,
  onLoadSavedProject,
  onStartTalkingHead,
  onVerifyRender,
  onOpenBlueprints,
}) => {
  const showcaseProj = templates.demo_34_variations || templates.demo_19_effects;
  const [copiedId, setCopiedId] = useState<string>('');

  const downloadStyleJson = (card: WhatAStoryStyleCard) => {
    const blob = new Blob([JSON.stringify(card.template, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${card.id}-template.json`;
    a.click();
  };

  const copyStyleJson = async (card: WhatAStoryStyleCard) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(card.template, null, 2));
      setCopiedId(card.id);
      setTimeout(() => setCopiedId((cur) => (cur === card.id ? '' : cur)), 2000);
    } catch {
      downloadStyleJson(card);
    }
  };

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 24px', maxWidth: 1380, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Hero Banner */}
      <div
        className="dl-card"
        style={{
          padding: 24,
          background: 'radial-gradient(circle at 85% 20%, rgba(255,107,26,0.16) 0%, transparent 55%), var(--panel)',
          borderColor: 'rgba(255,107,26,0.28)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ maxWidth: 720 }}>
          <div className="dl-pill" style={{ marginBottom: 10 }}>
            DOKKHOLAB STUDIO · 44 EFFECTS · 20 STAGES · ZERO PAID APIS
          </div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, fontFamily: 'PlusJakartaSansLocal, sans-serif' }}>
            Multi-Stage Code-Motion &amp; Bilingual Voice Studio
          </h2>
          <p style={{ margin: '8px 0 0 0', fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.55 }}>
            44 reusable React motion graphics (including all 10 @whatastory SaaS &amp; AI explainer animations), 20 animated light/dark stages, fast Bangladeshi Bangla &amp; English Edge-TTS, editable JSON round-trip with icon/imageQuery resolution, and smart Talking-Head Keyword Cutaways.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="dl-btn dl-btn-primary" onClick={() => onOpenBlueprints('export')}>
            <FileJson2 size={15} /> {blueprintsCount}+ Blueprints &amp; AI JSON
          </button>
          {showcaseProj && (
            <button type="button" className="dl-btn" onClick={() => onLoadTemplate(showcaseProj)}>
              <Sparkles size={15} /> Open &quot;34 Variations&quot; Demo
            </button>
          )}
          <button type="button" className="dl-btn" onClick={onStartTalkingHead}>
            <Video size={15} /> Mode B: Talking-Head Auto Edit
          </button>
        </div>
      </div>

      {/* @whatastory Channel Style Gallery */}
      {whatastoryStyles.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="dl-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>@whatastory Channel Video Styles ({whatastoryStyles.length} Exact Studio Templates + Editable JSON)</span>
            <span style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 400 }}>Download/Copy JSON → edit topic/script + icon + imageQuery → Upload back into Studio</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 12 }}>
            {whatastoryStyles.map((card) => (
              <div key={card.id} className="dl-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                    <span className="dl-pill">{card.badge}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <span title="Background" style={{ width: 14, height: 14, borderRadius: 4, background: card.template.style.bg_color, border: '1px solid rgba(255,255,255,0.22)' }} />
                      <span title="Accent" style={{ width: 14, height: 14, borderRadius: 4, background: card.template.style.accent_color }} />
                      <span title="Secondary" style={{ width: 14, height: 14, borderRadius: 4, background: card.template.style.accent_secondary }} />
                    </div>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700 }}>{card.name}</h3>
                  <div style={{ fontSize: 11, color: 'var(--accent-2)', marginTop: 3, fontFamily: 'JetBrainsMonoLocal, monospace' }}>{card.referenceVideo}</div>
                  <p style={{ margin: '6px 0 0 0', fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>{card.desc}</p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" style={{ flex: 1 }} onClick={() => onLoadTemplate(card.template)}>
                    <Clapperboard size={13} /> Open Style
                  </button>
                  <button type="button" className="dl-btn dl-btn-sm" onClick={() => downloadStyleJson(card)} title="Download editable @whatastory JSON format">
                    <Download size={12} /> JSON
                  </button>
                  <button type="button" className="dl-btn dl-btn-sm" onClick={() => copyStyleJson(card)} title="Copy JSON to clipboard">
                    {copiedId === card.id ? <Check size={12} /> : <Copy size={12} />} {copiedId === card.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Templates Grid */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="dl-label">Multi-Stage Formats &amp; Templates (6 Ready-to-Render Styles)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
          {TEMPLATE_CARDS.map((item) => {
            const proj = templates[item.key] || (item.fallbackKey ? templates[item.fallbackKey] : undefined);
            if (!proj) return null;
            return (
              <div key={item.key} className="dl-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <span className="dl-pill" style={{ marginBottom: 8 }}>{item.badge}</span>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{item.title}</h3>
                  <p style={{ margin: '6px 0 0 0', fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>{item.desc}</p>
                </div>
                <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" onClick={() => onLoadTemplate(proj)}>
                  <Clapperboard size={13} /> Open in Studio ({proj.scenes.length} scenes · {proj.format})
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-Column Saved JSON Projects + Recent Renders */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 14 }}>
        <section className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="dl-label">
            <span><FileCode2 size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} /> Saved JSON Projects</span>
            <span>{savedProjects.length} files</span>
          </div>
          {savedProjects.length === 0 ? (
            <div style={{ fontSize: 12.5, color: 'var(--muted)', padding: '12px 0' }}>
              No saved custom JSON files yet. Use &quot;Save JSON&quot; in the top bar anytime.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {savedProjects.map((name) => (
                <div key={name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 8, background: 'var(--panel)', border: '1px solid var(--border)' }}>
                  <span style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 12 }}>{name}</span>
                  <button type="button" className="dl-btn dl-btn-sm" onClick={() => onLoadSavedProject(name)}>
                    <FolderOpen size={12} /> Load
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="dl-label">
            <span><Play size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} /> Recent Verified Renders (output/)</span>
            <span>{recentRenders.length} MP4s</span>
          </div>
          {recentRenders.length === 0 ? (
            <div style={{ fontSize: 12.5, color: 'var(--muted)', padding: '12px 0' }}>
              Rendered MP4s will appear here with verification thumbnails.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentRenders.map((r) => (
                <div key={r.filename} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 10px', borderRadius: 9, background: 'var(--panel)', border: '1px solid var(--border)' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.filename}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{r.size_mb} MB · {r.frames?.length || 0} verification frames</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <a href={r.video_url} target="_blank" rel="noreferrer" className="dl-btn dl-btn-sm">
                      <Play size={12} /> Open
                    </a>
                    <button type="button" className="dl-btn dl-btn-sm" onClick={() => onVerifyRender(r.path)}>
                      <ShieldCheck size={12} /> Probe
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
