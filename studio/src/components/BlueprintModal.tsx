import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileJson2, Layers, Sparkles, Upload, Wand2, X } from 'lucide-react';
import {
  buildAllStylesMatcherPrompt,
  buildExternalAiPrompt,
  buildPureWorldsCatalogJson,
  CAPTION_ANIMATION_OPTIONS,
  CAPTION_STYLE_OPTIONS,
  DEFAULT_PLATFORM_PACK,
  PLATFORM_EXPORT_OPTIONS,
  type BlueprintCatalogItem,
  type BlueprintExportBundle,
  type BlueprintImportReport,
  type EffectCatalogEntry,
  type ProjectData,
  type StageCatalogEntry,
  type ThemeEntry,
} from '../types/studio';

interface BlueprintModalProps {
  open: boolean;
  initialTab?: 'export' | 'import';
  currentProject?: ProjectData;
  stages: StageCatalogEntry[];
  musicPresets: Array<{ id: string; label: string; mood: string }>;
  themes?: ThemeEntry[];
  effects?: EffectCatalogEntry[];
  icons?: string[];
  voices?: Array<{ id: string; label: string; lang: string }>;
  onClose: () => void;
  onImportProject: (project: ProjectData, report: BlueprintImportReport) => void;
  onImportAndRenderSingle?: (project: ProjectData, report: BlueprintImportReport) => void;
  onImportAndRenderPlatforms?: (project: ProjectData, report: BlueprintImportReport, platforms: string[]) => void;
}

