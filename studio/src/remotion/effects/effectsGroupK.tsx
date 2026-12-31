import React from 'react';
import {
  type EffectComponentProps,
  accentGradient,
  cardSurface,
  getBodyFont,
  getDisplayFont,
  getMonoFont,
  popSpring,
  resolveHeading,
  SceneIcon,
  smoothStep,
  toList,
} from './shared';

/** 70. CHAPTER BANNER — Cinema chapter divider with giant translucent index & dramatic horizontal rule */
export const ChapterBannerEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = 'ACT 02',
  unit = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'CORE REVEAL';
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const lineW = smoothStep(localFrame, 2, 20, 0, 100);
  const idxTxt = number || microLabel || 'CHAPTER';

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 940, maxWidth: '100%', padding: compact ? '28px 24px' : '46px 52px', position: 'relative', overflow: 'hidden', opacity: enter }) }}>
      <div style={{ position: 'absolute', right: 26, top: -18, fontFamily: getDisplayFont(style), fontSize: compact ? 96 : 165, fontWeight: 900, color: style.accent_color, opacity: 0.11, pointerEvents: 'none', lineHeight: 1 }}>
        {idxTxt.slice(0, 6)}
      </div>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 900, letterSpacing: '0.16em', color: style.accent_color }}>{idxTxt}</div>
        <div style={{ width: `${lineW}%`, height: 4, borderRadius: 4, background: accentGradient(style) }} />
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 30 : 52, fontWeight: 900, color: style.text_color, lineHeight: 1.12 }}>{heading}</div>
        {(unit || items[0]) && <div style={{ fontFamily: getBodyFont(style, unit || items[0]), fontSize: compact ? 16 : 22, color: style.muted_color, fontWeight: 600 }}>{unit || items[0]}</div>}
      </div>
    </div>
  );
};

/** 71. STICKY NOTE WALL — Staggered tilted ideation cards pinned neatly across a board */
export const StickyNoteWallEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'KEY TAKEAWAYS';
  const notes = (toList(items).length ? toList(items) : ['Start with strong hook', 'Rotate unique slide visuals', 'Keep single clear voice']).slice(0, 3);
  const tints = [`${style.accent_color}24`, `${style.accent_secondary}24`, 'rgba(250,204,21,0.22)'];
  const tilts = [-2.5, 1.8, -1.2];
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ width: compact ? 640 : 940, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', opacity: enter }}>
      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 36, fontWeight: 900, color: style.text_color }}>{heading}</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${notes.length}, 1fr)`, gap: 16, width: '100%' }}>
        {notes.map((n, i) => {
          const p = popSpring(localFrame, fps, i * 5, 11, 220);
          return (
            <div key={i} style={{ ...cardSurface(style, { padding: compact ? 16 : 24, background: tints[i % tints.length], borderRadius: 16, transform: `rotate(${tilts[i % tilts.length]}deg) scale(${0.86 + 0.14 * p})`, opacity: p, minHeight: compact ? 120 : 170, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }) }}>
              <span style={{ fontFamily: getMonoFont(style), fontSize: 11, fontWeight: 900, color: style.accent_color }}>NOTE 0{i + 1}</span>
              <span style={{ fontFamily: getBodyFont(style, n), fontSize: compact ? 15 : 20, fontWeight: 800, color: style.text_color, lineHeight: 1.3 }}>{n}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 72. ACCORDION STEPS — Interactive 4-row vertical breakdown where highlighted row opens smoothly */
export const AccordionStepsEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  durationFrames,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'PROCESS BREAKDOWN';
  const rows = (toList(items).length ? toList(items) : ['Intake Brief', 'World Style Match', 'Slide Composition', 'Verified Export']).slice(0, 4);
  const activeIdx = Math.min(rows.length - 1, Math.floor((localFrame / Math.max(1, durationFrames)) * rows.length));
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 18 : 28, opacity: enter, display: 'flex', flexDirection: 'column', gap: 10 }) }}>
      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color, marginBottom: 4 }}>{heading}</div>
      {rows.map((r, i) => {
        const isOpen = i === activeIdx;
        return (
          <div key={i} style={{ padding: isOpen ? (compact ? '12px 16px' : '16px 22px') : (compact ? '8px 16px' : '10px 22px'), borderRadius: 14, background: isOpen ? `${style.accent_color}1A` : `${style.accent_color}06`, border: `1.5px solid ${isOpen ? style.accent_color : style.card_border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 28, height: 28, borderRadius: 99, display: 'grid', placeItems: 'center', background: isOpen ? style.accent_color : style.card_border, color: isOpen ? '#fff' : style.muted_color, fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800 }}>
                {i + 1}
              </span>
              <span style={{ fontFamily: getBodyFont(style, r), fontSize: isOpen ? (compact ? 17 : 22) : (compact ? 14 : 18), fontWeight: isOpen ? 900 : 600, color: style.text_color }}>{r}</span>
            </div>
            <span style={{ fontFamily: getMonoFont(style), fontSize: 11.5, color: isOpen ? style.accent_color : style.muted_color }}>{isOpen ? 'ACTIVE' : 'QUEUED'}</span>
          </div>
        );
      })}
    </div>
  );
};

