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
  isHeadingDuplicateOfItem,
  isLightStyle,
  parseNumericMetric,
  popSpring,
  resolveHeading,
  smoothStep,
  toList,
} from './shared';

/** 06. HEADLINE STACK — Multi-line oversized geometric display lines stack in staggered */
export const HeadlineStackEffect: React.FC<EffectComponentProps> = ({
  title = '',
  textLines = [],
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines);
  const tArr = toList(textLines);
  const iArr = toList(items);
  const fallbackWords = (heading || tArr[0] || iArr[0] || '').split(/\s+/).filter(Boolean);
  const lines = (tArr.length >= 2 ? tArr : fallbackWords).slice(0, 4);
  const footerTag =
    heading && iArr[0] && !isHeadingDuplicateOfItem(heading, iArr[0])
      ? heading
      : iArr[0] && !isHeadingDuplicateOfItem(lines.join(' '), iArr[0])
        ? iArr[0]
        : '';
  const pulse = 0.65 + 0.35 * Math.sin(localFrame * 0.11);

  return (
    <div style={{ ...cardSurface(style), width: compact ? 390 : 880, padding: compact ? '24px 26px' : '56px 54px', boxShadow: glowShadow(style, 0.5) }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 6 : 16 }}>
        {lines.map((line, idx) => {
          const p = popSpring(localFrame, fps, idx * 8, 13, 195);
          const y = interpolate(p, [0, 1], [62, 0]);
          const isAccent = idx === Math.min(1, lines.length - 1);
          return (
            <div
              key={`${line}-${idx}`}
              style={{
                transform: `translateY(${y}px) scale(${0.92 + 0.08 * p})`,
                opacity: p,
                fontFamily: getDisplayFont(style, line),
                fontSize: compact ? 34 : lines.length <= 3 ? 96 : 74,
                fontWeight: 800,
                lineHeight: 0.96,
                letterSpacing: '-0.03em',
                textTransform: 'uppercase',
                ...(isAccent
                  ? {
                      background: accentGradient(style),
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }
                  : { color: style.text_color }),
              }}
            >
              {line}
            </div>
          );
        })}
      </div>

      {footerTag && (
        <div
          style={{
            marginTop: compact ? 14 : 34,
            paddingTop: compact ? 10 : 22,
            borderTop: '1px solid rgba(255,255,255,0.10)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 11 : 20, letterSpacing: '0.16em', color: style.muted_color, textTransform: 'uppercase' }}>
            {footerTag}
          </span>
          <span style={{ width: compact ? 10 : 14, height: compact ? 10 : 14, borderRadius: 99, background: style.accent_color, opacity: pulse }} />
        </div>
      )}
    </div>
  );
};

/** 07. ZOOM TRANSITION — Outgoing card zooms back while luminous portal unveils incoming card */
export const ZoomTransitionEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '',
  textLines = [],
  microLabel,
  mediaSrc,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const linesArr = toList(textLines);
  const z = smoothStep(localFrame, 0, 32, 0, 1);
  const oldScale = interpolate(z, [0, 0.55], [1.0, 2.2], { extrapolateRight: 'clamp' });
  const oldOpacity = interpolate(z, [0.15, 0.55], [1.0, 0.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const newSpring = popSpring(localFrame, fps, 10, 14, 155);
  const newScale = interpolate(newSpring, [0, 1], [0.52, 1.0]);
  const w = compact ? 380 : 860;
  const h = compact ? 220 : 540;

  return (
    <div style={{ position: 'relative', width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Receding Previous Frame */}
      <div
        style={{
          ...cardSurface(style),
          position: 'absolute',
          inset: compact ? 16 : 30,
          transform: `scale(${oldScale})`,
          opacity: oldOpacity,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: getMonoFont(style),
          fontSize: compact ? 16 : 34,
          color: style.muted_color,
        }}
      >
        FRAME // 01 →
      </div>

      {/* Incoming Hero Card */}
      <div
        style={{
          ...cardSurface(style),
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          transform: `scale(${newScale})`,
          opacity: newSpring,
          border: `1.5px solid ${style.accent_color}88`,
          boxShadow: glowShadow(style, 0.75),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: compact ? 20 : 46,
        }}
      >
        {mediaSrc ? (
          <Img
            src={mediaSrc}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.45,
              transform: `scale(${interpolate(localFrame, [0, 150], [1.0, 1.12])})`,
            }}
          />
        ) : (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 70% 25%, ${style.accent_color}38 0%, transparent 60%)`,
            }}
          />
        )}
        <div style={{ position: 'relative', zIndex: 2 }}>
          {subtitle ? (
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 19, letterSpacing: '0.2em', color: style.accent_secondary, marginBottom: 10 }}>
              {subtitle}
            </div>
          ) : null}
          {heading ? (
            <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 58, fontWeight: 800, color: style.text_color, lineHeight: 1.08 }}>
              {heading}
            </div>
          ) : null}
          {linesArr[0] && (
            <div style={{ fontFamily: getBodyFont(style, linesArr[0]), fontSize: compact ? 12 : 25, color: style.muted_color, marginTop: 10 }}>
              {linesArr[0]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/** 08. GROWTH CURVE — Animated SVG growth spline + glowing area fill + counting metric */
export const GrowthCurveEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  items = [],
  chartData = [],
  chartLabels = [],
  sourceNote = '',
  microLabel,
  style,
  localFrame,
  durationFrames,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items);
  const itemsArr = toList(items);
  const enter = popSpring(localFrame, fps, 0, 14, 155);
  const drawProg = smoothStep(localFrame, 6, Math.max(42, Math.round(durationFrames * 0.65)), 0, 1);

  const parsed = parseNumericMetric(number);
  const animatedMetric = parsed
    ? `${parsed.prefix}${(parsed.value * drawProg).toFixed(parsed.decimals)}${parsed.suffix}`
    : number;

  const svgW = compact ? 330 : 780;
  const svgH = compact ? 115 : 290;
  const numericSeries = Array.isArray(chartData) ? chartData.map((v) => Number(v)).filter((v) => !Number.isNaN(v)) : [];

  let points: Array<{ x: number; y: number }> = [];
  if (numericSeries.length >= 2) {
    const minV = Math.min(...numericSeries);
    const maxV = Math.max(...numericSeries);
    const spanV = Math.max(1e-6, maxV - minV);
    points = numericSeries.map((val, idx) => {
      const px = 24 + ((svgW - 46) * idx) / (numericSeries.length - 1);
      const norm = (val - minV) / spanV;
      const py = svgH - 22 - norm * (svgH - 48);
      return { x: px, y: py };
    });
  }

  const pathD =
    points.length >= 2
      ? points.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ')
      : `M 24 ${svgH - 22} C ${svgW * 0.28} ${svgH - 30}, ${svgW * 0.45} ${svgH * 0.62}, ${svgW * 0.68} ${svgH * 0.34} S ${svgW * 0.88} 26, ${svgW - 22} 22`;
  const areaD = `${pathD} L ${svgW - 22} ${svgH - 10} L 24 ${svgH - 10} Z`;
  const totalLen = 1100;
  const axisLabels = (toList(chartLabels).length ? toList(chartLabels) : itemsArr).slice(0, 6);

  const lastPt = points.length >= 2 ? points[points.length - 1] : { x: svgW - 22, y: 22 };
  const headX = points.length >= 2
    ? interpolate(drawProg, [0, 1], [points[0].x, lastPt.x])
    : 24 + (svgW - 46) * drawProg;
  const headY = points.length >= 2
    ? interpolate(drawProg, points.map((_, i) => i / (points.length - 1)), points.map((p) => p.y))
    : interpolate(drawProg, [0, 0.5, 1], [svgH - 22, svgH * 0.55, 22]);

  return (
    <div style={{ ...cardSurface(style), width: compact ? 390 : 880, padding: compact ? '20px 22px' : '44px 48px', transform: `scale(${0.9 + 0.1 * enter})`, opacity: enter, boxShadow: glowShadow(style, 0.5) }}>
      {(heading || animatedMetric || unit) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: compact ? 10 : 24 }}>
          <div>
            {heading ? (
              <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, letterSpacing: '0.18em', color: style.muted_color, textTransform: 'uppercase' }}>
                {heading}
              </div>
            ) : null}
            {animatedMetric ? (
              <div
                style={{
                  fontFamily: getDisplayFont(style, number),
                  fontSize: compact ? 38 : 102,
                  fontWeight: 800,
                  lineHeight: 0.96,
                  marginTop: 6,
                  background: accentGradient(style),
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {animatedMetric}
              </div>
            ) : null}
          </div>
          {unit ? (
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: style.accent_secondary, paddingBottom: 8 }}>
              {unit}
            </div>
          ) : null}
        </div>
      )}

      <svg width={svgW} height={svgH} style={{ width: '100%', height: svgH, overflow: 'visible' }}>
        <defs>
          <linearGradient id="dlCurveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={style.accent_color} stopOpacity={0.38} />
            <stop offset="100%" stopColor={style.accent_color} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((yRatio) => (
          <line
            key={yRatio}
            x1={20}
            x2={svgW - 18}
            y1={svgH * yRatio}
            y2={svgH * yRatio}
            stroke="rgba(255,255,255,0.07)"
            strokeDasharray="6 6"
          />
        ))}
        <path d={areaD} fill="url(#dlCurveFill)" opacity={drawProg} />
        <path
          d={pathD}
          fill="none"
          stroke={style.accent_color}
          strokeWidth={compact ? 10 : 18}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - drawProg)}
          opacity={0.18}
        />
        <path
          d={pathD}
          fill="none"
          stroke={style.accent_color}
          strokeWidth={compact ? 4 : 7}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - drawProg)}
        />
        {points.map((pt, i) => (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r={compact ? 4.5 : 8}
            fill={style.card_bg}
            stroke={style.accent_secondary}
            strokeWidth={compact ? 2.5 : 4}
            opacity={drawProg > i / Math.max(1, points.length - 1) ? 1 : 0.2}
          />
        ))}
        <circle
          cx={headX}
          cy={headY}
          r={compact ? 6 : 11}
          fill="#F7F5F0"
          stroke={style.accent_color}
          strokeWidth={compact ? 3 : 5}
        />
      </svg>

      {axisLabels.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: compact ? 8 : 16, fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: style.muted_color }}>
          {axisLabels.map((lbl, idx) => (
            <span key={`${lbl}-${idx}`}>{lbl}</span>
          ))}
        </div>
      )}
      {sourceNote ? (
        <div style={{ marginTop: compact ? 6 : 12, fontFamily: getMonoFont(style), fontSize: compact ? 9 : 15, color: style.muted_color, opacity: 0.78 }}>
          Source: {sourceNote}
        </div>
      ) : null}
    </div>
  );
};

/** 09. STUDIO REVEAL — Plain wireframe/code sweeps cleanly into finished dark SaaS UI */
export const StudioRevealEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  textLines = [],
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines);
  const tLines = toList(textLines);
  const iArr = toList(items);
  const reveal = smoothStep(localFrame, 12, 46, 0, 100);
  const enter = popSpring(localFrame, fps, 0, 14, 150);
  const w = compact ? 390 : 880;
  const h = compact ? 230 : 540;

  return (
    <div style={{ position: 'relative', width: w, height: h, transform: `scale(${0.92 + 0.08 * enter})` }}>
      {/* Underlayer: Raw Wireframe / Monospace Code */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: style.corner_radius,
          border: '1.5px dashed rgba(255,255,255,0.22)',
          background: '#0F141B',
          padding: compact ? 20 : 44,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: compact ? 8 : 18,
        }}
      >
        <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: style.muted_color }}>
          // RAW SOURCE SPEC
        </div>
        {tLines.slice(0, 3).map((ln, idx) => (
          <div key={idx} style={{ fontFamily: getMonoFont(style), fontSize: compact ? 12 : 26, color: '#9CC2FF', opacity: 0.9 }}>
            <span style={{ color: style.accent_color, marginRight: 10 }}>{`0${idx + 1}`}</span>
            {ln}
          </div>
        ))}
      </div>

      {/* Revealed Finished SaaS Studio Card */}
      <div
        style={{
          ...cardSurface(style),
          position: 'absolute',
          inset: 0,
          padding: compact ? 20 : 46,
          clipPath: `inset(0 ${100 - reveal}% 0 0 round ${style.corner_radius}px)`,
          background: `linear-gradient(155deg, ${style.card_bg} 0%, #0E1319 100%)`,
          border: `1.5px solid ${style.accent_color}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: unit ? 'space-between' : 'flex-end', alignItems: 'center' }}>
          {unit ? (
            <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: style.accent_secondary, letterSpacing: '0.18em' }}>
              {unit}
            </span>
          ) : null}
          <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 11 : 20, fontWeight: 700, padding: compact ? '3px 9px' : '6px 16px', borderRadius: 99, background: accentGradient(style), color: '#0B0F14' }}>
            STUDIO VIEW
          </span>
        </div>

        <div>
          {number ? (
            <div style={{ fontFamily: getDisplayFont(style, number), fontSize: compact ? 42 : 116, fontWeight: 800, color: style.text_color, lineHeight: 0.96 }}>
              {number}
            </div>
          ) : null}
          {heading ? (
            <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 18 : 40, fontWeight: 700, color: style.accent_secondary, marginTop: 8 }}>
              {heading}
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: compact ? 6 : 12 }}>
          {(iArr.length ? iArr : tLines).slice(0, 3).map((tag) => (
            <span
              key={tag}
              style={{
                fontFamily: getMonoFont(style),
                fontSize: compact ? 10 : 18,
                color: style.text_color,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 999,
                padding: compact ? '4px 10px' : '8px 18px',
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Sweeping Laser Scan Line */}
      {reveal > 1 && reveal < 99 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${reveal}%`,
            width: 3,
            background: style.accent_secondary,
            boxShadow: `0 0 24px ${style.accent_color}`,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};

/** 10. B-ROLL OVERLAY — Layered floating cards / footage glide cleanly over main stage */
export const BRollOverlayEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  microLabel,
  mediaSrc,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items);
  const iArr = toList(items);
  const baseIn = popSpring(localFrame, fps, 0, 14, 150);
  const ov1 = popSpring(localFrame, fps, 3, 13, 185);
  const ov2 = popSpring(localFrame, fps, 9, 13, 185);
  const drift = Math.sin(localFrame * 0.08) * (compact ? 4 : 9);
  const w = compact ? 390 : 880;
  const h = compact ? 235 : 540;

  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      {/* Main Anchor Card */}
      <div
        style={{
          ...cardSurface(style),
          position: 'absolute',
          left: 0,
          right: compact ? 36 : 90,
          top: compact ? 18 : 40,
          bottom: 0,
          padding: compact ? 18 : 42,
          transform: `scale(${baseIn})`,
          overflow: 'hidden',
        }}
      >
        {mediaSrc && (
          <Img
            src={mediaSrc}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.42 }}
          />
        )}
        {heading ? (
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 52, fontWeight: 800, color: style.text_color, marginTop: 10 }}>
              {heading}
            </div>
          </div>
        ) : null}
      </div>

      {iArr[0] ? (
        <div
          style={{
            ...cardSurface(style),
            position: 'absolute',
            right: 0,
            top: 0,
            width: compact ? 190 : 410,
            padding: compact ? '12px 16px' : '24px 28px',
            border: `1.5px solid ${style.accent_color}`,
            boxShadow: glowShadow(style, 0.7),
            transform: `translate(${interpolate(ov1, [0, 1], [60, 0])}px, ${drift}px) rotate(-1.5deg) scale(${ov1})`,
          }}
        >
          <div style={{ fontFamily: getBodyFont(style, iArr[0]), fontSize: compact ? 13 : 26, fontWeight: 700, color: style.text_color }}>
            {iArr[0]}
          </div>
        </div>
      ) : null}

      {(number || iArr[1]) ? (
        <div
          style={{
            ...cardSurface(style),
            position: 'absolute',
            right: compact ? 14 : 36,
            bottom: compact ? 10 : 28,
            width: compact ? 210 : 460,
            padding: compact ? '12px 16px' : '24px 28px',
            transform: `translate(${interpolate(ov2, [0, 1], [-50, 0])}px, ${-drift * 0.7}px) rotate(1.8deg) scale(${ov2})`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            {number ? (
              <span style={{ fontFamily: getDisplayFont(style, number), fontSize: compact ? 24 : 52, fontWeight: 800, color: style.accent_secondary }}>
                {number}
              </span>
            ) : null}
            {iArr[1] ? (
              <span style={{ fontFamily: getBodyFont(style, iArr[1]), fontSize: compact ? 12 : 24, fontWeight: 600, color: style.text_color }}>
                {iArr[1]}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
