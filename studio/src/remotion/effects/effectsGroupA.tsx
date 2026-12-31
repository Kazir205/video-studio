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
  popSpring,
  resolveHeading,
  smoothStep,
  toList,
} from './shared';

/** 01. ORBIT — Satellite UI badges orbit smoothly in 3D space around the central focal card */
export const OrbitEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '',
  number = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items);
  const enter = popSpring(localFrame, fps, 0, 14, 150);
  const scale = interpolate(enter, [0, 1], [0.78, 1]);
  const baseAngle = localFrame * 0.032;
  const satList = toList(items).slice(0, 4);
  const rx = compact ? 185 : 330;
  const ry = compact ? 95 : 155;

  return (
    <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: compact ? 270 : 620 }}>
      {/* Outer dashed orbital rings */}
      <svg
        width={rx * 2 + 80}
        height={ry * 2 + 120}
        style={{ position: 'absolute', opacity: 0.45 * enter, pointerEvents: 'none' }}
      >
        <ellipse
          cx={rx + 40}
          cy={ry + 60}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={style.accent_color}
          strokeWidth={1.6}
          strokeDasharray="8 10"
        />
        <ellipse
          cx={rx + 40}
          cy={ry + 60}
          rx={rx * 0.72}
          ry={ry * 0.72}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1}
        />
      </svg>

      {/* Center Core Card */}
      <div
        style={{
          ...cardSurface(style),
          width: compact ? 260 : 520,
          padding: compact ? '22px 24px' : '44px 48px',
          textAlign: 'center',
          transform: `scale(${scale})`,
          position: 'relative',
          zIndex: 5,
          boxShadow: glowShadow(style, 0.75),
        }}
      >
        {subtitle ? (
          <div
            style={{
              fontFamily: getMonoFont(style),
              fontSize: compact ? 11 : 17,
              letterSpacing: '0.2em',
              color: style.accent_secondary,
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            {subtitle}
          </div>
        ) : null}
        {number ? (
          <div
            style={{
              fontFamily: getDisplayFont(style, number + heading),
              fontSize: compact ? 44 : 108,
              fontWeight: 800,
              lineHeight: 0.98,
              background: accentGradient(style),
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: 12,
            }}
          >
            {number}
          </div>
        ) : null}
        {heading ? (
          <div
            style={{
              fontFamily: getDisplayFont(style, heading),
              fontSize: compact ? 18 : 34,
              fontWeight: 700,
              color: style.text_color,
              lineHeight: 1.2,
            }}
          >
            {heading}
          </div>
        ) : null}
      </div>

      {/* Orbiting 3D Satellite Nodes */}
      {satList.map((label, idx) => {
        const theta = baseAngle + (idx * Math.PI * 2) / satList.length;
        const x = Math.cos(theta) * rx;
        const y = Math.sin(theta) * ry;
        const depth = (Math.sin(theta) + 1) * 0.5; // 0 (back) .. 1 (front)
        const nodeScale = interpolate(depth, [0, 1], [0.76, 1.08]) * enter;
        const zIndex = depth > 0.5 ? 10 : 2;
        return (
          <div
            key={`${label}-${idx}`}
            style={{
              position: 'absolute',
              transform: `translate(${x}px, ${y}px) scale(${nodeScale})`,
              zIndex,
              opacity: interpolate(depth, [0, 1], [0.55, 1]) * enter,
              background: style.card_bg,
              border: `1.5px solid ${depth > 0.55 ? style.accent_color : 'rgba(255,255,255,0.16)'}`,
              borderRadius: 999,
              padding: compact ? '6px 12px' : '12px 24px',
              fontFamily: getMonoFont(style),
              fontSize: compact ? 11 : 19,
              fontWeight: 700,
              color: depth > 0.55 ? style.text_color : style.muted_color,
              boxShadow: depth > 0.55 ? glowShadow(style, 0.5) : '0 12px 30px rgba(0,0,0,0.4)',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: style.accent_color, marginRight: 6 }}>●</span>
            {label}
          </div>
        );
      })}
    </div>
  );
};

