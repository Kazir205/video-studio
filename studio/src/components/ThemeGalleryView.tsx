import React, { useMemo, useRef, useState } from 'react';
import { Player } from '@remotion/player';
import {
  Check,
  Clapperboard,
  Copy,
  Download,
  ExternalLink,
  FileJson2,
  Film,
  Link2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { DokkhoLabVideo } from '../remotion/DokkhoLabVideo';
import { buildExternalAiPrompt, resolveProjectDimensions, SIZE_PRESETS, type ProjectData, type ThemeEntry } from '../types/studio';

interface ThemeGalleryViewProps {
  themes: ThemeEntry[];
  categories: string[];
  advancedMode: boolean;
  isRendering: boolean;
  onUseTheme: (theme: ThemeEntry, customBlueprint?: ProjectData) => void;
  onGenerateFromTheme: (theme: ThemeEntry, customBlueprint?: ProjectData) => void;
  onUseForTalkingHead?: (theme: ThemeEntry, customBlueprint?: ProjectData) => void;
  onToggleFavorite: (themeId: string) => void;
  onRenderSample: (themeId: string) => Promise<void>;
  onCreateFromLink: (payload: {
    source_url: string;
    name: string;
    version: string;
    category: string;
    base_theme_id: string;
    description: string;
    format: string;
    custom_json?: string;
    render_sample: boolean;
  }) => Promise<ThemeEntry | null>;
  onOpenLegacyBlueprints?: () => void;
  onOpenPasteJson?: () => void;
  onCopyAllStyles?: () => Promise<boolean>;
  onCopyPureWorldsJson?: () => Promise<boolean>;
  onOpenInstantLink?: () => void;
}

type GalleryFilter = 'featured' | 'favorites' | 'recent' | 'all' | string;

const ThemeSampleCard: React.FC<{
  theme: ThemeEntry;
  onOpenDetail: () => void;
  onUseStyle: () => void;
  onToggleFavorite: () => void;
  onRenderSample: () => void;
}> = ({ theme, onOpenDetail, onUseStyle, onToggleFavorite, onRenderSample }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const toggleCardPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const rules = theme.extracted_rules;

  return (
    <div
      className="dl-card"
      onClick={onOpenDetail}
      style={{
        padding: 0,
        overflow: 'hidden',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        transition: 'border-color 0.16s, transform 0.12s',
      }}
    >
      {/* Sample Video First */}
      <div
        style={{
          position: 'relative',
          aspectRatio: '16 / 9',
          background: rules.colors.background || '#0B0F14',
          borderBottom: '1px solid var(--border)',
          overflow: 'hidden',
        }}
      >
        {theme.sample_ready && theme.sample_video_url ? (
          <>
            <video
              ref={videoRef}
              src={theme.sample_video_url}
              poster={theme.sample_poster_url || undefined}
              muted
              loop
              playsInline
              preload="metadata"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: rules.layout.format === '9:16' ? 'contain' : 'cover',
                display: 'block',
                background: rules.colors.background || '#0B0F14',
              }}
            />
            <button
              type="button"
              onClick={toggleCardPlay}
              title={playing ? 'Pause sample preview' : 'Play sample preview'}
              style={{
                position: 'absolute',
                inset: 0,
                background: playing ? 'transparent' : 'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.45) 100%)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {!playing && (
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 999,
                    background: 'rgba(11,15,20,0.84)',
                    border: '1.5px solid rgba(255,255,255,0.28)',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: '0 8px 28px rgba(0,0,0,0.55)',
                  }}
                >
                  <Play size={20} fill="#fff" style={{ marginLeft: 2 }} />
                </span>
              )}
              {playing && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: 10,
                    right: 10,
                    width: 30,
                    height: 30,
                    borderRadius: 999,
                    background: 'rgba(11,15,20,0.78)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Pause size={13} />
                </span>
              )}
            </button>
          </>
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: 14,
              background: `radial-gradient(circle at 50% 30%, ${rules.colors.accent}28 0%, ${rules.colors.background} 70%)`,
            }}
          >
            <Film size={24} style={{ color: rules.colors.accent }} />
            <div style={{ fontSize: 12, fontWeight: 600, color: rules.colors.text }}>No sample rendered yet</div>
            <button
              type="button"
              className="dl-btn dl-btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                onRenderSample();
              }}
            >
              <RefreshCw size={12} /> Render 5s Sample
            </button>
          </div>
        )}

        {/* Top Badges */}
        <div
          style={{
            position: 'absolute',
            top: 9,
            left: 10,
            display: 'flex',
            gap: 6,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 999,
              fontSize: 10.5,
              fontWeight: 700,
              fontFamily: 'JetBrainsMonoLocal, monospace',
              background: 'rgba(11,15,20,0.82)',
              color: '#f8fafc',
              border: '1px solid rgba(255,255,255,0.16)',
            }}
          >
            {rules.layout.format} · {theme.sample_duration_sec ? `${theme.sample_duration_sec}s` : 'Sample'}
          </span>
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 999,
              fontSize: 10.5,
              fontWeight: 700,
              background: 'rgba(255,107,26,0.92)',
              color: '#0b0f14',
            }}
          >
            {theme.version}
          </span>
        </div>

        {/* Favourite Star */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          title={theme.is_favorite ? 'Remove from Favourites' : 'Save to Favourites'}
          style={{
            position: 'absolute',
            top: 8,
            right: 9,
            width: 30,
            height: 30,
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(11,15,20,0.8)',
            color: theme.is_favorite ? '#facc15' : '#cbd5e1',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          <Star size={14} fill={theme.is_favorite ? '#facc15' : 'none'} />
        </button>
      </div>

      {/* Card Footer Info */}
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1, justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--accent-2)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {theme.category}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span title="Background" style={{ width: 11, height: 11, borderRadius: 3, background: rules.colors.background, border: '1px solid rgba(255,255,255,0.22)' }} />
              <span title="Accent" style={{ width: 11, height: 11, borderRadius: 3, background: rules.colors.accent }} />
              <span title="Secondary" style={{ width: 11, height: 11, borderRadius: 3, background: rules.colors.secondary }} />
            </div>
          </div>

          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>{theme.name}</h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}>
            <span
              style={{
                fontSize: 10,
                fontFamily: 'JetBrainsMonoLocal, monospace',
                padding: '2px 6px',
                borderRadius: 6,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--border)',
                color: '#cbd5e1',
              }}
            >
              {theme.blueprint_json?.scenes?.length || rules.pacing.scene_count || 16} unique slides ·{' '}
              {(theme.world_profile?.world_chrome || 'auto').replace(/_/g, ' ')}
            </span>
          </div>

          {theme.world_profile?.best_for_topics?.length ? (
            <div style={{ fontSize: 11, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Best for: {theme.world_profile.best_for_topics.slice(0, 2).join(' · ')}
            </div>
          ) : null}

          <a
            href={theme.source_url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11.5,
              color: '#93c5fd',
              textDecoration: 'none',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            title={`Source reference: ${theme.source_url}`}
          >
            <ExternalLink size={11} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{theme.source_label}</span>
          </a>
        </div>

        <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
          <button
            type="button"
            className="dl-btn dl-btn-sm"
            style={{ flex: 1 }}
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail();
            }}
          >
            <FileJson2 size={12} /> Rules &amp; JSON
          </button>
          <button
            type="button"
            className="dl-btn dl-btn-primary dl-btn-sm"
            style={{ flex: 1 }}
            onClick={(e) => {
              e.stopPropagation();
              onUseStyle();
            }}
          >
            <Clapperboard size={12} /> Use Style
          </button>
        </div>
      </div>
    </div>
  );
};

