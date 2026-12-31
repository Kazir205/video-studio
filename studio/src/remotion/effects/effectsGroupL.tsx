import React from 'react';
import {
  type EffectComponentProps,
  accentGradient,
  cardSurface,
  getBodyFont,
  getDisplayFont,
  getMonoFont,
  glowShadow,
  popSpring,
  resolveHeading,
  SceneIcon,
  smoothStep,
  toList,
} from './shared';

/** 78. BIG STAT TREND — Oversized hero metric + animated upward/downward trend indicator & baseline bar */
export const BigStatTrendEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '10X',
  unit = 'HIGHER CLARITY',
  chartData = [20, 95],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel) || 'KEY BREAKTHROUGH';
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const fillW = smoothStep(localFrame, 6, 30, 0, Math.min(100, Number(chartData[chartData.length - 1] || 92)));

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 620 : 860, maxWidth: '100%', padding: compact ? 22 : 36, opacity: enter, display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'center' }) }}>
      <div style={{ fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: style.accent_color, letterSpacing: '0.14em' }}>{unit || microLabel}</div>
      <div style={{ fontFamily: getDisplayFont(style, number), fontSize: compact ? 62 : 96, fontWeight: 900, color: style.accent_color, lineHeight: 0.96, textShadow: glowShadow(style, 0.4) }}>{number}</div>
      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 800, color: style.text_color }}>{heading}</div>
      <div style={{ width: '100%', height: 12, borderRadius: 99, background: `${style.muted_color}28`, overflow: 'hidden' }}>
        <div style={{ width: `${fillW}%`, height: '100%', borderRadius: 99, background: accentGradient(style) }} />
      </div>
    </div>
  );
};

/** 79. HEATMAP CALENDAR — Consistency matrix lighting up cells sequentially */
export const HeatmapCalendarEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '90 DAYS',
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel) || 'COMPOUNDING CONSISTENCY';
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const cols = 12;
  const rows = 4;
  const litLimit = Math.floor(smoothStep(localFrame, 2, 32, 0, cols * rows));

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 20 : 30, opacity: enter, display: 'flex', flexDirection: 'column', gap: 14 }) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SceneIcon name="calendar" size={22} color={style.accent_color} />
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 32, fontWeight: 900, color: style.text_color }}>{heading}</div>
        </div>
        <span style={{ fontFamily: getMonoFont(style), fontSize: 15, fontWeight: 900, color: style.accent_color }}>{number}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 7 }}>
        {Array.from({ length: cols * rows }).map((_, i) => {
          const active = i <= litLimit;
          const intensity = active ? (i % 3 === 0 ? 1 : 0.55) : 0.14;
          return <div key={i} style={{ height: compact ? 24 : 34, borderRadius: 6, background: style.accent_color, opacity: intensity }} />;
        })}
      </div>
    </div>
  );
};

