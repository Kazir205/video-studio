import React, { useState } from 'react';
import { Player } from '@remotion/player';
import {
  BookmarkPlus,
  Check,
  Clapperboard,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  FileJson2,
  Link2,
  Loader2,
  Sparkles,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { DokkhoLabVideo } from '../remotion/DokkhoLabVideo';
import {
  resolveProjectDimensions,
  type InstantLinkAnalyzeResult,
  type ProjectData,
  type ThemeEntry,
} from '../types/studio';

interface InstantLinkModalProps {
  open: boolean;
  categories: string[];
  isRendering: boolean;
  onClose: () => void;
  onLoadProject: (project: ProjectData, renderNow?: boolean) => void;
  onOpenPasteAiJson: () => void;
  onSaveToLibrary: (payload: {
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
  onNotice?: (msg: string, kind?: 'success' | 'error') => void;
}

export const InstantLinkModal: React.FC<InstantLinkModalProps> = ({
  open,
  categories,
  isRendering,
  onClose,
  onLoadProject,
  onOpenPasteAiJson,
  onSaveToLibrary,
  onNotice,
}) => {
  const [url, setUrl] = useState('');
  const [topicOverride, setTopicOverride] = useState('');
  const [styleHint, setStyleHint] = useState('');
  const [formatOverride, setFormatOverride] = useState('');
  const [langOverride, setLangOverride] = useState('');
  const [durationMin, setDurationMin] = useState<number>(1.0);
  const [sampleColors, setSampleColors] = useState(true);

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<InstantLinkAnalyzeResult | null>(null);
  const [editedJson, setEditedJson] = useState('');
  const [copiedWhich, setCopiedWhich] = useState<'json' | 'ai_prompt' | ''>('');

  const [saveName, setSaveName] = useState('');
  const [saveCategory, setSaveCategory] = useState(categories[0] || 'AI & Motion');
  const [renderSample, setRenderSample] = useState(false);
  const [savingLib, setSavingLib] = useState(false);
  const [savedTheme, setSavedTheme] = useState<ThemeEntry | null>(null);

  if (!open) return null;

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!url.trim()) {
      setError('Paste a video link first (YouTube, Shorts, Facebook Reel, Instagram, or web URL).');
      return;
    }
    setError('');
    setAnalyzing(true);
    setSavedTheme(null);
    try {
      const res = await fetch('/api/instant-link-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_url: url.trim(),
          topic_override: topicOverride.trim(),
          style_hint: styleHint.trim(),
          format_override: formatOverride,
          language_override: langOverride,
          duration_minutes: durationMin,
          sample_thumbnail_colors: sampleColors,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze link');
      }
      const typed = data as InstantLinkAnalyzeResult;
      setResult(typed);
      setEditedJson(JSON.stringify(typed.blueprint_json, null, 2));
      setSaveName(typed.suggested_theme.name);
      setSaveCategory(typed.suggested_theme.category || categories[0] || 'AI & Motion');
      onNotice?.(
        `Extracted ${typed.analysis.unique_slides} unique slide designs (${typed.analysis.matched_world_name})!`,
        'success'
      );
    } catch (err) {
      setError(String(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const parseActiveBlueprint = (): ProjectData | null => {
    try {
      return JSON.parse(editedJson) as ProjectData;
    } catch (err) {
      setError(`JSON syntax error: ${String(err)}`);
      return null;
    }
  };

  const copyPayload = async (which: 'json' | 'ai_prompt') => {
    if (!result) return;
    let text = '';
    if (which === 'json') {
      text = editedJson;
    } else {
      const parsed = parseActiveBlueprint() || result.blueprint_json;
      text = [
        result.ai_modify_prompt.split('\n\n{')[0],
        JSON.stringify(parsed, null, 2),
      ].join('\n\n');
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhich(which);
      setTimeout(() => setCopiedWhich(''), 2200);
      onNotice?.(
        which === 'json'
          ? 'Copied full extracted Video Design JSON to clipboard!'
          : 'Copied AI Remix Prompt + Design JSON! Paste in Claude/ChatGPT/Gemini with your topic.',
        'success'
      );
    } catch {
      setError('Clipboard blocked — copy manually from the JSON box below.');
    }
  };

  const handleSaveLibrary = async () => {
    if (!result) return;
    const parsed = parseActiveBlueprint();
    if (!parsed) return;
    setSavingLib(true);
    setError('');
    try {
      const created = await onSaveToLibrary({
        source_url: result.analysis.source_url,
        name: saveName.trim() || result.suggested_theme.name,
        version: 'v1.0',
        category: saveCategory,
        base_theme_id: result.suggested_theme.base_theme_id,
        description: result.suggested_theme.description,
        format: parsed.format || result.analysis.detected_format,
        custom_json: JSON.stringify(parsed),
        render_sample: renderSample,
      });
      if (created) {
        setSavedTheme(created);
        onNotice?.(`Saved "${created.name}" to your Theme Library!`, 'success');
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setSavingLib(false);
    }
  };

  const previewProj = (() => {
    if (!result) return null;
    try {
      return JSON.parse(editedJson) as ProjectData;
    } catch {
      return result.blueprint_json;
    }
  })();
  const previewDims = resolveProjectDimensions(previewProj);
  const previewFrames = Math.max(60, Math.round((previewProj?.duration || 10) * (previewProj?.fps || 30)));

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 125,
        background: 'rgba(6, 9, 13, 0.86)',
        backdropFilter: 'blur(9px)',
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
          maxWidth: 1180,
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          padding: 18,
          background: '#0f141c',
          borderColor: 'rgba(255,107,26,0.45)',
          boxShadow: '0 32px 96px rgba(0,0,0,0.9)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <span className="dl-pill" style={{ background: 'rgba(255,107,26,0.16)', color: 'var(--accent-2)' }}>
              <Zap size={12} /> INSTANT LINK TO VIDEO GENERATOR
            </span>
            <span style={{ fontSize: 12.5, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Paste any video link → extract its full multi-slide design JSON → remix with AI or generate immediately
            </span>
          </div>
          <button type="button" className="dl-btn dl-btn-sm" onClick={onClose}>
            <X size={14} /> Close
          </button>
        </div>

        {/* Link Input Form */}
        <form onSubmit={handleAnalyze} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
            <div style={{ position: 'relative' }}>
              <Link2 size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-2)' }} />
              <input
                className="dl-input"
                style={{ paddingLeft: 34, fontSize: 13.5, fontWeight: 600 }}
                placeholder="Paste any YouTube, Shorts, Facebook Reel, Instagram, or video link you liked..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
            <button type="submit" className="dl-btn dl-btn-primary" disabled={analyzing} style={{ padding: '0 18px', fontWeight: 700 }}>
              {analyzing ? <Loader2 size={15} className="dl-spin" /> : <Wand2 size={15} />}
              {analyzing ? 'Extracting Design...' : 'Generate Design JSON'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1.2fr 0.7fr 0.7fr 0.7fr', gap: 8 }}>
            <input
              className="dl-input"
              placeholder="Optional: your topic/script idea (or leave blank to copy & edit in AI)"
              value={topicOverride}
              onChange={(e) => setTopicOverride(e.target.value)}
            />
            <input
              className="dl-input"
              placeholder="Style hint (optional: e.g. dark cyber, cartoon, paper)"
              value={styleHint}
              onChange={(e) => setStyleHint(e.target.value)}
            />
            <select className="dl-select" value={formatOverride} onChange={(e) => setFormatOverride(e.target.value)}>
              <option value="">Size: Auto</option>
              <option value="16:9">16:9 YouTube</option>
              <option value="9:16">9:16 Reels/Shorts</option>
              <option value="4:5">4:5 IG/FB Feed</option>
              <option value="1:1">1:1 Square</option>
            </select>
            <select className="dl-select" value={langOverride} onChange={(e) => setLangOverride(e.target.value)}>
              <option value="">Lang: Auto</option>
              <option value="english">English</option>
              <option value="bangla">বাংলা (BD)</option>
            </select>
            <select className="dl-select" value={String(durationMin)} onChange={(e) => setDurationMin(Number(e.target.value))}>
              <option value="1">1 Min (15+ Slides)</option>
              <option value="2">2 Min (22+ Slides)</option>
              <option value="3">3 Min (30 Slides)</option>
              <option value="5">5 Min (40+ Slides)</option>
            </select>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11.5, color: 'var(--muted)' }}>
            <input
              type="checkbox"
              checked={sampleColors}
              onChange={(e) => setSampleColors(e.target.checked)}
              style={{ accentColor: 'var(--accent)' }}
            />
            Extract dominant &amp; accent colors automatically from the video&apos;s public thumbnail when available
          </label>
        </form>

        {error && (
          <div className="dl-card" style={{ borderColor: 'var(--danger)', color: '#fca5a5', fontSize: 12, padding: '8px 12px' }}>
            {error}
          </div>
        )}

        {/* Body Results */}
        {result ? (
          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'grid', gridTemplateColumns: '0.92fr 1.08fr', gap: 14 }}>
            {/* Left: Extracted Design Visual Preview & Library Save */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* Live Stage Player */}
              {previewProj && (
                <div
                  style={{
                    borderRadius: 12,
                    overflow: 'hidden',
                    border: '1px solid var(--border)',
                    background: '#05080d',
                    aspectRatio: '16 / 9',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Player
                    component={DokkhoLabVideo}
                    inputProps={{ project: previewProj }}
                    durationInFrames={previewFrames}
                    fps={previewProj.fps || 30}
                    compositionWidth={previewDims.w}
                    compositionHeight={previewDims.h}
                    controls
                    loop
                    style={{
                      width: '100%',
                      height: '100%',
                      maxHeight: 290,
                    }}
                  />
                </div>
              )}

              {/* Detected Design Card */}
              <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span className="dl-label" style={{ marginBottom: 0 }}>Extracted Design Profile</span>
                  <a
                    href={result.analysis.source_url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#93c5fd', textDecoration: 'none' }}
                  >
                    <ExternalLink size={11} /> Source
                  </a>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{result.analysis.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                  Channel: <strong>{result.analysis.channel}</strong> · Format: <strong>{result.analysis.detected_format}</strong> ·{' '}
                  Lang: <strong>{result.analysis.detected_language}</strong>
                </div>
                <div style={{ fontSize: 11.5, color: '#7dd3fc' }}>
                  World: <strong>{result.analysis.matched_world_name}</strong> ({result.analysis.world_chrome}) ·{' '}
                  <strong>{result.analysis.scene_count} slides</strong> ({result.analysis.unique_slides} unique)
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{result.analysis.match_reason}</div>
                <div style={{ fontSize: 10.5, color: '#4ade80' }}>
                  Palette: {result.analysis.colors_source} ({previewProj?.style?.bg_color} / {previewProj?.style?.accent_color})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {result.analysis.signals.map((sig, i) => (
                    <span key={i} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 5, background: 'rgba(255,255,255,0.06)', color: '#cbd5e1' }}>
                      {sig}
                    </span>
                  ))}
                </div>
              </div>

              {/* Add Design to Library Panel */}
              <div className="dl-card" style={{ display: 'flex', flexDirection: 'column', gap: 7, borderColor: 'rgba(56,189,248,0.32)' }}>
                <div className="dl-label" style={{ marginBottom: 0 }}>
                  <span>Optional: Add Extracted Design to Theme Library</span>
                  {savedTheme && <span style={{ color: '#4ade80', fontSize: 10.5 }}>Saved!</span>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 6 }}>
                  <input
                    className="dl-input"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="Design Name in Library..."
                  />
                  <select className="dl-select" value={saveCategory} onChange={(e) => setSaveCategory(e.target.value)}>
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--muted)' }}>
                    <input
                      type="checkbox"
                      checked={renderSample}
                      onChange={(e) => setRenderSample(e.target.checked)}
                      style={{ accentColor: 'var(--accent)' }}
                    />
                    Also render sample MP4 thumbnail
                  </label>
                  <button type="button" className="dl-btn dl-btn-sm" onClick={handleSaveLibrary} disabled={savingLib}>
                    <BookmarkPlus size={13} /> {savingLib ? 'Saving...' : savedTheme ? 'Save Copy Again' : 'Add Design to Library'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Copyable Design JSON + AI Remix + Instant Generate */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button type="button" className="dl-btn dl-btn-primary dl-btn-sm" onClick={() => copyPayload('ai_prompt')}>
                  {copiedWhich === 'ai_prompt' ? <Check size={13} /> : <Sparkles size={13} />}
                  {copiedWhich === 'ai_prompt' ? 'Copied AI Remix + JSON!' : 'Copy for Other AI (Keep Style + New Topic)'}
                </button>
                <button type="button" className="dl-btn dl-btn-sm" onClick={() => copyPayload('json')}>
                  {copiedWhich === 'json' ? <Check size={13} /> : <Copy size={13} />}
                  {copiedWhich === 'json' ? 'Copied JSON!' : 'Copy Pure Design JSON'}
                </button>
                <button
                  type="button"
                  className="dl-btn dl-btn-sm"
                  onClick={() => {
                    onClose();
                    onOpenPasteAiJson();
                  }}
                >
                  <ClipboardPaste size={13} /> Paste Modified AI JSON →
                </button>
                <button
                  type="button"
                  className="dl-btn dl-btn-sm"
                  onClick={() => {
                    const blob = new Blob([editedJson], { type: 'application/json' });
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(blob);
                    a.download = `${result.blueprint_json.id}.json`;
                    a.click();
                  }}
                >
                  <Download size={12} /> .json
                </button>
              </div>

              <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                Full Video Structure JSON ({result.analysis.scene_count} slides, world chrome, palette, voice &amp; timed pop-ups — editable right here):
              </div>

              <textarea
                rows={13}
                className="dl-textarea"
                style={{ flex: 1, minHeight: 240, fontFamily: 'JetBrainsMonoLocal, monospace', fontSize: 11, lineHeight: 1.42 }}
                value={editedJson}
                onChange={(e) => setEditedJson(e.target.value)}
              />

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="dl-btn dl-btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    const parsed = parseActiveBlueprint();
                    if (!parsed) return;
                    onClose();
                    onLoadProject(parsed, false);
                  }}
                >
                  <Clapperboard size={15} /> Open in Studio &amp; Edit
                </button>
                <button
                  type="button"
                  className="dl-btn"
                  style={{ flex: 1, borderColor: 'rgba(255,107,26,0.5)' }}
                  disabled={isRendering}
                  onClick={() => {
                    const parsed = parseActiveBlueprint();
                    if (!parsed) return;
                    onClose();
                    onLoadProject(parsed, true);
                  }}
                >
                  <FileJson2 size={15} /> Generate Video MP4 Now
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="dl-card"
            style={{
              padding: 24,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              background: 'rgba(255,255,255,0.02)',
            }}
          >
            <Zap size={28} style={{ color: 'var(--accent-2)' }} />
            <div style={{ fontSize: 15, fontWeight: 700 }}>Turn Any Video Link Into Your Studio Design in Seconds</div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', maxWidth: 640, lineHeight: 1.55 }}>
              1. Paste any link you like above (YouTube, Shorts, Facebook Reel, or explainer site).
              <br />
              2. Studio extracts title, channel, aspect ratio, thumbnail colors, matching Visual World Chrome &amp; 15–30 non-repeating slide blueprints.
              <br />
              3. Copy the JSON or AI Remix Prompt for ChatGPT/Claude/Gemini with your topic, paste back to generate — or save the design permanently to your Theme Library.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