/** 73. WHITEBOARD SKETCH — Sketch frame with sweeping animated highlighter stroke & bullet insights */
export const WhiteboardSketchEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'CORE MECHANISM';
  const bullets = (toList(items).length ? toList(items) : ['Visualize the core rule', 'Contrast old myth vs real proof']).slice(0, 3);
  const strokeW = smoothStep(localFrame, 3, 24, 0, 100);
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 22 : 34, opacity: enter, borderStyle: 'dashed', display: 'flex', flexDirection: 'column', gap: 16 }) }}>
      <div style={{ position: 'relative', display: 'inline-block', alignSelf: 'flex-start' }}>
        <div style={{ position: 'relative', zIndex: 2, fontFamily: getDisplayFont(style, heading), fontSize: compact ? 26 : 42, fontWeight: 900, color: style.text_color }}>{heading}</div>
        <div style={{ position: 'absolute', left: -4, right: -4, bottom: 3, height: 14, width: `${strokeW}%`, background: `${style.accent_color}55`, borderRadius: 6, zIndex: 1 }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {bullets.map((b, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: smoothStep(localFrame, 6 + i * 5, 14 + i * 5) }}>
            <span style={{ color: style.accent_color, fontWeight: 900, fontSize: 20 }}>→</span>
            <span style={{ fontFamily: getBodyFont(style, b), fontSize: compact ? 16 : 22, fontWeight: 700, color: style.text_color }}>{b}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** 74. PODCAST EPISODE CARD — Sleek audio player frame with animated playhead & EQ bars */
export const PodcastEpisodeCardEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '04:12',
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  durationFrames,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel) || 'AUDIO DEEP DIVE';
  const progPct = Math.min(100, (localFrame / Math.max(1, durationFrames)) * 100);
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 620 : 840, maxWidth: '100%', padding: compact ? 20 : 32, opacity: enter, display: 'flex', flexDirection: 'column', gap: 18 }) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: compact ? 54 : 74, height: compact ? 54 : 74, borderRadius: 20, background: accentGradient(style), display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <SceneIcon name={icon || 'mic'} size={compact ? 26 : 36} color="#FFFFFF" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 11.5, fontWeight: 800, color: style.accent_color, marginBottom: 4 }}>{microLabel || 'VOICE EPISODE'}</div>
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 20 : 32, fontWeight: 900, color: style.text_color }}>{heading}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 34 }}>
        {Array.from({ length: 28 }).map((_, i) => {
          const h = 8 + Math.abs(Math.sin(localFrame * 0.22 + i * 0.55)) * 26;
          return <div key={i} style={{ flex: 1, height: h, borderRadius: 99, background: (i / 28) * 100 <= progPct ? style.accent_color : `${style.muted_color}45` }} />;
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: getMonoFont(style), fontSize: 12, color: style.muted_color }}>
        <span>LIVE PLAYBACK</span>
        <span style={{ color: style.accent_color, fontWeight: 800 }}>{number}</span>
      </div>
    </div>
  );
};