/** 80. DONUT BREAKDOWN — Animated SVG segmented ring paired with structured share legend */
export const DonutBreakdownEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '100%',
  chartData = [48, 32, 20],
  chartLabels = [],
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'SHARE BREAKDOWN';
  const vals = (chartData.length ? chartData : [48, 32, 20]).slice(0, 3);
  const sum = vals.reduce((a, b) => a + Math.max(1, b), 0) || 1;
  const lbls = (chartLabels?.length ? chartLabels : toList(items)).slice(0, 3);
  const safeLbls = lbls.length ? lbls : ['Core Driver', 'Supporting Signal', 'Edge Margin'];
  const segColors = [style.accent_color, style.accent_secondary, '#22C55E'];
  const sweep = smoothStep(localFrame, 2, 28, 0, 1);
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const circ = 2 * Math.PI * 52;
  let acc = 0;

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 20 : 30, opacity: enter, display: 'flex', alignItems: 'center', gap: 26 }) }}>
      <svg viewBox="0 0 140 140" style={{ width: compact ? 130 : 185, height: compact ? 130 : 185, flexShrink: 0 }}>
        <circle cx="70" cy="70" r="52" fill="none" stroke={`${style.muted_color}28`} strokeWidth={18} />
        {vals.map((v, i) => {
          const frac = (Math.max(1, v) / sum) * sweep;
          const dash = `${(frac * circ).toFixed(1)} ${circ.toFixed(1)}`;
          const offset = -acc * circ;
          acc += frac;
          return (
            <circle key={i} cx="70" cy="70" r="52" fill="none" stroke={segColors[i % segColors.length]} strokeWidth={18} strokeDasharray={dash} strokeDashoffset={offset} transform="rotate(-90 70 70)" />
          );
        })}
        <text x="70" y="75" textAnchor="middle" fill={style.text_color} fontSize="18" fontWeight="900" fontFamily={getMonoFont(style)}>{number}</text>
      </svg>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 32, fontWeight: 900, color: style.text_color }}>{heading}</div>
        {safeLbls.map((lbl, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 12px', borderRadius: 10, background: `${segColors[i % segColors.length]}14` }}>
            <span style={{ fontFamily: getBodyFont(style, lbl), fontSize: compact ? 14 : 18, fontWeight: 700, color: style.text_color }}>{lbl}</span>
            <span style={{ fontFamily: getMonoFont(style), fontSize: 14, fontWeight: 900, color: segColors[i % segColors.length] }}>{Math.round((vals[i] / sum) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** 81. NEWSPAPER COLUMN — Classic two-column publication extract with highlighted pull-quote */
export const NewspaperColumnEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  sourceNote = 'THE DAILY BRIEF · ISSUE #42',
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'PUBLISHED REPORT';
  const col1 = toList(items)[0] || 'Analysts confirmed structured explainers hold attention twice as long.';
  const col2 = toList(items)[1] || 'Unique scene transitions reset viewer curiosity every four seconds.';
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 900, maxWidth: '100%', padding: compact ? 20 : 32, opacity: enter, display: 'flex', flexDirection: 'column', gap: 14 }) }}>
      <div style={{ borderBottom: `3px double ${style.text_color}45`, paddingBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: getMonoFont(style), fontSize: 11.5, fontWeight: 900, color: style.accent_color }}>{sourceNote}</span>
        <SceneIcon name="newspaper" size={18} color={style.accent_color} />
      </div>
      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 38, fontWeight: 900, color: style.text_color, lineHeight: 1.15 }}>{heading}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div style={{ fontFamily: getBodyFont(style, col1), fontSize: compact ? 14 : 17, color: style.muted_color, lineHeight: 1.5, borderLeft: `3px solid ${style.accent_color}`, paddingLeft: 12 }}>{col1}</div>
        <div style={{ fontFamily: getBodyFont(style, col2), fontSize: compact ? 14 : 17, color: style.text_color, fontWeight: 700, lineHeight: 1.5, padding: 10, borderRadius: 10, background: `${style.accent_color}12` }}>{col2}</div>
      </div>
    </div>
  );
};

