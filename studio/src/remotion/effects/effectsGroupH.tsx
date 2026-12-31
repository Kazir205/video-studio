import React from 'react';
import { Easing, Img, interpolate } from 'remotion';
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
  isValidMediaAssetUrl,
  parseNumericMetric,
  popSpring,
  resolveHeading,
  SceneIcon,
  smoothStep,
  toList,
} from './shared';

/** 50. ANATOMY DIAGRAM — Central system node with 4 radiating SVG callout leader lines */
export const AnatomyDiagramEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  items = [],
  textLines = [],
  icon,
  mediaSrc,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'SYSTEM ANATOMY';
  const rawNodes = toList(items).length ? toList(items) : toList(textLines);
  const nodes = (rawNodes.length ? rawNodes : ['Core Input', 'Signal Engine', 'Safety Gate', 'Verified Output']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const lineProg = smoothStep(localFrame, 3, 26);
  const validMedia = isValidMediaAssetUrl(mediaSrc) ? String(mediaSrc).trim() : '';
  const cornerPos = [
    { top: 10, left: 0, x2: 190, y2: 72 },
    { top: 10, right: 0, x2: 690, y2: 72 },
    { bottom: 10, left: 0, x2: 190, y2: 268 },
    { bottom: 10, right: 0, x2: 690, y2: 268 },
  ];

  return (
    <div style={{ width: compact ? 640 : 900, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: compact ? 12 : 18, alignItems: 'center', opacity: enter }}>
      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 42, fontWeight: 900, color: style.text_color, textAlign: 'center', lineHeight: hasBangla(heading) ? 1.3 : 1.12 }}>
        {heading}
      </div>

      <div style={{ position: 'relative', width: '100%', height: compact ? 250 : 340, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 880 340" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          {nodes.map((_, i) => {
            const p = cornerPos[i];
            return (
              <g key={i}>
                <line
                  x1={440}
                  y1={170}
                  x2={440 + (p.x2 - 440) * lineProg}
                  y2={170 + (p.y2 - 170) * lineProg}
                  stroke={i % 2 === 0 ? style.accent_color : style.accent_secondary}
                  strokeWidth={3}
                  strokeDasharray="6 6"
                />
                <circle cx={440 + (p.x2 - 440) * lineProg} cy={170 + (p.y2 - 170) * lineProg} r={6} fill={style.accent_color} />
              </g>
            );
          })}
        </svg>

        {/* Center Core Anchor */}
        <div
          style={{
            ...cardSurface(style, {
              width: compact ? 176 : 240,
              padding: compact ? 14 : 20,
              textAlign: 'center',
              zIndex: 5,
              border: `2px solid ${style.accent_color}`,
              boxShadow: glowShadow(style, 0.85),
              transform: `scale(${0.86 + 0.14 * enter})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }),
          }}
        >
          {validMedia ? (
            <div style={{ width: '100%', height: compact ? 64 : 90, borderRadius: 12, overflow: 'hidden' }}>
              <Img src={validMedia} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ) : (
            <div style={{ width: compact ? 42 : 54, height: compact ? 42 : 54, borderRadius: 999, background: `${style.accent_color}22`, display: 'grid', placeItems: 'center' }}>
              <SceneIcon name={icon || 'cpu'} size={compact ? 22 : 28} color={style.accent_color} />
            </div>
          )}
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 18 : 26, fontWeight: 900, color: style.accent_color }}>
            {number || 'CORE'}
          </div>
          {unit && <div style={{ fontFamily: getMonoFont(style), fontSize: 11, color: style.muted_color }}>{unit}</div>}
        </div>

        {/* 4 Radiating Annotated Part Cards */}
        {nodes.map((nodeTxt, i) => {
          const sp = popSpring(localFrame, fps, 6 + i * 4, 12, 200);
          const pos = cornerPos[i];
          return (
            <div
              key={i}
              style={{
                ...cardSurface(style, {
                  position: 'absolute',
                  top: pos.top,
                  left: pos.left,
                  right: pos.right,
                  bottom: pos.bottom,
                  width: compact ? 205 : 290,
                  padding: compact ? '10px 12px' : '14px 18px',
                  zIndex: 6,
                  opacity: sp,
                  transform: `scale(${0.88 + 0.12 * sp})`,
                  borderColor: i === 0 ? style.accent_color : style.card_border,
                }),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 99,
                    background: accentGradient(style),
                    color: light ? '#FFFFFF' : '#0B0F14',
                    fontFamily: getMonoFont(style),
                    fontSize: 12,
                    fontWeight: 900,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  0{i + 1}
                </span>
                <span style={{ fontFamily: getBodyFont(style, nodeTxt), fontSize: compact ? 14 : 19, fontWeight: 700, color: style.text_color, lineHeight: 1.25 }}>
                  {nodeTxt}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 51. MYTH VS FACT — Crossed-out misconception card vs illuminated verified reality card */
export const MythVsFactEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  textLines = [],
  sourceNote = '',
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'MYTH VS REALITY';
  const src = toList(items).length ? toList(items) : toList(textLines);
  const mythText = src[0] || 'Common surface assumption people repeat';
  const factText = src[1] || 'Verified reality backed by real mechanics';
  const extraProof = src[2] || sourceNote || '';
  const lSpring = popSpring(localFrame, fps, 0, 14, 175);
  const rSpring = popSpring(localFrame, fps, 8, 12, 200);
  const strikePct = smoothStep(localFrame, 6, 22);

  return (
    <div style={{ width: compact ? 640 : 900, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: compact ? 12 : 20 }}>
      <div style={{ textAlign: 'center', fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 44, fontWeight: 900, color: style.text_color, lineHeight: hasBangla(heading) ? 1.3 : 1.12 }}>
        {heading}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: compact ? 14 : 24, alignItems: 'stretch' }}>
        {/* Left: Myth Card */}
        <div
          style={{
            ...cardSurface(style, {
              padding: compact ? 18 : 28,
              border: '2px solid rgba(239,68,68,0.45)',
              opacity: 0.85 * lSpring,
              transform: `translateX(${(1 - lSpring) * -28}px)`,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }),
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start', padding: '5px 12px', borderRadius: 99, background: 'rgba(239,68,68,0.16)', color: '#F87171', fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800 }}>
            ✕ MYTH
          </div>
          <div style={{ position: 'relative', fontFamily: getDisplayFont(style, mythText), fontSize: compact ? 18 : 28, fontWeight: 700, color: style.muted_color, lineHeight: 1.32 }}>
            {mythText}
            <div style={{ position: 'absolute', left: 0, right: `${(1 - strikePct) * 100}%`, top: '48%', height: 4, background: '#EF4444', borderRadius: 99 }} />
          </div>
        </div>

        {/* Right: Reality Card */}
        <div
          style={{
            ...cardSurface(style, {
              padding: compact ? 18 : 28,
              border: `2.5px solid ${style.accent_color}`,
              boxShadow: glowShadow(style, 0.9),
              opacity: rSpring,
              transform: `translateX(${(1 - rSpring) * 28}px) scale(${0.94 + 0.06 * rSpring})`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
            }),
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 12px', borderRadius: 99, background: `${style.accent_color}24`, color: style.accent_color, fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 900 }}>
              <SceneIcon name={icon || 'check-circle-2'} size={15} color={style.accent_color} /> REALITY
            </div>
            {number && <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 16 : 22, fontWeight: 900, color: style.accent_color }}>{number}</span>}
          </div>

          <div style={{ fontFamily: getDisplayFont(style, factText), fontSize: compact ? 20 : 30, fontWeight: 900, color: style.text_color, lineHeight: 1.28 }}>
            {factText}
          </div>

          {extraProof && (
            <div style={{ padding: '8px 12px', borderRadius: 12, background: `${style.accent_secondary}18`, fontFamily: getBodyFont(style, extraProof), fontSize: compact ? 13 : 16, fontWeight: 600, color: style.text_color }}>
              {extraProof}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/** 52. NEWS CLIPPING — Publication masthead cutout with highlighter sweep & screenshot inset */
export const NewsClippingEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '',
  items = [],
  textLines = [],
  sourceNote = '',
  mediaSrc,
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'VERIFIED REPORT';
  const lines = (toList(textLines).length ? toList(textLines) : toList(items)).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const highlightSweep = smoothStep(localFrame, 10, 32);
  const validMedia = isValidMediaAssetUrl(mediaSrc) ? String(mediaSrc).trim() : '';
  const pubName = subtitle || sourceNote || 'EDITORIAL BRIEFING · VERIFIED SOURCE';

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 640 : 880,
          maxWidth: '100%',
          padding: compact ? 22 : 34,
          background: light ? '#FFFCF5' : style.card_bg,
          transform: `rotate(${(-1.2 * (1 - enter * 0.35)).toFixed(2)}deg) scale(${0.92 + 0.08 * enter})`,
          opacity: enter,
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? 12 : 18,
        }),
      }}
    >
      {/* Masthead rule */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `2px solid ${style.text_color}22`, paddingBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SceneIcon name={icon || 'newspaper'} size={20} color={style.accent_color} />
          <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 12 : 15, fontWeight: 800, letterSpacing: '0.14em', color: style.accent_color }}>
            {pubName.toUpperCase()}
          </span>
        </div>
        <span style={{ fontFamily: getMonoFont(style), fontSize: 12, color: style.muted_color }}>EVIDENCE CLIP</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: validMedia ? '1.3fr 0.7fr' : '1fr', gap: 20, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ position: 'relative', fontFamily: hasBangla(heading) ? getDisplayFont(style, heading) : "Georgia, 'Playfair Display', serif", fontSize: compact ? 26 : 44, fontWeight: 900, color: style.text_color, lineHeight: 1.18 }}>
            <span
              style={{
                backgroundImage: `linear-gradient(120deg, ${style.accent_color}45 0%, ${style.accent_color}45 100%)`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: `${Math.round(highlightSweep * 100)}% 38%`,
                backgroundPosition: '0 86%',
                paddingBottom: 2,
              }}
            >
              {heading}
            </span>
          </div>

          {lines.map((ln, i) => (
            <div key={i} style={{ paddingLeft: 14, borderLeft: `3.5px solid ${i === 0 ? style.accent_color : style.muted_color}`, fontFamily: getBodyFont(style, ln), fontSize: compact ? 15 : 22, fontWeight: i === 0 ? 700 : 500, color: i === 0 ? style.text_color : style.muted_color, lineHeight: 1.38 }}>
              {ln}
            </div>
          ))}
        </div>

        {validMedia && (
          <div style={{ borderRadius: 16, overflow: 'hidden', border: `1.5px solid ${style.card_border}`, aspectRatio: '4 / 3' }}>
            <Img src={validMedia} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
      </div>
    </div>
  );
};

/** 53. BENCHMARK BARS — Animated horizontal metric comparison bar race */
export const BenchmarkBarsEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  items = [],
  chartData,
  chartLabels,
  sourceNote = '',
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items) || 'BENCHMARK COMPARISON';
  const vals = chartData && chartData.length >= 2 ? chartData.slice(0, 5) : [28, 64, 94];
  const rawLabels = chartLabels && chartLabels.length >= 2 ? chartLabels : toList(items);
  const labels = vals.map((_, i) => rawLabels[i] || `Option ${String.fromCharCode(65 + i)}`);
  const maxVal = Math.max(1, ...vals);
  const topVal = Math.max(...vals);
  const prog = smoothStep(localFrame, 2, 34);
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 900, maxWidth: '100%', padding: compact ? 20 : 34, opacity: enter, transform: `scale(${0.93 + 0.07 * enter})`, display: 'flex', flexDirection: 'column', gap: compact ? 14 : 20 }) }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SceneIcon name={icon || 'bar-chart-3'} size={24} color={style.accent_color} />
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 36, fontWeight: 900, color: style.text_color, lineHeight: 1.15 }}>
            {heading}
          </div>
        </div>
        {number && (
          <div style={{ padding: '6px 14px', borderRadius: 99, background: accentGradient(style), color: light ? '#FFFFFF' : '#0B0F14', fontFamily: getMonoFont(style), fontSize: compact ? 16 : 22, fontWeight: 900 }}>
            {number} {unit}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 10 : 16 }}>
        {vals.map((val, i) => {
          const isBest = val === topVal;
          const pct = Math.max(8, Math.round((val / maxVal) * 100));
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: getBodyFont(style, labels[i]), fontSize: compact ? 14 : 20, fontWeight: isBest ? 800 : 600, color: isBest ? style.text_color : style.muted_color }}>
                <span>{labels[i]}</span>
                <span style={{ fontFamily: getMonoFont(style), color: isBest ? style.accent_color : style.muted_color }}>
                  {Math.round(val * prog)}
                </span>
              </div>
              <div style={{ height: compact ? 16 : 24, borderRadius: 999, background: light ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)', overflow: 'hidden', padding: 3 }}>
                <div
                  style={{
                    width: `${pct * prog}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: isBest ? accentGradient(style) : style.muted_color,
                    opacity: isBest ? 1 : 0.45,
                    boxShadow: isBest ? glowShadow(style, 0.7) : undefined,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {sourceNote && (
        <div style={{ fontFamily: getMonoFont(style), fontSize: 12, color: style.muted_color, textAlign: 'right' }}>
          Source: {sourceNote}
        </div>
      )}
    </div>
  );
};

/** 54. PROS CONS SCALE — Tilted fulcrum trade-off balance board */
export const ProsConsScaleEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  textLines = [],
  chartData,
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'TRADE-OFF BALANCE';
  const list = toList(items).length ? toList(items) : toList(textLines);
  const leftVal = chartData?.[0] ?? 35;
  const rightVal = chartData?.[1] ?? 85;
  const enter = popSpring(localFrame, fps, 0, 13, 175);
  const tiltDeg = interpolate(enter, [0, 1], [0, rightVal >= leftVal ? -6 : 6], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

  return (
    <div style={{ width: compact ? 640 : 900, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: compact ? 12 : 18, alignItems: 'center', opacity: enter }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <SceneIcon name={icon || 'scale'} size={26} color={style.accent_color} />
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 40, fontWeight: 900, color: style.text_color }}>
          {heading}
        </div>
      </div>

      {/* Animated SVG Balance Beam */}
      <svg viewBox="0 0 600 72" style={{ width: compact ? 360 : 520, height: 64 }}>
        <polygon points="285,68 315,68 300,36" fill={style.accent_color} />
        <g transform={`rotate(${tiltDeg.toFixed(2)} 300 36)`}>
          <rect x="60" y="31" width="480" height="10" rx="5" fill={style.text_color} opacity={0.85} />
          <circle cx="80" cy="36" r="14" fill="#F87171" />
          <circle cx="520" cy="36" r="14" fill={style.accent_color} />
        </g>
      </svg>

      <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: compact ? 12 : 22 }}>
        <div style={{ ...cardSurface(style, { padding: compact ? 16 : 24, borderColor: 'rgba(248,113,113,0.4)' }) }}>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800, color: '#F87171', marginBottom: 8 }}>RISK / COST</div>
          <div style={{ fontFamily: getBodyFont(style, list[0] || ''), fontSize: compact ? 15 : 22, fontWeight: 600, color: style.muted_color, lineHeight: 1.35 }}>
            {list[0] || 'High manual effort & slow iteration'}
          </div>
        </div>
        <div style={{ ...cardSurface(style, { padding: compact ? 16 : 24, border: `2px solid ${style.accent_color}`, boxShadow: glowShadow(style, 0.75) }) }}>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800, color: style.accent_color, marginBottom: 8 }}>VALUE / UPSIDE</div>
          <div style={{ fontFamily: getBodyFont(style, list[1] || ''), fontSize: compact ? 15 : 22, fontWeight: 800, color: style.text_color, lineHeight: 1.35 }}>
            {list[1] || list[0] || 'Compounding speed, clarity & accuracy'}
          </div>
        </div>
      </div>
    </div>
  );
};