/** 02. CHAT TAKEOVER — Chat box expands, bubbles slide up staggered, then transform into skeleton shimmer bars */
export const ChatTakeoverEffect: React.FC<EffectComponentProps> = ({
  title = '',
  textLines = [],
  items = [],
  microLabel,
  style,
  localFrame,
  durationFrames,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines);
  const expand = popSpring(localFrame, fps, 0, 14, 145);
  const skeletonTriggerFrame = Math.max(38, Math.round(durationFrames * 0.58));
  const skelProg = smoothStep(localFrame, skeletonTriggerFrame, skeletonTriggerFrame + 22, 0, 1);
  const itemsArr = toList(items);
  const textArr = toList(textLines);
  const messages = (itemsArr.length ? itemsArr : textArr).slice(0, 3);
  const w = compact ? 420 : 880;
  const scale = interpolate(expand, [0, 1], [0.74, 1.0]);

  return (
    <div
      style={{
        ...cardSurface(style),
        width: w,
        padding: compact ? 18 : 38,
        transform: `scale(${scale})`,
        boxShadow: glowShadow(style, 0.55),
      }}
    >
      {/* Window Header */}
      {heading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: compact ? 14 : 26, paddingBottom: compact ? 10 : 18, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: compact ? 8 : 13, height: compact ? 8 : 13, borderRadius: 99, background: style.accent_color, boxShadow: `0 0 12px ${style.accent_color}` }} />
            <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 11 : 19, letterSpacing: '0.16em', color: style.muted_color, textTransform: 'uppercase' }}>
              {heading}
            </span>
          </div>
          <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 16, color: style.accent_secondary }}>
            {skelProg > 0.35 ? 'PROCESSING' : 'LIVE'}
          </span>
        </div>
      ) : null}

      {/* Staggered Bubbles -> Skeleton Bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 10 : 20 }}>
        {messages.map((msg, idx) => {
          const p = popSpring(localFrame, fps, 6 + idx * 11, 15, 165);
          const slideY = interpolate(p, [0, 1], [44, 0]);
          const isUser = idx === 0;
          const fadeText = idx > 0 ? Math.max(0, 1 - skelProg * 1.35) : 1;
          const showSkel = idx > 0 ? skelProg : 0;
          const shimmerX = ((localFrame * 14) % 240) - 60;

          return (
            <div
              key={idx}
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '88%',
                transform: `translateY(${slideY}px)`,
                opacity: p,
                borderRadius: compact ? 16 : 24,
                padding: compact ? '12px 16px' : '24px 30px',
                background: isUser ? accentGradient(style) : 'rgba(255,255,255,0.05)',
                border: isUser ? 'none' : '1px solid rgba(255,255,255,0.1)',
                color: isUser ? '#0B0F14' : style.text_color,
                position: 'relative',
                overflow: 'hidden',
                minWidth: compact ? 200 : 480,
              }}
            >
              <div
                style={{
                  fontFamily: getBodyFont(style, msg),
                  fontSize: compact ? 14 : 30,
                  fontWeight: isUser ? 700 : 600,
                  lineHeight: 1.35,
                  opacity: fadeText,
                }}
              >
                {msg}
              </div>

              {/* Morphing Skeleton Shimmer Overlay */}
              {showSkel > 0.02 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: compact ? '10px 14px' : '22px 28px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: compact ? 6 : 12,
                    opacity: showSkel,
                    pointerEvents: 'none',
                  }}
                >
                  {[0.92, 0.64].map((wRatio, lineIdx) => (
                    <div
                      key={lineIdx}
                      style={{
                        height: compact ? 8 : 16,
                        width: `${wRatio * 100}%`,
                        borderRadius: 99,
                        background: 'rgba(255,255,255,0.12)',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '45%',
                          background: `linear-gradient(90deg, transparent, ${style.accent_secondary}66, transparent)`,
                          transform: `translateX(${shimmerX}%)`,
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 03. FRAME ESCAPE — Object breaks outward past its dark card border with depth lift */
export const FrameEscapeEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const linesArr = toList(textLines);
  const frameIn = popSpring(localFrame, fps, 0, 14, 150);
  const escape = popSpring(localFrame, fps, 14, 11, 165);
  const hover = Math.sin(localFrame * 0.09) * (compact ? 4 : 8);

  const cardShiftY = interpolate(escape, [0, 1], [0, compact ? -18 : -44]);
  const cardShiftX = interpolate(escape, [0, 1], [0, compact ? 14 : 34]);
  const cardScale = interpolate(escape, [0, 1], [0.92, 1.12]);
  const rotDeg = interpolate(escape, [0, 1], [0, -2.5]);

  return (
    <div style={{ position: 'relative', width: compact ? 380 : 820, height: compact ? 220 : 480, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Outer Recessed Frame Box */}
      <div
        style={{
          position: 'absolute',
          inset: compact ? 18 : 34,
          borderRadius: style.corner_radius,
          border: '2px dashed rgba(255,255,255,0.22)',
          background: 'rgba(20, 26, 33, 0.42)',
          transform: `scale(${frameIn})`,
        }}
      >
        <div style={{ position: 'absolute', bottom: compact ? 12 : 22, left: compact ? 16 : 28, fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, letterSpacing: '0.16em', color: style.muted_color }}>
          BOUNDARY // CLIP_OFF
        </div>
      </div>

      {/* Escaping Foreground Hero Card */}
      <div
        style={{
          ...cardSurface(style),
          width: compact ? 320 : 720,
          padding: compact ? '20px 24px' : '46px 54px',
          border: `2px solid ${style.accent_color}`,
          boxShadow: `${glowShadow(style, 1.1)}, 0 42px 95px rgba(0,0,0,0.78)`,
          transform: `translate(${cardShiftX}px, ${cardShiftY + hover}px) scale(${cardScale}) rotate(${rotDeg}deg)`,
          zIndex: 10,
        }}
      >
        {unit ? (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, letterSpacing: '0.18em', color: style.accent_secondary, textTransform: 'uppercase' }}>
            {unit}
          </div>
        ) : null}
        {number ? (
          <div
            style={{
              fontFamily: getDisplayFont(style, number),
              fontSize: compact ? 48 : 132,
              fontWeight: 800,
              lineHeight: 0.96,
              margin: compact ? '6px 0' : '12px 0',
              background: accentGradient(style),
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {number}
          </div>
        ) : null}
        {heading ? (
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 17 : 38, fontWeight: 700, color: style.text_color }}>
            {heading}
          </div>
        ) : null}
        {linesArr[0] && (
          <div style={{ fontFamily: getBodyFont(style, linesArr[0]), fontSize: compact ? 12 : 24, color: style.muted_color, marginTop: 8 }}>
            {linesArr[0]}
          </div>
        )}
      </div>
    </div>
  );
};

/** 04. SNAP ZOOM — Sudden exponential punch-zoom into hero stat/headline */
export const SnapZoomEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const linesArr = toList(textLines);
  const snap = popSpring(localFrame, fps, 0, 10, 240);
  const pulse = 1 + Math.sin(localFrame * 0.14) * 0.018;
  const scale = interpolate(snap, [0, 1], [0.28, 1.0]) * pulse;
  const ring1 = interpolate(localFrame, [0, 28], [0.6, 1.75], { extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const ringAlpha = interpolate(localFrame, [0, 28], [0.65, 0], { extrapolateRight: 'clamp' });

  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
      {/* Shockwave Halo */}
      <div
        style={{
          position: 'absolute',
          width: compact ? 220 : 540,
          height: compact ? 220 : 540,
          borderRadius: 999,
          border: `3px solid ${style.accent_color}`,
          transform: `scale(${ring1})`,
          opacity: ringAlpha,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          ...cardSurface(style),
          width: compact ? 370 : 860,
          padding: compact ? '22px 26px' : '58px 56px',
          textAlign: 'center',
          transform: `scale(${scale})`,
          border: `1.5px solid ${style.accent_color}55`,
          boxShadow: glowShadow(style, 0.9),
        }}
      >
        {unit && (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 11 : 20, letterSpacing: '0.22em', color: style.accent_secondary, textTransform: 'uppercase', marginBottom: compact ? 8 : 16 }}>
            {unit}
          </div>
        )}
        {number ? (
          <div
            style={{
              fontFamily: getDisplayFont(style, number + heading),
              fontSize: compact ? 62 : 178,
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: '-0.03em',
              background: accentGradient(style),
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {number}
          </div>
        ) : null}
        {heading ? (
          <div
            style={{
              fontFamily: getDisplayFont(style, heading),
              fontSize: compact ? 20 : 48,
              fontWeight: 800,
              color: style.text_color,
              lineHeight: 1.18,
              marginTop: compact ? 8 : 20,
            }}
          >
            {heading}
          </div>
        ) : null}
        {linesArr[0] && (
          <div style={{ fontFamily: getBodyFont(style, linesArr[0]), fontSize: compact ? 12 : 25, color: style.muted_color, marginTop: compact ? 6 : 14 }}>
            {linesArr[0]}
          </div>
        )}
      </div>
    </div>
  );
};

/** 05. CHECKLIST POP — Structured items pop sequentially with animated SVG checkmarks */
export const ChecklistPopEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines);
  const rawList = toList(items);
  const list = (rawList.length ? rawList : toList(textLines)).slice(0, 4);
  const doneCount = list.filter((_, idx) => localFrame >= 10 + idx * 14 + 6).length;

  return (
    <div style={{ ...cardSurface(style), width: compact ? 390 : 880, padding: compact ? 18 : 42, boxShadow: glowShadow(style, 0.45) }}>
      {(heading || list.length > 0) && (
        <div style={{ display: 'flex', justifyContent: heading ? 'space-between' : 'flex-end', alignItems: 'center', marginBottom: compact ? 12 : 26 }}>
          {heading ? (
            <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 17 : 38, fontWeight: 800, color: style.text_color }}>
              {heading}
            </div>
          ) : null}
          {list.length > 0 && (
            <div
              style={{
                fontFamily: getMonoFont(style),
                fontSize: compact ? 11 : 19,
                fontWeight: 700,
                color: '#0B0F14',
                background: accentGradient(style),
                padding: compact ? '4px 10px' : '8px 18px',
                borderRadius: 999,
              }}
            >
              {doneCount}/{list.length} VERIFIED
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 8 : 16 }}>
        {list.map((item, idx) => {
          const p = popSpring(localFrame, fps, 8 + idx * 14, 13, 190);
          const tickProg = smoothStep(localFrame, 12 + idx * 14, 24 + idx * 14, 0, 1);
          const isChecked = tickProg > 0.7;
          const slideX = interpolate(p, [0, 1], [-40, 0]);

          return (
            <div
              key={`${item}-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: compact ? 10 : 20,
                padding: compact ? '10px 14px' : '22px 26px',
                borderRadius: compact ? 14 : 20,
                background: isChecked ? 'rgba(255, 107, 26, 0.08)' : 'rgba(255,255,255,0.03)',
                border: `1.5px solid ${isChecked ? style.accent_color : 'rgba(255,255,255,0.08)'}`,
                transform: `translateX(${slideX}px) scale(${0.92 + 0.08 * p})`,
                opacity: p,
              }}
            >
              <div
                style={{
                  width: compact ? 24 : 44,
                  height: compact ? 24 : 44,
                  borderRadius: compact ? 8 : 13,
                  background: isChecked ? accentGradient(style) : 'rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: isChecked ? `0 0 18px ${style.accent_color}55` : 'none',
                }}
              >
                <svg width={compact ? 14 : 24} height={compact ? 14 : 24} viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 13l4 4L19 7"
                    stroke="#0B0F14"
                    strokeWidth={3.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={30}
                    strokeDashoffset={30 * (1 - tickProg)}
                  />
                </svg>
              </div>
              <div
                style={{
                  fontFamily: getBodyFont(style, item),
                  fontSize: compact ? 13.5 : 29,
                  fontWeight: 600,
                  color: style.text_color,
                  lineHeight: 1.28,
                }}
              >
                {item}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