/** 82. ORBITAL SOLAR SYSTEM — Core hub ringed by rotating capability satellites */
export const OrbitalSolarSystemEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = 'CORE',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'ECOSYSTEM HUB';
  const nodes = (toList(items).length ? toList(items) : ['Scripts', 'Diagrams', 'Audio', 'Export']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const spin = localFrame * 0.015;

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 18 : 28, opacity: enter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }) }}>
      <div style={{ position: 'relative', width: compact ? 180 : 250, height: compact ? 180 : 250, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 12, borderRadius: 999, border: `1.5px dashed ${style.accent_color}66` }} />
        <div style={{ width: compact ? 76 : 104, height: compact ? 76 : 104, borderRadius: 999, background: accentGradient(style), color: '#fff', display: 'grid', placeItems: 'center', fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 900, boxShadow: glowShadow(style, 0.7) }}>
          {number}
        </div>
        {nodes.map((n, i) => {
          const ang = spin + (i * Math.PI * 2) / nodes.length;
          const r = compact ? 72 : 102;
          return (
            <div key={i} style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(calc(-50% + ${(Math.cos(ang) * r).toFixed(1)}px), calc(-50% + ${(Math.sin(ang) * r).toFixed(1)}px))`, padding: '4px 10px', borderRadius: 99, background: style.card_bg, border: `1.5px solid ${style.accent_secondary}`, color: style.text_color, fontFamily: getMonoFont(style), fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap' }}>
              {n.slice(0, 12)}
            </div>
          );
        })}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
        {nodes.map((n, i) => (
          <div key={i} style={{ fontFamily: getBodyFont(style, n), fontSize: compact ? 14 : 18, color: style.muted_color, fontWeight: 700 }}>• {n}</div>
        ))}
      </div>
    </div>
  );
};

/** 83. SOCIAL POST CARD — Clean verified social proof card */
export const SocialPostCardEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const body = toList(items)[0] || resolveHeading(title, microLabel);
  const enter = popSpring(localFrame, fps, 0, 14, 180);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 620 : 820, maxWidth: '100%', padding: compact ? 20 : 32, opacity: enter, display: 'flex', flexDirection: 'column', gap: 14 }) }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 40, height: 40, borderRadius: 99, background: accentGradient(style), display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 900 }}>D</div>
          <div>
            <div style={{ fontFamily: getDisplayFont(style), fontSize: 16, fontWeight: 800, color: style.text_color }}>{title || 'DokkhoLab Brief'} ✓</div>
            <div style={{ fontFamily: getMonoFont(style), fontSize: 11.5, color: style.muted_color }}>@dokkholab_studio</div>
          </div>
        </div>
        <SceneIcon name="message-square" size={18} color={style.accent_color} />
      </div>
      <div style={{ fontFamily: getBodyFont(style, body), fontSize: compact ? 17 : 24, fontWeight: 700, color: style.text_color, lineHeight: 1.4 }}>{body}</div>
      <div style={{ display: 'flex', gap: 20, fontFamily: getMonoFont(style), fontSize: 12, color: style.accent_color, fontWeight: 800 }}>
        <span>♥ VERIFIED INSIGHT</span>
        <span>↻ HIGH RETENTION</span>
      </div>
    </div>
  );
};

/** 84. BROWSER SPLIT COMPARE — Side-by-side miniature windows (V1 Old vs V2 New) */
export const BrowserSplitCompareEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'INTERFACE UPGRADE';
  const leftTxt = toList(items)[0] || 'V1 · Generic repeated card box';
  const rightTxt = toList(items)[1] || 'V2 · Tailored chrome & multi-slide view';
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ width: compact ? 640 : 920, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 14, opacity: enter }}>
      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 32, fontWeight: 900, color: style.text_color, textAlign: 'center' }}>{heading}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {[
          { tag: 'OLD UI', txt: leftTxt, win: false },
          { tag: 'NEW WORLD', txt: rightTxt, win: true },
        ].map((w, i) => (
          <div key={i} style={{ ...cardSurface(style, { overflow: 'hidden', border: `2px solid ${w.win ? style.accent_color : style.card_border}` }) }}>
            <div style={{ padding: '7px 12px', borderBottom: `1px solid ${style.card_border}`, display: 'flex', gap: 6, alignItems: 'center', background: w.win ? `${style.accent_color}18` : 'transparent' }}>
              <span style={{ width: 8, height: 8, borderRadius: 9, background: '#EF4444' }} />
              <span style={{ width: 8, height: 8, borderRadius: 9, background: '#FACC15' }} />
              <span style={{ width: 8, height: 8, borderRadius: 9, background: '#22C55E' }} />
              <span style={{ fontFamily: getMonoFont(style), fontSize: 10.5, color: w.win ? style.accent_color : style.muted_color, marginLeft: 'auto', fontWeight: 800 }}>{w.tag}</span>
            </div>
            <div style={{ padding: compact ? 16 : 24, fontFamily: getBodyFont(style, w.txt), fontSize: compact ? 15 : 19, fontWeight: 700, color: style.text_color }}>{w.txt}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** 85. COUNTDOWN FLIP CLOCK — Mechanical split-flap flip tile with urgency subtitle */
export const CountdownFlipClockEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '01',
  unit = 'FINAL MILESTONE',
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel) || 'CRITICAL SHIFT';
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const flipTick = Math.floor(smoothStep(localFrame, 0, 22, 3, 1));
  const shown = number || `0${flipTick}`;

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 600 : 820, maxWidth: '100%', padding: compact ? 22 : 34, opacity: enter, display: 'flex', alignItems: 'center', gap: 24 }) }}>
      <div style={{ width: compact ? 110 : 155, height: compact ? 115 : 160, borderRadius: 18, background: '#0F172A', border: `2px solid ${style.accent_color}`, position: 'relative', display: 'grid', placeItems: 'center', flexShrink: 0, boxShadow: glowShadow(style, 0.55) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 2, background: 'rgba(255,255,255,0.2)' }} />
        <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 42 : 62, fontWeight: 900, color: '#FFFFFF' }}>{shown.slice(0, 5)}</span>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 900, color: style.accent_color, letterSpacing: '0.14em' }}>{unit || microLabel}</div>
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 38, fontWeight: 900, color: style.text_color, lineHeight: 1.12 }}>{heading}</div>
      </div>
    </div>
  );
};