/** 55. CONCEPT EQUATION — Visual formula blocks ([A] + [B] = [BREAKTHROUGH]) */
export const ConceptEquationEffect: React.FC<EffectComponentProps> = ({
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
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'THE FORMULA';
  const raw = toList(items).length ? toList(items) : toList(textLines);
  const termA = raw[0] || 'Clear Problem';
  const termB = raw[1] || 'Smart System';
  const termC = raw[2] || number || '10x Result';
  const p1 = popSpring(localFrame, fps, 0, 13, 185);
  const p2 = popSpring(localFrame, fps, 5, 13, 185);
  const p3 = popSpring(localFrame, fps, 10, 11, 210);

  return (
    <div style={{ width: compact ? 650 : 920, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: compact ? 14 : 24, alignItems: 'center' }}>
      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 38, fontWeight: 900, color: style.text_color, textAlign: 'center' }}>
        {heading}
      </div>

      <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: compact ? 8 : 14 }}>
        <div style={{ ...cardSurface(style, { flex: 1, padding: compact ? 14 : 24, textAlign: 'center', opacity: p1, transform: `scale(${0.86 + 0.14 * p1})` }) }}>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 11, color: style.muted_color, marginBottom: 6 }}>INPUT 01</div>
          <div style={{ fontFamily: getDisplayFont(style, termA), fontSize: compact ? 16 : 24, fontWeight: 800, color: style.text_color, lineHeight: 1.25 }}>{termA}</div>
        </div>

        <div style={{ width: compact ? 34 : 46, height: compact ? 34 : 46, borderRadius: 99, background: `${style.accent_color}26`, color: style.accent_color, fontSize: compact ? 22 : 30, fontWeight: 900, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          +
        </div>

        <div style={{ ...cardSurface(style, { flex: 1, padding: compact ? 14 : 24, textAlign: 'center', opacity: p2, transform: `scale(${0.86 + 0.14 * p2})` }) }}>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 11, color: style.muted_color, marginBottom: 6 }}>CATALYST</div>
          <div style={{ fontFamily: getDisplayFont(style, termB), fontSize: compact ? 16 : 24, fontWeight: 800, color: style.text_color, lineHeight: 1.25 }}>{termB}</div>
        </div>

        <div style={{ width: compact ? 34 : 46, height: compact ? 34 : 46, borderRadius: 99, background: accentGradient(style), color: light ? '#FFFFFF' : '#0B0F14', fontSize: compact ? 22 : 30, fontWeight: 900, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          =
        </div>

        <div style={{ ...cardSurface(style, { flex: 1.15, padding: compact ? 16 : 26, textAlign: 'center', border: `2.5px solid ${style.accent_color}`, boxShadow: glowShadow(style, 0.9), opacity: p3, transform: `scale(${0.84 + 0.16 * p3})` }) }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
            <SceneIcon name={icon || 'zap'} size={20} color={style.accent_color} />
          </div>
          <div style={{ fontFamily: getDisplayFont(style, termC), fontSize: compact ? 18 : 28, fontWeight: 900, color: style.accent_color, lineHeight: 1.2 }}>{termC}</div>
        </div>
      </div>
    </div>
  );
};
