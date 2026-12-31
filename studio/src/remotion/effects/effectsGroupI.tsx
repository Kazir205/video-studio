import React from 'react';
import { Easing, interpolate } from 'remotion';
import {
  type EffectComponentProps,
  accentGradient,
  cardSurface,
  getBodyFont,
  getDisplayFont,
  getMonoFont,
  glowShadow,
  hasBangla,
  isLightStyle,
  popSpring,
  resolveHeading,
  SceneIcon,
  smoothStep,
  toList,
} from './shared';

/** 56. MAP GLOBAL NETWORK — Stylized dot-matrix world hubs + animated transfer arcs */
export const MapGlobalNetworkEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  textLines = [],
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'GLOBAL REACH';
  const hubs = (toList(items).length ? toList(items) : ['North America', 'Europe Hub', 'Asia Pacific']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 170);
  const arcProg = smoothStep(localFrame, 4, 34);
  const nodeCoords = [
    { x: 185, y: 120 },
    { x: 430, y: 95 },
    { x: 645, y: 145 },
    { x: 355, y: 205 },
  ];

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 900, maxWidth: '100%', padding: compact ? 18 : 28, opacity: enter, display: 'flex', flexDirection: 'column', gap: 14 }) }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SceneIcon name={icon || 'globe-2'} size={24} color={style.accent_color} />
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
        </div>
        {number && <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 20 : 28, fontWeight: 900, color: style.accent_color }}>{number}</div>}
      </div>

      <div style={{ position: 'relative', width: '100%', height: compact ? 190 : 250, borderRadius: 20, background: `${style.accent_color}0A`, border: `1px solid ${style.card_border}`, overflow: 'hidden' }}>
        <svg viewBox="0 0 820 260" style={{ width: '100%', height: '100%' }}>
          {/* Stylized world dot grid */}
          {Array.from({ length: 18 }).map((_, gx) =>
            Array.from({ length: 6 }).map((__, gy) => (
              <circle key={`${gx}-${gy}`} cx={38 + gx * 44} cy={30 + gy * 40} r={2} fill={style.muted_color} opacity={0.22} />
            ))
          )}
          {/* Animated arcs connecting hubs */}
          <path d="M 185 120 Q 305 35 430 95" fill="none" stroke={style.accent_color} strokeWidth={3.5} strokeDasharray={400} strokeDashoffset={400 * (1 - arcProg)} />
          <path d="M 430 95 Q 540 42 645 145" fill="none" stroke={style.accent_secondary} strokeWidth={3.5} strokeDasharray={400} strokeDashoffset={400 * (1 - arcProg)} />
          <path d="M 185 120 Q 270 190 355 205" fill="none" stroke={style.accent_color} strokeOpacity={0.6} strokeWidth={2.5} strokeDasharray="6 6" />
          {hubs.map((lbl, i) => {
            const pt = nodeCoords[i % nodeCoords.length];
            const rPulse = 10 + Math.sin(localFrame * 0.16 + i) * 3;
            return (
              <g key={i}>
                <circle cx={pt.x} cy={pt.y} r={rPulse} fill={style.accent_color} opacity={0.24} />
                <circle cx={pt.x} cy={pt.y} r={7} fill={i === 0 ? style.accent_color : style.accent_secondary} stroke="#FFFFFF" strokeWidth={2} />
                <text x={pt.x} y={pt.y + 24} textAnchor="middle" fill={style.text_color} fontSize="12.5" fontWeight="800" fontFamily={getBodyFont(style, lbl)}>
                  {lbl.slice(0, 26)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/** 57. DOCUMENT CONTRACT — Official brief sheet with animated vector rubber stamp */
export const DocumentContractEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  items = [],
  textLines = [],
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'VERIFIED BRIEF';
  const clauses = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const stampPop = popSpring(localFrame, fps, 10, 10, 260);
  const stampText = number || unit || 'VERIFIED';

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 620 : 840, maxWidth: '100%', padding: compact ? 22 : 36, position: 'relative', opacity: enter, transform: `scale(${0.92 + 0.08 * enter})` }) }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, paddingBottom: 12, borderBottom: `1.5px solid ${style.card_border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SceneIcon name={icon || 'file-check-2'} size={22} color={style.accent_color} />
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
        </div>
        <span style={{ fontFamily: getMonoFont(style), fontSize: 12, color: style.muted_color }}>SPEC SHEET</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 10 : 14 }}>
        {(clauses.length ? clauses : ['Zero hidden caveats', 'Verified step-by-step protocol', 'Ready for instant rollout']).map((cl, i) => {
          const p = popSpring(localFrame, fps, 2 + i * 3, 13, 210);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: compact ? '9px 12px' : '12px 16px', borderRadius: 12, background: light ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.04)', opacity: p, transform: `translateX(${(1 - p) * 14}px)` }}>
              <span style={{ fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800, color: style.accent_color }}>§0{i + 1}</span>
              <span style={{ fontFamily: getBodyFont(style, cl), fontSize: compact ? 15 : 22, fontWeight: 600, color: style.text_color }}>{cl}</span>
            </div>
          );
        })}
      </div>

      {/* Slamming Vector Stamp */}
      <div
        style={{
          position: 'absolute',
          right: compact ? 18 : 34,
          bottom: compact ? 14 : 26,
          padding: '8px 18px',
          borderRadius: 10,
          border: `3.5px solid ${style.accent_color}`,
          color: style.accent_color,
          fontFamily: getMonoFont(style),
          fontSize: compact ? 17 : 24,
          fontWeight: 900,
          letterSpacing: '0.14em',
          background: light ? 'rgba(255,255,255,0.88)' : 'rgba(11,15,20,0.88)',
          transform: `rotate(-11deg) scale(${interpolate(stampPop, [0, 1], [1.7, 1])})`,
          opacity: Math.min(1, stampPop * 1.4),
          boxShadow: glowShadow(style, 0.55),
        }}
      >
        {stampText.toUpperCase()}
      </div>
    </div>
  );
};

/** 58. DIALOGUE DEBATE — Two-speaker Question & Expert Answer conversation bubbles */
export const DialogueDebateEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  textLines = [],
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines);
  const lines = toList(items).length ? toList(items) : toList(textLines);
  const qText = lines[0] || 'Why does this happen in the first place?';
  const aText = lines[1] || 'Because three hidden bottlenecks compound behind the scenes.';
  const b1 = popSpring(localFrame, fps, 0, 13, 195);
  const b2 = popSpring(localFrame, fps, 9, 12, 200);

  return (
    <div style={{ width: compact ? 640 : 880, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: compact ? 14 : 22 }}>
      {heading && (
        <div style={{ textAlign: 'center', fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 36, fontWeight: 900, color: style.text_color }}>
          {heading}
        </div>
      )}

      {/* Speaker A Question Bubble (Left) */}
      <div style={{ display: 'flex', justifyContent: 'flex-start', opacity: b1, transform: `translateX(${(1 - b1) * -28}px)` }}>
        <div style={{ ...cardSurface(style, { maxWidth: '78%', padding: compact ? 16 : 24, borderTopLeftRadius: 6 }) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: style.muted_color }}>
            <SceneIcon name="message-circle" size={16} color={style.accent_secondary} /> QUESTION
          </div>
          <div style={{ fontFamily: getDisplayFont(style, qText), fontSize: compact ? 17 : 26, fontWeight: 700, color: style.text_color, lineHeight: 1.32 }}>
            {qText}
          </div>
        </div>
      </div>

      {/* Speaker B Expert Answer Bubble (Right) */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', opacity: b2, transform: `translateX(${(1 - b2) * 28}px)` }}>
        <div style={{ ...cardSurface(style, { maxWidth: '80%', padding: compact ? 18 : 26, border: `2px solid ${style.accent_color}`, background: light ? `${style.accent_color}12` : style.card_bg, borderTopRightRadius: 6, boxShadow: glowShadow(style, 0.7) }) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 900, color: style.accent_color }}>
            <SceneIcon name={icon || 'sparkles'} size={16} color={style.accent_color} /> INSIGHT
          </div>
          <div style={{ fontFamily: getDisplayFont(style, aText), fontSize: compact ? 18 : 28, fontWeight: 800, color: style.text_color, lineHeight: 1.3 }}>
            {aText}
          </div>
        </div>
      </div>
    </div>
  );
};

/** 59. STEP CAROUSEL 3D — Horizontal 3-step sequential progression spotlight */
export const StepCarousel3DEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'STEP-BY-STEP';
  const steps = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 3);
  const cards = steps.length ? steps : ['Configure Trigger', 'Process Data', 'Ship Result'];
  const activeStep = Math.floor(localFrame / Math.max(18, Math.round(fps * 1.1))) % cards.length;
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ width: compact ? 650 : 920, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: compact ? 14 : 22, opacity: enter }}>
      <div style={{ textAlign: 'center', fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 40, fontWeight: 900, color: style.text_color }}>
        {heading}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cards.length}, 1fr)`, gap: compact ? 10 : 18, alignItems: 'center' }}>
        {cards.map((txt, i) => {
          const isHot = i === activeStep;
          return (
            <div
              key={i}
              style={{
                ...cardSurface(style, {
                  padding: compact ? 16 : 26,
                  border: `2px solid ${isHot ? style.accent_color : style.card_border}`,
                  boxShadow: isHot ? glowShadow(style, 0.85) : undefined,
                  transform: `scale(${isHot ? 1.05 : 0.94}) translateY(${isHot ? -6 : 6}px)`,
                  opacity: isHot ? 1 : 0.68,
                }),
              }}
            >
              <div style={{ display: 'inline-flex', padding: '4px 12px', borderRadius: 99, background: isHot ? accentGradient(style) : `${style.muted_color}22`, color: isHot ? (light ? '#FFFFFF' : '#0B0F14') : style.muted_color, fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 900, marginBottom: 10 }}>
                STEP 0{i + 1}
              </div>
              <div style={{ fontFamily: getDisplayFont(style, txt), fontSize: compact ? 16 : 24, fontWeight: 800, color: style.text_color, lineHeight: hasBangla(txt) ? 1.32 : 1.2 }}>
                {txt}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 60. BEFORE AFTER SLIDER — Universal topic-agnostic Before vs After transformation */
export const BeforeAfterSliderEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'TRANSFORMATION';
  const list = toList(items).length ? toList(items) : toList(textLines);
  const beforeTxt = list[0] || 'Manual, slow, error-prone workflow';
  const afterTxt = list[1] || 'Automated, visual & 10x faster flow';
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const dividerPct = interpolate(localFrame, [4, Math.round(fps * 1.4)], [38, 52], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });

  return (
    <div style={{ width: compact ? 640 : 900, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: compact ? 12 : 20, opacity: enter }}>
      <div style={{ textAlign: 'center', fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 40, fontWeight: 900, color: style.text_color }}>
        {heading}
      </div>

      <div style={{ ...cardSurface(style, { position: 'relative', height: compact ? 220 : 300, overflow: 'hidden', display: 'grid', gridTemplateColumns: '1fr 1fr', padding: 0 }) }}>
        <div style={{ padding: compact ? 20 : 34, background: light ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.03)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
          <span style={{ alignSelf: 'flex-start', padding: '5px 12px', borderRadius: 8, background: 'rgba(148,163,184,0.22)', color: style.muted_color, fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800 }}>BEFORE</span>
          <div style={{ fontFamily: getBodyFont(style, beforeTxt), fontSize: compact ? 17 : 26, fontWeight: 600, color: style.muted_color, lineHeight: 1.32 }}>{beforeTxt}</div>
        </div>

        <div style={{ padding: compact ? 20 : 34, background: `linear-gradient(135deg, ${style.accent_color}24 0%, ${style.accent_secondary}18 100%)`, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ padding: '5px 12px', borderRadius: 8, background: accentGradient(style), color: light ? '#FFFFFF' : '#0B0F14', fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 900 }}>AFTER</span>
            {number && <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 18 : 24, fontWeight: 900, color: style.accent_color }}>{number}</span>}
          </div>
          <div style={{ fontFamily: getDisplayFont(style, afterTxt), fontSize: compact ? 18 : 28, fontWeight: 900, color: style.text_color, lineHeight: 1.28 }}>{afterTxt}</div>
        </div>

        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${dividerPct}%`, width: 4, background: style.accent_color, boxShadow: glowShadow(style, 1.0) }} />
      </div>
    </div>
  );
};

/** 61. RANK LADDER — Ascending Top-N podium / leaderboard list */
export const RankLadderEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  chartData,
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items) || 'TOP RANKINGS';
  const rows = (toList(items).length ? toList(items) : ['#1 Speed & Automation', '#2 Clear Story Arc', '#3 Verified Evidence']).slice(0, 4);
  const scores = chartData && chartData.length ? chartData : rows.map((_, idx) => 98 - idx * 14);
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 20 : 32, opacity: enter, display: 'flex', flexDirection: 'column', gap: compact ? 12 : 18 }) }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SceneIcon name={icon || 'trophy'} size={24} color={style.accent_color} />
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 36, fontWeight: 900, color: style.text_color }}>{heading}</div>
        </div>
        {number && <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 18 : 24, fontWeight: 900, color: style.accent_color }}>{number}</span>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 8 : 12 }}>
        {rows.map((txt, i) => {
          const rp = popSpring(localFrame, fps, i * 4, 13, 200);
          const isTop = i === 0;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: compact ? '10px 14px' : '14px 20px',
                borderRadius: 16,
                background: isTop ? accentGradient(style) : light ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.05)',
                color: isTop ? (light ? '#FFFFFF' : '#0B0F14') : style.text_color,
                opacity: rp,
                transform: `translateY(${(1 - rp) * 14}px)`,
                boxShadow: isTop ? glowShadow(style, 0.7) : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 16 : 22, fontWeight: 900 }}>#{i + 1}</span>
                <span style={{ fontFamily: getDisplayFont(style, txt), fontSize: compact ? 16 : 24, fontWeight: isTop ? 900 : 700 }}>{txt}</span>
              </div>
              <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 14 : 19, fontWeight: 800 }}>
                {scores[i] ?? 95 - i * 10}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