/** 75. TICKER TAPE — Fintech metric strip pairing a giant delta badge with market pills */
export const TickerTapeEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '+38.4%',
  items = [],
  chartLabels = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'MARKET SIGNAL';
  const tags = (chartLabels?.length ? chartLabels : toList(items)).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 900, maxWidth: '100%', padding: compact ? 20 : 30, opacity: enter, display: 'flex', flexDirection: 'column', gap: 16 }) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
        <div style={{ padding: '6px 14px', borderRadius: 10, background: 'rgba(34,197,94,0.18)', color: '#22C55E', fontFamily: getMonoFont(style), fontSize: compact ? 18 : 24, fontWeight: 900 }}>▲ {number}</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, tags.length || 3)}, 1fr)`, gap: 10 }}>
        {(tags.length ? tags : ['GROWTH', 'EFFICIENCY', 'SAVINGS']).map((t, i) => (
          <div key={i} style={{ padding: '12px 14px', borderRadius: 12, background: `${style.accent_color}12`, border: `1px solid ${style.card_border}`, textAlign: 'center' }}>
            <div style={{ fontFamily: getMonoFont(style), fontSize: 11, color: style.muted_color }}>INDEX 0{i + 1}</div>
            <div style={{ fontFamily: getBodyFont(style, t), fontSize: compact ? 14 : 18, fontWeight: 800, color: style.text_color, marginTop: 4 }}>{t}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** 76. MAGNIFYING LENS — Moving circular focus lens spotlighting a hidden takeaway */
export const MagnifyingLensEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = 'ROOT CAUSE',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'DEEP INSPECTION';
  const focusTxt = toList(items)[0] || 'Look closely at what actually drives results.';
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const sweepX = smoothStep(localFrame, 2, 28, -40, 12);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 22 : 34, opacity: enter, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 22 }) }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: style.accent_color }}>{number}</span>
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 36, fontWeight: 900, color: style.text_color }}>{heading}</div>
        <div style={{ fontFamily: getBodyFont(style, focusTxt), fontSize: compact ? 15 : 20, color: style.muted_color, fontWeight: 600 }}>{focusTxt}</div>
      </div>
      <div style={{ width: compact ? 105 : 146, height: compact ? 105 : 146, borderRadius: 999, border: `4px solid ${style.accent_color}`, background: `${style.accent_color}1C`, display: 'grid', placeItems: 'center', flexShrink: 0, transform: `translateX(${sweepX}px)` }}>
        <SceneIcon name="search" size={compact ? 42 : 58} color={style.accent_color} />
      </div>
    </div>
  );
};

/** 77. DUAL PHONE CHAT — Split 2-column chat messages arriving left vs right */
export const DualPhoneChatEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'LIVE CONVERSATION';
  const msgs = (toList(items).length ? toList(items) : ['Why did watch time drop?', 'Same two slides kept looping!', 'Switch to 85 unique slides -> fixed!']).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 620 : 860, maxWidth: '100%', padding: compact ? 18 : 28, opacity: enter, display: 'flex', flexDirection: 'column', gap: 12 }) }}>
      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 20 : 30, fontWeight: 900, color: style.text_color }}>{heading}</div>
      {msgs.map((m, i) => {
        const right = i % 2 === 1;
        const p = popSpring(localFrame, fps, 3 + i * 6, 12, 220);
        return (
          <div key={i} style={{ alignSelf: right ? 'flex-end' : 'flex-start', maxWidth: '78%', padding: compact ? '10px 14px' : '12px 18px', borderRadius: 16, background: right ? accentGradient(style) : `${style.accent_color}14`, color: right ? '#fff' : style.text_color, fontFamily: getBodyFont(style, m), fontSize: compact ? 14.5 : 18, fontWeight: 700, opacity: p, transform: `scale(${0.86 + 0.14 * p})` }}>
            {m}
          </div>
        );
      })}
    </div>
  );
};