export const BlueprintModal: React.FC<BlueprintModalProps> = ({
  open,
  initialTab = 'export',
  currentProject,
  stages,
  musicPresets,
  themes = [],
  effects = [],
  icons = [],
  voices = [],
  onClose,
  onImportProject,
  onImportAndRenderSingle,
  onImportAndRenderPlatforms,
}) => {
  const [tab, setTab] = useState<'export' | 'import'>(initialTab);
  const [blueprints, setBlueprints] = useState<BlueprintCatalogItem[]>([]);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [archFilter, setArchFilter] = useState('');
  const [selectedBpId, setSelectedBpId] = useState('');
  const [durationMin, setDurationMin] = useState<number>(1.5);
  const [fmt, setFmt] = useState<ProjectData['format']>('9:16');
  const [langMode, setLangMode] = useState<'english' | 'bangla' | 'bilingual'>('english');
  const [promptProfile, setPromptProfile] = useState<'standard' | 'ai_pulse_en' | 'ai_pulse_bn'>('standard');
  const [captionStyle, setCaptionStyle] = useState<string>('');
  const [captionAnim, setCaptionAnim] = useState<string>('');
  const [musicPreset, setMusicPreset] = useState<string>('orbital_hans');
  const [topic, setTopic] = useState('');
  const [allowMix, setAllowMix] = useState(true);

  const [bundle, setBundle] = useState<BlueprintExportBundle | null>(null);
  const [exporting, setExporting] = useState(false);
  const [copiedWhich, setCopiedWhich] = useState<'prompt' | 'json' | 'all_styles' | 'pure_worlds' | ''>('');
  const [matcherTopic, setMatcherTopic] = useState('');
  const [showWorldsPreview, setShowWorldsPreview] = useState(false);

  const [importText, setImportText] = useState('');
  const [importFmtOverride, setImportFmtOverride] = useState<string>('');
  const [resolveMedia, setResolveMedia] = useState(true);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const [importDragActive, setImportDragActive] = useState(false);
  const [exportPlatforms, setExportPlatforms] = useState<string[]>(DEFAULT_PLATFORM_PACK);

  const toggleImportPlatform = (id: string) => {
    setExportPlatforms((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || blueprints.length > 0) return;
    fetch('/api/blueprints')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.blueprints) && d.blueprints.length) {
          setBlueprints(d.blueprints);
          setSelectedBpId((cur) => cur || d.blueprints[0].id);
        }
      })
      .catch(() => {});
  }, [open, blueprints.length]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blueprints.filter((bp) => {
      if (stageFilter && bp.stageStyle !== stageFilter) return false;
      if (archFilter && bp.archetype !== archFilter) return false;
      if (q && !bp.name.toLowerCase().includes(q) && !bp.desc.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [blueprints, search, stageFilter, archFilter]);

  if (!open) return null;

  const generateBundle = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/blueprint/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blueprint_id: selectedBpId,
          duration_minutes: durationMin,
          format: fmt,
          language_mode: langMode,
          caption_style: captionStyle,
          caption_animation: captionAnim,
          prompt_profile: promptProfile,
          music_preset: musicPreset,
          topic,
          allow_stage_mix: allowMix,
        }),
      });
      const data = await res.json();
      if (res.ok && data.llm_prompt) {
        setBundle(data as BlueprintExportBundle);
      }
    } finally {
      setExporting(false);
    }
  };

  const copyText = async (txt: string, which: 'prompt' | 'json' | 'all_styles' | 'pure_worlds') => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedWhich(which);
      setTimeout(() => setCopiedWhich(''), 2000);
    } catch {
      // ignore clipboard fallback
    }
  };

  const downloadWorldsDirectory = () => {
    const raw = buildPureWorldsCatalogJson({
      themes,
      effects,
      stages,
      icons,
      musicPresets,
      voices,
      topic: matcherTopic,
    });
    const blob = new Blob([raw], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dokkholab-worlds-directory-${themes.length}worlds-${effects.length || 85}slides.json`;
    a.click();
  };

  const downloadSkeleton = () => {
    if (!bundle) return;
    const blob = new Blob([JSON.stringify(bundle.skeleton_json, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `blueprint-${bundle.blueprint.id}-${durationMin}m.json`;
    a.click();
  };

  const handleImportSubmit = async (mode: 'load' | 'render_single' | 'render_platforms' = 'load') => {
    setImportError('');
    setImporting(true);
    try {
      const res = await fetch('/api/blueprint/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          raw_json: importText,
          format: importFmtOverride || null,
          resolve_media: resolveMedia,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportError(data.error || 'Import failed');
        return;
      }
      if (mode === 'render_platforms' && onImportAndRenderPlatforms) {
        onImportAndRenderPlatforms(data.project as ProjectData, data.report as BlueprintImportReport, exportPlatforms);
      } else if (mode === 'render_single' && onImportAndRenderSingle) {
        onImportAndRenderSingle(data.project as ProjectData, data.report as BlueprintImportReport);
      } else {
        onImportProject(data.project as ProjectData, data.report as BlueprintImportReport);
      }
      onClose();
    } catch (err) {
      setImportError(String(err));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(6, 9, 13, 0.82)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="dl-card"
        style={{
          width: '100%',
          maxWidth: 1120,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          padding: 18,
          background: '#11161d',
          borderColor: 'rgba(255,107,26,0.35)',
          boxShadow: '0 32px 90px rgba(0,0,0,0.85)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="dl-pill">DIRECT COPY &amp; PASTE AI JSON (NO DOWNLOAD / UPLOAD NEEDED)</div>
            <div className="dl-tabs">
              <button type="button" className={`dl-tab ${tab === 'export' ? 'active' : ''}`} onClick={() => setTab('export')}>
                <Sparkles size={13} /> 1. Copy JSON / AI Prompt
              </button>
              <button type="button" className={`dl-tab ${tab === 'import' ? 'active' : ''}`} onClick={() => setTab('import')}>
                <FileJson2 size={13} /> 2. Paste Video JSON (From Other AI)
              </button>
            </div>
          </div>
          <button type="button" className="dl-btn dl-btn-sm" onClick={onClose}>
            <X size={14} /> Close
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tab === 'export' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {currentProject && (
                <div className="dl-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', borderColor: 'rgba(255,107,26,0.38)' }}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent-2)' }}>
                      Quick Copy Current Studio Style: {currentProject.themeRef?.theme_name || currentProject.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                      Copy the AI Prompt + JSON straight to clipboard, send it to ChatGPT/Claude/Gemini, then switch to Tab 2 to paste back.
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" onClick={() => copyText(buildExternalAiPrompt(currentProject), 'prompt')}>
                      {copiedWhich === 'prompt' ? <Check size={12} /> : <Copy size={12} />} Copy AI Prompt + JSON
                    </button>
                    <button type="button" className="dl-btn dl-btn-sm" onClick={() => copyText(JSON.stringify(currentProject, null, 2), 'json')}>
                      {copiedWhich === 'json' ? <Check size={12} /> : <Copy size={12} />} Copy Current JSON Only
                    </button>
                    <button type="button" className="dl-btn dl-btn-sm" onClick={() => setTab('import')}>
                      Go to Paste Box →
                    </button>
                  </div>
                </div>
              )}
              {themes.length > 0 && (
                <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 9, borderColor: 'rgba(56,189,248,0.38)', background: 'rgba(14,22,34,0.85)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#7dd3fc' }}>
                        AI World Matchmaker &amp; Slide Directory JSON ({themes.length} Worlds × {effects.length || 85} Slide Designs)
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                        Gives Claude / ChatGPT / Gemini every world&apos;s visual chrome, pop-up style, best topics &amp; 20–24 signature slides so it picks the best format for your topic and writes 15–55 zero-repeat scenes (1–5 min).
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="dl-btn dl-btn-primary dl-btn-sm"
                        onClick={() =>
                          copyText(
                            buildAllStylesMatcherPrompt({
                              themes,
                              effects,
                              stages,
                              icons,
                              musicPresets,
                              voices,
                              topic: matcherTopic,
                            }),
                            'all_styles'
                          )
                        }
                      >
                        {copiedWhich === 'all_styles' ? <Check size={12} /> : <Sparkles size={12} />}
                        {copiedWhich === 'all_styles' ? `Copied AI Matcher (${themes.length} Worlds)!` : 'Copy AI Matcher Prompt + Worlds'}
                      </button>
                      <button
                        type="button"
                        className="dl-btn dl-btn-sm"
                        onClick={() =>
                          copyText(
                            buildPureWorldsCatalogJson({
                              themes,
                              effects,
                              stages,
                              icons,
                              musicPresets,
                              voices,
                              topic: matcherTopic,
                            }),
                            'pure_worlds'
                          )
                        }
                        title="Copy ONLY raw JSON without wrapper text"
                      >
                        {copiedWhich === 'pure_worlds' ? <Check size={12} /> : <FileJson2 size={12} />}
                        {copiedWhich === 'pure_worlds' ? 'Copied Pure Directory JSON!' : 'Copy Pure Directory JSON'}
                      </button>
                      <button type="button" className="dl-btn dl-btn-sm" onClick={downloadWorldsDirectory} title="Save Worlds Directory .json">
                        <Download size={12} /> .json
                      </button>
                      <button type="button" className="dl-btn dl-btn-sm" onClick={() => setShowWorldsPreview((v) => !v)}>
                        {showWorldsPreview ? 'Hide Worlds Map' : `Browse ${themes.length} Worlds`}
                      </button>
                      <button type="button" className="dl-btn dl-btn-sm" onClick={() => setTab('import')}>
                        Paste Matched JSON →
                      </button>
                    </div>
                  </div>
                  <input
                    className="dl-input"
                    placeholder="Optional: paste your video topic or brief here before copying so the AI matches the best world directly..."
                    value={matcherTopic}
                    onChange={(e) => setMatcherTopic(e.target.value)}
                  />
                  {showWorldsPreview && (
                    <div style={{ maxHeight: 240, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8, paddingTop: 4 }}>
                      {themes.map((t) => (
                        <div key={t.id} style={{ padding: 8, borderRadius: 9, border: '1px solid var(--border)', background: '#0b1016', display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <strong style={{ fontSize: 11.5, color: 'var(--text)' }}>{t.name}</strong>
                            <span style={{ fontSize: 9.5, color: '#7dd3fc', fontFamily: 'JetBrainsMonoLocal, monospace' }}>
                              {t.world_profile?.world_chrome || 'auto'}
                            </span>
                          </div>
                          <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                            {(t.world_profile?.best_for_topics || [t.category]).slice(0, 3).join(' · ')}
                          </div>
                          <div style={{ fontSize: 10, color: '#4ade80' }}>
                            {t.world_profile?.signature_slides_and_designs?.length || t.extracted_rules.motion.effects_used.length} unique slides ·{' '}
                            {t.world_profile?.popup_design_style?.split(',')[0] || 'Kinetic pop-ups'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 14, minHeight: 0 }}>
              {/* Left: 2,400+ Variations Picker */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 6 }}>
                  <input
                    className="dl-input"
                    placeholder={`Search ${blueprints.length || 2400} variations...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <select className="dl-select" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
                    <option value="">All {stages.length || 25} Stages</option>
                    {stages.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                  <select className="dl-select" value={archFilter} onChange={(e) => setArchFilter(e.target.value)}>
                    <option value="">All Pacing Styles</option>
                    <option value="was_saas_demo">@whatastory SaaS Explainer</option>
                    <option value="was_ai_explainer">@whatastory AI Storytelling</option>
                    <option value="fb_explainer">Cartoon Physics &amp; Science Explainer</option>
                    <option value="cinema_doc">Cinematic Storyteller Documentary</option>
                    <option value="dark_waveform_reel">Dark Waveform Audio &amp; Essay</option>
                    <option value="narrative_constellation">Midnight Constellation Deep-Dive</option>
                    <option value="viral_pulse">Viral High-Retention (60s-90s)</option>
                    <option value="ai_pulse_news">AI News 60s Breakdown</option>
                    <option value="doc_explainer">Documentary 1–5m</option>
                    <option value="saas_tutorial">SaaS &amp; Tech Walkthrough</option>
                    <option value="editorial_issue">Editorial Magazine</option>
                    <option value="data_research">Data Research &amp; Charts</option>
                  </select>
                </div>

                <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                  Showing {filtered.length} of {blueprints.length} style + animation blueprints:
                </div>

                <div style={{ maxHeight: 420, overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, paddingRight: 4 }}>
                  {filtered.map((bp) => {
                    const active = bp.id === selectedBpId;
                    return (
                      <button
                        key={bp.id}
                        type="button"
                        onClick={() => setSelectedBpId(bp.id)}
                        style={{
                          textAlign: 'left',
                          padding: 10,
                          borderRadius: 10,
                          cursor: 'pointer',
                          border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                          background: active ? 'rgba(255,107,26,0.12)' : '#0c1016',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 5,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <span style={{ width: 12, height: 12, borderRadius: 4, background: bp.style.bg_color, border: '1px solid rgba(255,255,255,0.2)' }} />
                            <span style={{ width: 12, height: 12, borderRadius: 4, background: bp.style.accent_color }} />
                            <span style={{ width: 12, height: 12, borderRadius: 4, background: bp.style.accent_secondary }} />
                          </div>
                          <span style={{ fontSize: 9.5, fontFamily: 'JetBrainsMonoLocal, monospace', color: 'var(--accent-2)' }}>
                            {bp.light ? 'LIGHT' : 'DARK'} · ~{bp.avgBeatSec}s/beat
                          </span>
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', lineHeight: 1.3 }}>{bp.name}</div>
                        <div style={{ fontSize: 10.5, color: 'var(--muted)', lineHeight: 1.3 }}>{bp.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Export Parameters + Prompt Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  <div className="dl-label">Video Length, Format &amp; AI Prompt Settings</div>

                  <div style={{ display: 'flex', gap: 5 }}>
                    {[1, 2, 3, 5, 10].map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`dl-btn dl-btn-sm ${durationMin === m ? 'dl-btn-primary' : ''}`}
                        style={{ flex: 1 }}
                        onClick={() => setDurationMin(m)}
                      >
                        {m} Min
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <label className="dl-field">
                      <span className="dl-label">Format</span>
                      <select className="dl-select" value={fmt} onChange={(e) => setFmt(e.target.value as ProjectData['format'])}>
                        <option value="9:16">9:16 (Vertical)</option>
                        <option value="16:9">16:9 (Widescreen)</option>
                        <option value="4:5">4:5 (Social Feed)</option>
                        <option value="1:1">1:1 (Square)</option>
                      </select>
                    </label>
                    <label className="dl-field">
                      <span className="dl-label">AI Prompt Mode</span>
                      <select className="dl-select" value={promptProfile} onChange={(e) => setPromptProfile(e.target.value as 'standard' | 'ai_pulse_en' | 'ai_pulse_bn')}>
                        <option value="standard">General Custom Topic</option>
                        <option value="ai_pulse_en">AI Pulse Daily (EN Shorts)</option>
                        <option value="ai_pulse_bn">AI Pulse বাংলা (BN Reels)</option>
                      </select>
                    </label>
                    <label className="dl-field">
                      <span className="dl-label">Subtitle Style</span>
                      <select className="dl-select" value={captionStyle} onChange={(e) => setCaptionStyle(e.target.value)}>
                        <option value="">Theme Default</option>
                        {CAPTION_STYLE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>{opt.label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="dl-field">
                      <span className="dl-label">Subtitle Animation</span>
                      <select className="dl-select" value={captionAnim} onChange={(e) => setCaptionAnim(e.target.value)}>
                        <option value="">Theme Default</option>
                        {CAPTION_ANIMATION_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>{opt.label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="dl-field">
                      <span className="dl-label">AI Script Language</span>
                      <select className="dl-select" value={langMode} onChange={(e) => setLangMode(e.target.value as 'english' | 'bangla' | 'bilingual')}>
                        <option value="english">English</option>
                        <option value="bangla">Bangla (বাংলা)</option>
                        <option value="bilingual">Flexible / Bilingual</option>
                      </select>
                    </label>
                    <label className="dl-field">
                      <span className="dl-label">Background Music Style</span>
                      <select className="dl-select" value={musicPreset} onChange={(e) => setMusicPreset(e.target.value)}>
                        {(musicPresets.length
                          ? musicPresets
                          : [{ id: 'orbital_hans', label: '01 · Cosmic Organ & Space Swell', mood: 'awe' }]
                        ).map((mp) => (
                          <option key={mp.id} value={mp.id}>{mp.label}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="dl-field">
                    <span className="dl-label">Your Topic / Brief (Optional)</span>
                    <textarea
                      rows={2}
                      className="dl-textarea"
                      placeholder="e.g. How Bangladeshi students can apply tuition-free German master's degrees step-by-step..."
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    />
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <input type="checkbox" checked={allowMix} onChange={(e) => setAllowMix(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
                    Mix multiple visual stages dynamically across scenes
                  </label>

                  <button type="button" className="dl-btn dl-btn-primary" onClick={generateBundle} disabled={exporting || !selectedBpId}>
                    <Wand2 size={14} /> {exporting ? 'Generating Blueprint...' : 'Generate AI Blueprint JSON + Prompt'}
                  </button>
                </div>

                {bundle && (
                  <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 8, borderColor: 'var(--accent)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5 }}>
                      <strong style={{ color: 'var(--accent-2)' }}>
                        Ready: {bundle.stats.scene_count} scenes · {Math.round(bundle.stats.duration_sec)}s · ~{bundle.stats.estimated_words} words
                      </strong>
                      <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                        {bundle.stats.icon_choices} icons + `imageQuery` enabled
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" onClick={() => copyText(bundle.llm_prompt, 'prompt')}>
                        {copiedWhich === 'prompt' ? <Check size={12} /> : <Copy size={12} />} Copy Full AI Prompt + JSON
                      </button>
                      <button type="button" className="dl-btn dl-btn-sm" onClick={() => copyText(JSON.stringify(bundle.skeleton_json, null, 2), 'json')}>
                        {copiedWhich === 'json' ? <Check size={12} /> : <Copy size={12} />} Copy JSON Only
                      </button>
                      <button type="button" className="dl-btn dl-btn-sm" onClick={downloadSkeleton}>
                        <Download size={12} /> Download .json
                      </button>
                    </div>

                    <textarea
                      readOnly
                      rows={8}
                      className="dl-textarea"
                      style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11 }}
                      value={bundle.llm_prompt}
                    />
                  </div>
                )}
              </div>
            </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                  Paste the JSON returned by Claude, ChatGPT, or Gemini. If it specifies <code>target_theme_id</code>, Studio automatically switches to that exact video design and fills your script, visuals, and animations (markdown ```json``` fences are cleaned automatically).
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="dl-btn dl-btn-primary dl-btn-sm"
                    onClick={async () => {
                      try {
                        const clip = await navigator.clipboard.readText();
                        if (clip) setImportText(clip);
                      } catch {
                        setImportError('Press Ctrl+V inside the box below to paste your AI JSON.');
                      }
                    }}
                  >
                    <Copy size={12} /> Paste from Clipboard
                  </button>
                  {importText && (
                    <button type="button" className="dl-btn dl-btn-sm" onClick={() => setImportText('')}>
                      Clear Box
                    </button>
                  )}
                  <label className="dl-btn dl-btn-sm" style={{ cursor: 'pointer', opacity: 0.8 }}>
                    <Upload size={12} /> From .json File
                    <input
                      type="file"
                      accept="application/json,.json,.txt"
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setImportText(await f.text());
                      }}
                    />
                  </label>
                </div>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setImportDragActive(true);
                }}
                onDragLeave={() => setImportDragActive(false)}
                onDrop={async (e) => {
                  e.preventDefault();
                  setImportDragActive(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) setImportText(await f.text());
                }}
                style={{
                  border: `1.5px dashed ${importDragActive ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 12,
                  padding: 6,
                  background: importDragActive ? 'rgba(255,107,26,0.08)' : 'transparent',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--muted)', padding: '2px 6px 6px' }}>
                  Drag &amp; drop a `.json` file here or paste completed script JSON below:
                </div>
                <textarea
                  rows={10}
                  className="dl-textarea"
                  style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11.5 }}
                  placeholder='Paste completed AI JSON here (e.g. { "schema": "dokkholab_llm_v2", "scenes": [...] })...'
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                />
              </div>

              <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 10 }}>
                <div className="dl-label">
                  <span>Multi-Platform Export Formats (Facebook · Instagram · YouTube)</span>
                  <span style={{ fontSize: 10.5, color: 'var(--accent-2)' }}>{exportPlatforms.length} selected</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {PLATFORM_EXPORT_OPTIONS.map((pf) => {
                    const active = exportPlatforms.includes(pf.id);
                    return (
                      <button
                        key={pf.id}
                        type="button"
                        onClick={() => toggleImportPlatform(pf.id)}
                        className={`dl-btn dl-btn-sm ${active ? 'dl-btn-primary' : ''}`}
                        style={{ fontSize: 11 }}
                      >
                        {active ? '✓ ' : ''}{pf.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                    <span>Target Format:</span>
                    <select className="dl-select" style={{ width: 'auto' }} value={importFmtOverride} onChange={(e) => setImportFmtOverride(e.target.value)}>
                      <option value="">Keep Format from JSON</option>
                      <option value="9:16">Force 9:16 (1080×1920)</option>
                      <option value="16:9">Force 16:9 (1920×1080)</option>
                      <option value="4:5">Force 4:5 (1080×1350)</option>
                      <option value="1:1">Force 1:1 (1080×1080)</option>
                    </select>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12 }}>
                    <input type="checkbox" checked={resolveMedia} onChange={(e) => setResolveMedia(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
                    Auto-fetch &amp; cache relevant pop-up images (`imageQuery` / URLs)
                  </label>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="dl-btn dl-btn-primary" onClick={() => handleImportSubmit('load')} disabled={importing || !importText.trim()}>
                    <Layers size={14} /> {importing ? 'Validating & Loading...' : 'Load Pasted JSON Into Studio'}
                  </button>
                  {onImportAndRenderSingle && (
                    <button type="button" className="dl-btn" style={{ borderColor: 'rgba(255,107,26,0.45)' }} onClick={() => handleImportSubmit('render_single')} disabled={importing || !importText.trim()}>
                      <Sparkles size={14} /> Paste &amp; Render MP4 Now
                    </button>
                  )}
                  {onImportAndRenderPlatforms && (
                    <button
                      type="button"
                      className="dl-btn"
                      onClick={() => handleImportSubmit('render_platforms')}
                      disabled={importing || !importText.trim()}
                    >
                      <Sparkles size={14} /> Export Multi-Size ({exportPlatforms.length}: FB + IG + YT)
                    </button>
                  )}
                </div>
              </div>

              {importError && (
                <div className="dl-card" style={{ borderColor: 'var(--danger)', color: '#fca5a5', fontSize: 12 }}>
                  {importError}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
