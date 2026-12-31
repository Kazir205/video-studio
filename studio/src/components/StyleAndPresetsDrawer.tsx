import React, { useState } from 'react';
import { Palette, Plus, RotateCcw } from 'lucide-react';
import {
  CAPTION_ANIMATION_OPTIONS,
  CAPTION_STYLE_OPTIONS,
  type CaptionAnimationId,
  type CaptionStyleId,
  type StylePreset,
} from '../types/studio';

interface StyleAndPresetsDrawerProps {
  style: StylePreset;
  presets: StylePreset[];
  onChange: (next: StylePreset) => void;
  onSavePreset: (preset: StylePreset) => void;
  onResetDefault: () => void;
}

export const StyleAndPresetsDrawer: React.FC<StyleAndPresetsDrawerProps> = ({
  style,
  presets,
  onChange,
  onSavePreset,
  onResetDefault,
}) => {
  const [presetName, setPresetName] = useState('');

  const patch = (partial: Partial<StylePreset>) => onChange({ ...style, ...partial });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Saved Design Presets */}
      <div className="dl-field">
        <div className="dl-label">
          <span><Palette size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Design Presets</span>
          <button type="button" onClick={onResetDefault} className="dl-btn dl-btn-sm" style={{ padding: '2px 7px', fontSize: 10 }}>
            <RotateCcw size={10} /> Reference
          </button>
        </div>
        <select
          className="dl-select"
          value={style.id}
          onChange={(e) => {
            const found = presets.find((p) => p.id === e.target.value);
            if (found) onChange({ ...found });
          }}
        >
          {presets.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
          <input
            type="text"
            className="dl-input"
            placeholder="Custom preset name..."
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
          />
          <button
            type="button"
            className="dl-btn dl-btn-sm"
            onClick={() => {
              if (!presetName.trim()) return;
              onSavePreset({
                ...style,
                id: presetName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                label: presetName.trim(),
              });
              setPresetName('');
            }}
          >
            <Plus size={12} /> Save
          </button>
        </div>
      </div>

      {/* Color Tokens */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <label className="dl-field">
          <span className="dl-label">Accent 1</span>
          <input type="color" value={style.accent_color} onChange={(e) => patch({ accent_color: e.target.value })} style={{ width: '100%', height: 34, borderRadius: 8, background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer' }} />
        </label>
        <label className="dl-field">
          <span className="dl-label">Accent 2</span>
          <input type="color" value={style.accent_secondary} onChange={(e) => patch({ accent_secondary: e.target.value })} style={{ width: '100%', height: 34, borderRadius: 8, background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer' }} />
        </label>
        <label className="dl-field">
          <span className="dl-label">Canvas BG</span>
          <input type="color" value={style.bg_color} onChange={(e) => patch({ bg_color: e.target.value })} style={{ width: '100%', height: 34, borderRadius: 8, background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer' }} />
        </label>
        <label className="dl-field">
          <span className="dl-label">Dark Card</span>
          <input type="color" value={style.card_bg} onChange={(e) => patch({ card_bg: e.target.value })} style={{ width: '100%', height: 34, borderRadius: 8, background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer' }} />
        </label>
      </div>

      {/* Typography & Captions */}
      <div className="dl-field">
        <span className="dl-label">Display Font (EN Headlines)</span>
        <select className="dl-select" value={style.display_font} onChange={(e) => patch({ display_font: e.target.value })}>
          <option value="PlusJakartaSansLocal">Plus Jakarta Sans (Reference Bold)</option>
          <option value="InterLocal">Inter Geometric Sans</option>
          <option value="JetBrainsMonoLocal">JetBrains Mono (Code Focus)</option>
        </select>
      </div>

      <div className="dl-field">
        <span className="dl-label">Bangla Shaping Font</span>
        <select className="dl-select" value={style.bangla_font} onChange={(e) => patch({ bangla_font: e.target.value })}>
          <option value="HindSiliguriLocal">Hind Siliguri (Modern Sharp)</option>
          <option value="NotoSansBengaliLocal">Noto Sans Bengali</option>
        </select>
      </div>

      <div className="dl-field">
        <span className="dl-label">Subtitle Style</span>
        <select className="dl-select" value={style.caption_style} onChange={(e) => patch({ caption_style: e.target.value as CaptionStyleId })}>
          {CAPTION_STYLE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="dl-field">
        <span className="dl-label">Subtitle Animation Preset</span>
        <select
          className="dl-select"
          value={style.caption_animation || 'word_pop'}
          onChange={(e) => patch({ caption_animation: e.target.value as CaptionAnimationId })}
        >
          {CAPTION_ANIMATION_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="dl-field">
        <span className="dl-label"><span>Caption Size</span><span>{style.caption_size}px</span></span>
        <input type="range" min={38} max={68} step={2} value={style.caption_size} onChange={(e) => patch({ caption_size: Number(e.target.value) })} style={{ accentColor: 'var(--accent)' }} />
      </div>

      <div className="dl-field">
        <span className="dl-label"><span>Caption Safe Bottom Offset</span><span>{style.caption_bottom_px}px</span></span>
        <input type="range" min={165} max={340} step={5} value={style.caption_bottom_px} onChange={(e) => patch({ caption_bottom_px: Number(e.target.value) })} style={{ accentColor: 'var(--accent)' }} />
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
        <input type="checkbox" checked={style.show_dot_grid} onChange={(e) => patch({ show_dot_grid: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
        Show Background Dot Grid &amp; Glow Field
      </label>
    </div>
  );
};