export const ThemeGalleryView: React.FC<ThemeGalleryViewProps> = ({
  themes,
  categories,
  advancedMode,
  isRendering,
  onUseTheme,
  onGenerateFromTheme,
  onUseForTalkingHead,
  onToggleFavorite,
  onRenderSample,
  onCreateFromLink,
  onOpenLegacyBlueprints,
  onOpenPasteJson,
  onCopyAllStyles,
  onCopyPureWorldsJson,
  onOpenInstantLink,
}) => {
  const [filter, setFilter] = useState<GalleryFilter>('featured');
  const [search, setSearch] = useState('');
  const [activeTheme, setActiveTheme] = useState<ThemeEntry | null>(null);
  const [detailPreviewMode, setDetailPreviewMode] = useState<'sample' | 'live'>('sample');
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedAiPrompt, setCopiedAiPrompt] = useState(false);
  const [copiedReusablePrompt, setCopiedReusablePrompt] = useState(false);
  const [copiedAllStyles, setCopiedAllStyles] = useState(false);
  const [copiedPureJson, setCopiedPureJson] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');
  const [newVersion, setNewVersion] = useState('v1.0');
  const [newCategory, setNewCategory] = useState(categories[0] || 'SaaS & Product');
  const [newBaseId, setNewBaseId] = useState(themes[0]?.id || 'was_infinity_saas');
  const [newFormat, setNewFormat] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCustomJson, setNewCustomJson] = useState('');
  const [newRenderSample, setNewRenderSample] = useState(true);
  const [savingLink, setSavingLink] = useState(false);
  const [linkError, setLinkError] = useState('');

  const featuredCount = useMemo(() => themes.filter((t) => t.featured || t.is_custom).length, [themes]);
  const favCount = useMemo(() => themes.filter((t) => t.is_favorite).length, [themes]);
  const recentCount = useMemo(() => themes.filter((t) => Boolean(t.last_used_at)).length, [themes]);

  const visibleThemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = themes;

    if (!q) {
      if (filter === 'featured') {
        list = themes.filter((t) => t.featured || t.is_custom);
      } else if (filter === 'favorites') {
        list = themes.filter((t) => t.is_favorite);
      } else if (filter === 'recent') {
        list = themes
          .filter((t) => Boolean(t.last_used_at))
          .sort((a, b) => b.last_used_at.localeCompare(a.last_used_at));
      } else if (filter !== 'all') {
        list = themes.filter((t) => t.category === filter);
      }
    }

    if (q) {
      list = themes.filter((t) => {
        const hay = [
          t.name,
          t.category,
          t.source_label,
          t.source_url,
          t.source_channel,
          t.description,
          t.extracted_rules.motion.primary_effect_label,
          t.extracted_rules.layout.stage_label,
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }
    return list;
  }, [themes, filter, search]);

  const openDetail = (t: ThemeEntry) => {
    setActiveTheme(t);
    setDetailPreviewMode(t.sample_ready && t.sample_video_url ? 'sample' : 'live');
    setJsonText(JSON.stringify(t.blueprint_json, null, 2));
    setJsonError('');
  };

  const parseEditedBlueprint = (): ProjectData | undefined => {
    if (!activeTheme) return undefined;
    try {
      const parsed = JSON.parse(jsonText) as ProjectData;
      setJsonError('');
      return parsed;
    } catch (err) {
      setJsonError(`Invalid JSON: ${String(err)}`);
      return undefined;
    }
  };

  const copyBlueprintJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // ignore clipboard fallback
    }
  };

  const downloadBlueprintJson = () => {
    if (!activeTheme) return;
    const blob = new Blob([jsonText], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${activeTheme.id}-${activeTheme.version}.json`;
    a.click();
  };

  const handleAddLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError('');
    if (!newUrl.trim()) {
      setLinkError('Please paste a YouTube video or channel link.');
      return;
    }
    setSavingLink(true);
    try {
      const created = await onCreateFromLink({
        source_url: newUrl.trim(),
        name: newName.trim(),
        version: newVersion.trim() || 'v1.0',
        category: newCategory,
        base_theme_id: newBaseId,
        description: newDesc.trim(),
        format: newFormat,
        custom_json: newCustomJson.trim() || undefined,
        render_sample: newRenderSample,
      });
      if (created) {
        setAddModalOpen(false);
        setNewUrl('');
        setNewName('');
        setNewDesc('');
        setNewCustomJson('');
        setFilter('featured');
        openDetail(created);
      }
    } catch (err) {
      setLinkError(String(err));
    } finally {
      setSavingLink(false);
    }
  };

  // Sync live theme updates (e.g. after favorite toggle or sample render) into open modal
  const liveActiveTheme = activeTheme ? themes.find((t) => t.id === activeTheme.id) || activeTheme : null;

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '18px 24px 28px', maxWidth: 1360, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Clean Top Intro + Search + Add Link */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, fontFamily: 'PlusJakartaSansLocal, sans-serif', letterSpacing: '-0.02em' }}>
            Pick a Reference Style by Video Sample
          </h1>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 3 }}>
            Watch the sample first, inspect the source link &amp; extracted style rules, then generate with its ready JSON blueprint.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: 250 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
            <input
              className="dl-input"
              style={{ paddingLeft: 30 }}
              placeholder="Search themes, channels..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {onOpenInstantLink && (
            <button type="button" className="dl-btn dl-btn-primary" onClick={onOpenInstantLink}>
              <Zap size={14} /> Instant Link to Video
            </button>
          )}
          <button type="button" className="dl-btn" onClick={() => setAddModalOpen(true)}>
            <Plus size={14} /> Add Reference Link
          </button>
          {onCopyAllStyles && (
            <button
              type="button"
              className="dl-btn"
              title="Copy all 18 video worlds + AI matcher prompt + 61 slide designs for Claude, ChatGPT, or Gemini"
              onClick={async () => {
                const ok = await onCopyAllStyles();
                if (ok) {
                  setCopiedAllStyles(true);
                  setTimeout(() => setCopiedAllStyles(false), 2200);
                }
              }}
            >
              {copiedAllStyles ? <Check size={14} style={{ color: '#4ade80' }} /> : <Sparkles size={14} style={{ color: 'var(--accent-2)' }} />}
              {copiedAllStyles ? `Copied ${themes.length} Worlds + Prompt!` : 'Copy All Worlds (AI Matcher)'}
            </button>
          )}
          {onCopyPureWorldsJson && (
            <button
              type="button"
              className="dl-btn"
              title="Copy ONLY the pure JSON directory of every video world, slide design & pop-up style"
              onClick={async () => {
                const ok = await onCopyPureWorldsJson();
                if (ok) {
                  setCopiedPureJson(true);
                  setTimeout(() => setCopiedPureJson(false), 2200);
                }
              }}
            >
              {copiedPureJson ? <Check size={14} style={{ color: '#4ade80' }} /> : <FileJson2 size={14} />}
              {copiedPureJson ? 'Copied Directory JSON!' : 'Copy Worlds JSON'}
            </button>
          )}
          {advancedMode && onOpenLegacyBlueprints && (
            <button type="button" className="dl-btn" onClick={onOpenLegacyBlueprints}>
              <Sparkles size={14} /> 2,400+ Blueprints &amp; Worlds
            </button>
          )}
        </div>
      </div>

      {/* Category / Filter Pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <button type="button" className={`dl-btn dl-btn-sm ${filter === 'featured' ? 'dl-btn-primary' : ''}`} onClick={() => { setSearch(''); setFilter('featured'); }}>
          Featured ({featuredCount})
        </button>
        <button type="button" className={`dl-btn dl-btn-sm ${filter === 'favorites' ? 'dl-btn-primary' : ''}`} onClick={() => { setSearch(''); setFilter('favorites'); }}>
          ★ Favourites ({favCount})
        </button>
        <button type="button" className={`dl-btn dl-btn-sm ${filter === 'recent' ? 'dl-btn-primary' : ''}`} onClick={() => { setSearch(''); setFilter('recent'); }}>
          Recent ({recentCount})
        </button>
        <span style={{ width: 1, height: 18, background: 'var(--border)', margin: '0 2px' }} />
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`dl-btn dl-btn-sm ${filter === cat ? 'dl-btn-primary' : ''}`}
            onClick={() => { setSearch(''); setFilter(cat); }}
          >
            {cat}
          </button>
        ))}
        <button type="button" className={`dl-btn dl-btn-sm ${filter === 'all' ? 'dl-btn-primary' : ''}`} onClick={() => { setSearch(''); setFilter('all'); }}>
          All ({themes.length})
        </button>
      </div>

      {/* Sample-First Cards Grid */}
      {visibleThemes.length === 0 ? (
        <div className="dl-card" style={{ padding: 36, textAlign: 'center', color: 'var(--muted)' }}>
          {filter === 'favorites'
            ? 'No favourites yet. Click the ★ on any theme card to pin it here.'
            : filter === 'recent'
              ? 'No recently used themes yet. Open or generate with any theme to track it here.'
              : 'No themes matched your search.'}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 }}>
          {visibleThemes.map((theme) => (
            <ThemeSampleCard
              key={theme.id}
              theme={theme}
              onOpenDetail={() => openDetail(theme)}
              onUseStyle={() => onUseTheme(theme)}
              onToggleFavorite={() => onToggleFavorite(theme.id)}
              onRenderSample={() => onRenderSample(theme.id)}
            />
          ))}
        </div>
      )}

      {/* Theme Detail Modal: Video Sample + Source Link + Extracted Rules + Ready JSON + Generate */}
      {liveActiveTheme && (
        <div
          onClick={() => setActiveTheme(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 110,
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
            style={{
              width: '100%',
              maxWidth: 1140,
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              padding: 18,
              background: '#11161d',
              borderColor: 'rgba(255,107,26,0.38)',
              boxShadow: '0 32px 90px rgba(0,0,0,0.88)',
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <span className="dl-pill">{liveActiveTheme.category} · {liveActiveTheme.version}</span>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {liveActiveTheme.name}
                </h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="dl-btn dl-btn-sm"
                  onClick={() => onToggleFavorite(liveActiveTheme.id)}
                >
                  <Star size={13} fill={liveActiveTheme.is_favorite ? '#facc15' : 'none'} color={liveActiveTheme.is_favorite ? '#facc15' : 'currentColor'} />
                  {liveActiveTheme.is_favorite ? 'Favourited' : 'Favourite'}
                </button>
                <button type="button" className="dl-btn dl-btn-sm" onClick={() => setActiveTheme(null)}>
                  <X size={14} /> Close
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 16 }}>
              {/* Left: Playable Video Sample + Source Link + Ready JSON */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Sample vs Live Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div className="dl-tabs">
                    <button
                      type="button"
                      className={`dl-tab ${detailPreviewMode === 'sample' ? 'active' : ''}`}
                      onClick={() => setDetailPreviewMode('sample')}
                      disabled={!liveActiveTheme.sample_ready}
                    >
                      <Film size={12} /> Playable Sample MP4
                    </button>
                    <button
                      type="button"
                      className={`dl-tab ${detailPreviewMode === 'live' ? 'active' : ''}`}
                      onClick={() => setDetailPreviewMode('live')}
                    >
                      <Sparkles size={12} /> Live Interactive Stage
                    </button>
                  </div>

                  <button
                    type="button"
                    className="dl-btn dl-btn-sm"
                    onClick={() => onRenderSample(liveActiveTheme.id)}
                    disabled={isRendering}
                    title="Re-render fresh 5s MP4 preview sample"
                  >
                    <RefreshCw size={12} /> {liveActiveTheme.sample_ready ? 'Refresh Sample' : 'Render Sample'}
                  </button>
                </div>

                {/* Video Player */}
                <div
                  style={{
                    borderRadius: 14,
                    overflow: 'hidden',
                    border: '1px solid var(--border-strong)',
                    background: liveActiveTheme.extracted_rules.colors.background || '#0B0F14',
                    aspectRatio: '16 / 9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {detailPreviewMode === 'sample' && liveActiveTheme.sample_ready ? (
                    <video
                      key={liveActiveTheme.sample_video_url}
                      src={liveActiveTheme.sample_video_url}
                      poster={liveActiveTheme.sample_poster_url || undefined}
                      controls
                      autoPlay
                      loop
                      playsInline
                      style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
                    />
                  ) : (() => {
                    const liveDims = resolveProjectDimensions(liveActiveTheme.blueprint_json);
                    return (
                      <Player
                        component={DokkhoLabVideo as unknown as React.ComponentType<Record<string, unknown>>}
                        inputProps={{ project: liveActiveTheme.blueprint_json }}
                        compositionWidth={liveDims.w}
                        compositionHeight={liveDims.h}
                        fps={liveActiveTheme.blueprint_json.fps || 30}
                        durationInFrames={Math.max(90, Math.round((liveActiveTheme.blueprint_json.duration || 8) * (liveActiveTheme.blueprint_json.fps || 30)))}
                        style={{ width: '100%', height: '100%' }}
                        controls
                        loop
                        acknowledgeRemotionLicense
                      />
                    );
                  })()}
                </div>

                {/* Visible Source Reference Link */}
                <div className="dl-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 12px' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      Source Reference ({liveActiveTheme.source_channel})
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {liveActiveTheme.source_label}
                    </div>
                    <a
                      href={liveActiveTheme.source_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: 11.5, color: '#93c5fd', wordBreak: 'break-all' }}
                    >
                      {liveActiveTheme.source_url}
                    </a>
                  </div>
                  <a href={liveActiveTheme.source_url} target="_blank" rel="noreferrer" className="dl-btn dl-btn-sm" style={{ flexShrink: 0 }}>
                    <ExternalLink size={12} /> Open Source
                  </a>
                </div>

                {/* Ready JSON Blueprint */}
                <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <span className="dl-label" style={{ marginBottom: 0 }}>Ready JSON Blueprint (Copy or Edit)</span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="dl-btn dl-btn-primary dl-btn-sm"
                        onClick={async () => {
                          const parsed = parseEditedBlueprint() || liveActiveTheme.blueprint_json;
                          try {
                            await navigator.clipboard.writeText(buildExternalAiPrompt(parsed));
                            setCopiedAiPrompt(true);
                            setTimeout(() => setCopiedAiPrompt(false), 2000);
                          } catch {
                            // ignore
                          }
                        }}
                        title="Copy prompt + theme JSON to paste directly into ChatGPT, Claude, or Gemini"
                      >
                        {copiedAiPrompt ? <Check size={12} /> : <Sparkles size={12} />} {copiedAiPrompt ? 'Copied AI Prompt!' : 'Copy AI Prompt'}
                      </button>
                      <button type="button" className="dl-btn dl-btn-sm" onClick={copyBlueprintJson}>
                        {copiedJson ? <Check size={12} /> : <Copy size={12} />} {copiedJson ? 'Copied' : 'Copy JSON'}
                      </button>
                      {onOpenPasteJson && (
                        <button
                          type="button"
                          className="dl-btn dl-btn-sm"
                          onClick={() => {
                            setActiveTheme(null);
                            onOpenPasteJson();
                          }}
                        >
                          Paste AI JSON
                        </button>
                      )}
                      <button type="button" className="dl-btn dl-btn-sm" onClick={downloadBlueprintJson} title="Download .json file (optional)">
                        <Download size={12} />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={8}
                    className="dl-textarea"
                    style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11, lineHeight: 1.45 }}
                    value={jsonText}
                    onChange={(e) => {
                      setJsonText(e.target.value);
                      setJsonError('');
                    }}
                  />
                  {jsonError && <div style={{ fontSize: 11.5, color: '#fca5a5' }}>{jsonError}</div>}
                </div>

                {/* Visible Reusable Prompt */}
                <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 7, borderColor: 'rgba(255,107,26,0.34)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span className="dl-label" style={{ marginBottom: 0 }}>Reusable Theme Prompt</span>
                    <button
                      type="button"
                      className="dl-btn dl-btn-sm"
                      onClick={async () => {
                        const parsed = parseEditedBlueprint() || liveActiveTheme.blueprint_json;
                        const promptStr = liveActiveTheme.reusable_prompt || buildExternalAiPrompt(parsed);
                        try {
                          await navigator.clipboard.writeText(promptStr);
                          setCopiedReusablePrompt(true);
                          setTimeout(() => setCopiedReusablePrompt(false), 2000);
                        } catch {
                          // ignore
                        }
                      }}
                    >
                      {copiedReusablePrompt ? <Check size={12} /> : <Copy size={12} />} {copiedReusablePrompt ? 'Prompt Copied!' : 'Copy Prompt'}
                    </button>
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: 10,
                      borderRadius: 8,
                      background: 'rgba(11,15,20,0.75)',
                      border: '1px solid var(--border)',
                      fontFamily: 'JetBrainsMonoLocal, monospace',
                      fontSize: 11,
                      lineHeight: 1.45,
                      whiteSpace: 'pre-wrap',
                      color: '#cbd5e1',
                      maxHeight: 160,
                      overflowY: 'auto',
                    }}
                  >
                    {liveActiveTheme.reusable_prompt || buildExternalAiPrompt(liveActiveTheme.blueprint_json)}
                  </pre>
                </div>
              </div>

              {/* Right: Extracted Style Rules (7 Axes) + Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{liveActiveTheme.description}</div>

                {/* 1. Colors */}
                <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="dl-label">
                    <span>Colors</span>
                    <span>{liveActiveTheme.extracted_rules.colors.mode} Mode</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                    {[
                      ['BG', liveActiveTheme.extracted_rules.colors.background],
                      ['Card', liveActiveTheme.extracted_rules.colors.card],
                      ['Text', liveActiveTheme.extracted_rules.colors.text],
                      ['Accent', liveActiveTheme.extracted_rules.colors.accent],
                      ['Accent 2', liveActiveTheme.extracted_rules.colors.secondary],
                    ].map(([lbl, hex]) => (
                      <div key={lbl} style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', padding: 6, borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                        <span style={{ width: '100%', height: 18, borderRadius: 5, background: hex, border: '1px solid rgba(255,255,255,0.18)' }} />
                        <span style={{ fontSize: 10, fontWeight: 700 }}>{lbl}</span>
                        <span style={{ fontSize: 9.5, color: 'var(--muted)', fontFamily: 'JetBrainsMonoLocal, monospace', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>{hex}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Typography */}
                <div className="dl-card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                  <div style={{ gridColumn: '1 / -1' }} className="dl-label">Typography</div>
                  <div><span style={{ color: 'var(--muted)' }}>Display:</span> <strong>{liveActiveTheme.extracted_rules.typography.display_font}</strong></div>
                  <div><span style={{ color: 'var(--muted)' }}>Body:</span> <strong>{liveActiveTheme.extracted_rules.typography.body_font}</strong></div>
                  <div><span style={{ color: 'var(--muted)' }}>Mono:</span> <strong>{liveActiveTheme.extracted_rules.typography.mono_font}</strong></div>
                  <div><span style={{ color: 'var(--muted)' }}>Bangla:</span> <strong>{liveActiveTheme.extracted_rules.typography.bangla_font}</strong></div>
                </div>

                {/* 3. Layout & 4. Motion */}
                <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
                  <div className="dl-label">Layout &amp; Motion</div>
                  <div><span style={{ color: 'var(--muted)' }}>Format:</span> <strong>{liveActiveTheme.extracted_rules.layout.format}</strong> · <span style={{ color: 'var(--muted)' }}>Stage:</span> <strong>{liveActiveTheme.extracted_rules.layout.stage_label}</strong></div>
                  <div style={{ color: 'var(--muted)', fontSize: 11.5 }}>{liveActiveTheme.extracted_rules.layout.composition}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Primary Motion:</span> <strong>{liveActiveTheme.extracted_rules.motion.primary_effect_label}</strong></div>
                  <div><span style={{ color: 'var(--muted)' }}>Transition / Rig:</span> <strong>{liveActiveTheme.extracted_rules.motion.transition}</strong> · <strong>{liveActiveTheme.extracted_rules.motion.camera_rig}</strong></div>
                </div>

                {liveActiveTheme.world_profile && (
                  <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12, borderColor: 'rgba(56,189,248,0.3)' }}>
                    <div className="dl-label">
                      <span>World Chrome &amp; {liveActiveTheme.world_profile.signature_slides_and_designs.length} Unique Slides</span>
                      <span style={{ fontSize: 10.5, color: '#7dd3fc' }}>{liveActiveTheme.world_profile.world_chrome}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: '#cbd5e1', lineHeight: 1.4 }}>{liveActiveTheme.world_profile.visual_identity}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                      <strong style={{ color: 'var(--text)' }}>Pop-Up Design:</strong> {liveActiveTheme.world_profile.popup_design_style}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                      <strong style={{ color: '#4ade80' }}>Best For:</strong> {liveActiveTheme.world_profile.best_for_topics.join(' · ')}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 84, overflowY: 'auto' }}>
                      {liveActiveTheme.world_profile.signature_slides_and_designs.map((sl, i) => (
                        <span
                          key={`${sl.effect_id}-${i}`}
                          title={sl.visual_description}
                          style={{
                            fontSize: 10,
                            padding: '2px 6px',
                            borderRadius: 6,
                            background: 'rgba(56,189,248,0.12)',
                            border: '1px solid rgba(56,189,248,0.28)',
                            color: '#bae6fd',
                            fontFamily: 'JetBrainsMonoLocal, monospace',
                          }}
                        >
                          {sl.effect_id}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Captions, 6. Pacing, 7. Voice */}
                <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
                  <div className="dl-label">Captions, Pacing &amp; Voice</div>
                  <div><span style={{ color: 'var(--muted)' }}>Captions:</span> <strong>{liveActiveTheme.extracted_rules.captions.style}</strong> ({liveActiveTheme.extracted_rules.captions.animation}, {liveActiveTheme.extracted_rules.captions.size_px}px)</div>
                  <div><span style={{ color: 'var(--muted)' }}>Pacing:</span> <strong>~{liveActiveTheme.extracted_rules.pacing.avg_beat_sec}s / scene</strong> · ~{liveActiveTheme.extracted_rules.pacing.target_wpm} WPM</div>
                  <div style={{ color: 'var(--muted)', fontSize: 11.5 }}>{liveActiveTheme.extracted_rules.pacing.notes}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Voice &amp; Music:</span> <strong>{liveActiveTheme.extracted_rules.voice.default_voice}</strong> ({liveActiveTheme.extracted_rules.voice.language}) · {liveActiveTheme.extracted_rules.voice.music_preset}</div>
                </div>

                {/* Quick Start Size Selector directly in Theme Modal */}
                <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="dl-label" style={{ marginBottom: 0 }}>
                    <span>Target Size (Mobile / YouTube / Instagram)</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {SIZE_PRESETS.map((sp) => {
                      let curFmt = liveActiveTheme.extracted_rules.layout.format;
                      try {
                        curFmt = JSON.parse(jsonText).format || curFmt;
                      } catch {
                        // keep extracted
                      }
                      const active = curFmt === sp.id;
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          className={`dl-btn dl-btn-sm ${active ? 'dl-btn-primary' : ''}`}
                          style={{ fontSize: 11, padding: '4px 8px' }}
                          onClick={() => {
                            try {
                              const parsed = JSON.parse(jsonText) as ProjectData;
                              parsed.format = sp.id;
                              delete parsed.customWidth;
                              delete parsed.customHeight;
                              if (parsed.style) parsed.style.caption_bottom_px = sp.captionBottomPx;
                              setJsonText(JSON.stringify(parsed, null, 2));
                              setJsonError('');
                            } catch {
                              setJsonError('Fix JSON syntax first to resize blueprint.');
                            }
                          }}
                        >
                          {sp.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                  <button
                    type="button"
                    className="dl-btn dl-btn-primary"
                    style={{ padding: '11px 16px', fontSize: 13 }}
                    onClick={() => {
                      const edited = parseEditedBlueprint();
                      if (!edited) return;
                      setActiveTheme(null);
                      onUseTheme(liveActiveTheme, edited);
                    }}
                  >
                    <Clapperboard size={15} /> Use This Style &amp; Edit Script
                  </button>
                  <button
                    type="button"
                    className="dl-btn"
                    style={{ padding: '10px 16px', fontSize: 12.5, borderColor: 'rgba(255,107,26,0.45)' }}
                    disabled={isRendering}
                    onClick={() => {
                      const edited = parseEditedBlueprint();
                      if (!edited) return;
                      setActiveTheme(null);
                      onGenerateFromTheme(liveActiveTheme, edited);
                    }}
                  >
                    <Sparkles size={14} /> Render Video Now Using This JSON
                  </button>
                  {onUseForTalkingHead && (
                    <button
                      type="button"
                      className="dl-btn"
                      style={{ padding: '9px 16px', fontSize: 12 }}
                      onClick={() => {
                        const edited = parseEditedBlueprint();
                        if (!edited) return;
                        setActiveTheme(null);
                        onUseForTalkingHead(liveActiveTheme, edited);
                      }}
                    >
                      <Film size={14} /> Apply Style to My Physical Video (Pop-Up FX)
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Reference Link Modal */}
      {addModalOpen && (
        <div
          onClick={() => setAddModalOpen(false)}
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
          <form
            className="dl-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddLinkSubmit}
            style={{
              width: '100%',
              maxWidth: 560,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              padding: 20,
              background: '#11161d',
              borderColor: 'rgba(255,107,26,0.38)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 800 }}>
                <Link2 size={16} style={{ color: 'var(--accent-2)' }} /> Add Reference Video / Channel Theme
              </div>
              <button type="button" className="dl-btn dl-btn-sm" onClick={() => setAddModalOpen(false)}>
                <X size={14} />
              </button>
            </div>

            <label className="dl-field">
              <span className="dl-label">Channel or Video URL *</span>
              <input
                className="dl-input"
                required
                placeholder="https://www.youtube.com/watch?v=... or https://www.youtube.com/@channel"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
              <label className="dl-field">
                <span className="dl-label">Theme Name</span>
                <input
                  className="dl-input"
                  placeholder="Auto-detected if blank"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </label>
              <label className="dl-field">
                <span className="dl-label">Version</span>
                <input className="dl-input" value={newVersion} onChange={(e) => setNewVersion(e.target.value)} />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <label className="dl-field">
                <span className="dl-label">Category</span>
                <select className="dl-select" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="dl-field">
                <span className="dl-label">Base Visual Style</span>
                <select className="dl-select" value={newBaseId} onChange={(e) => setNewBaseId(e.target.value)}>
                  {themes.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </label>
              <label className="dl-field">
                <span className="dl-label">Format</span>
                <select className="dl-select" value={newFormat} onChange={(e) => setNewFormat(e.target.value)}>
                  <option value="">Same as Base</option>
                  <option value="16:9">16:9 Widescreen</option>
                  <option value="9:16">9:16 Vertical</option>
                  <option value="4:5">4:5 Feed</option>
                  <option value="1:1">1:1 Square</option>
                </select>
              </label>
            </div>

            <label className="dl-field">
              <span className="dl-label">Style Notes (Optional)</span>
              <input
                className="dl-input"
                placeholder="e.g. Fast white SaaS cards, crisp captions, 4s beats"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
            </label>

            <label className="dl-field">
              <span className="dl-label">Custom Extracted Blueprint JSON (Optional)</span>
              <textarea
                rows={4}
                className="dl-textarea"
                style={{ fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11 }}
                placeholder="Optional: paste extracted dokkholab_llm_v2 JSON here..."
                value={newCustomJson}
                onChange={(e) => setNewCustomJson(e.target.value)}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
              <input
                type="checkbox"
                checked={newRenderSample}
                onChange={(e) => setNewRenderSample(e.target.checked)}
                style={{ accentColor: 'var(--accent)' }}
              />
              Auto-render playable 5s video sample for this theme
            </label>

            {linkError && <div style={{ fontSize: 12, color: '#fca5a5' }}>{linkError}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
              <button type="button" className="dl-btn" onClick={() => setAddModalOpen(false)}>Cancel</button>
              <button type="submit" className="dl-btn dl-btn-primary" disabled={savingLink}>
                <Plus size={14} /> {savingLink ? 'Creating Theme...' : 'Create Theme Entry'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
