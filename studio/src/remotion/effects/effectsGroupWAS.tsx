import React from 'react';
import { Easing, Img, interpolate } from 'remotion';
import {
  accentGradient,
  cardSurface,
  type EffectComponentProps,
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
  toList,
} from './shared';

const PointerCursor: React.FC<{ x: number; y: number; clickPulse?: number; darkOutline?: boolean }> = ({
  x,
  y,
  clickPulse = 0,
  darkOutline = true,
}) => (
  <svg
    width={40}
    height={40}
    viewBox="0 0 36 36"
    style={{
      position: 'absolute',
      left: `${x}%`,
      top: `${y}%`,
      transform: `translate(-20%, -15%) scale(${1 - clickPulse * 0.16})`,
      pointerEvents: 'none',
      filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.28))',
      zIndex: 12,
    }}
  >
    <path
      d="M7 4 L29 17 L18 20 L23 30 L19 32 L14 22 L7 27 Z"
      fill="#FFFFFF"
      stroke={darkOutline ? '#0F172A' : '#334155'}
      strokeWidth={2.4}
      strokeLinejoin="round"
    />
  </svg>
);

// ─── 1. Infinity Daylight Pastel SaaS & View Switcher ─────────────────────────
export const WasSaasSwitcherEffect: React.FC<EffectComponentProps> = ({
  title,
  items,
  textLines,
  number,
  icon,
  mediaSrc,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Unified Workflow';
  const rows = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 4);
  const displayRows = rows.length ? rows : ['Design System Ready', 'AI Workflow Sync', 'Launch Analytics'];
  const tabs = ['Board', 'Timeline', 'Metrics'];
  const activeTab = Math.min(2, Math.floor(localFrame / Math.max(12, Math.round(fps * 0.85))) % 3);
  const enter = popSpring(localFrame, fps, 0, 14, 180);
  const cursorX = interpolate(localFrame, [8, Math.round(fps * 0.9), Math.round(fps * 1.8)], [24, 50, 74], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const pillPalette = [
    { bg: '#DBEAFE', fg: '#1D4ED8', tag: 'Done' },
    { bg: '#FEF3C7', fg: '#B45309', tag: 'Doing' },
    { bg: '#DCFCE7', fg: '#15803D', tag: 'Live' },
    { bg: '#FCE7F3', fg: '#BE185D', tag: 'High' },
  ];
  const validMedia = isValidMediaAssetUrl(mediaSrc) ? String(mediaSrc).trim() : '';

  return (
    <div
      style={{
        position: 'relative',
        width: compact ? 680 : 900,
        transform: `translateY(${(1 - enter) * 28}px) scale(${0.92 + 0.08 * enter})`,
        opacity: enter,
      }}
    >
      {/* Floating connected integration nodes on top/right */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, padding: '0 8px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px',
            borderRadius: 999,
            background: light ? '#FFFFFF' : style.card_bg,
            border: `1.5px solid ${style.accent_color}44`,
            boxShadow: '0 10px 26px rgba(15,23,42,0.08)',
          }}
        >
          <SceneIcon name={icon || 'layers'} size={18} color={style.accent_color} />
          <span
            style={{
              fontFamily: getMonoFont(style),
              fontSize: compact ? 13 : 15,
              fontWeight: 700,
              color: style.accent_color,
              letterSpacing: '0.06em',
            }}
          >
            {number ? `${number} SYNC` : 'SAAS WORKSPACE'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {['sparkles', 'cpu', 'check-circle-2'].map((ic, i) => {
            const np = popSpring(localFrame, fps, 4 + i * 3, 12, 210);
            return (
              <div
                key={ic}
                style={{
                  width: compact ? 38 : 44,
                  height: compact ? 38 : 44,
                  borderRadius: 999,
                  background: light ? '#FFFFFF' : style.card_bg,
                  border: `1.5px solid ${i === 0 ? style.accent_color : style.accent_secondary}66`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${np}) translateY(${Math.sin(localFrame * 0.08 + i) * 3}px)`,
                  boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
                }}
              >
                <SceneIcon name={ic} size={18} color={i === 0 ? style.accent_color : style.accent_secondary} />
              </div>
            );
          })}
        </div>
      </div>

      {/* macOS SaaS Card */}
      <div
        style={{
          ...cardSurface(style, {
            padding: compact ? 22 : 28,
            background: light ? 'rgba(255,255,255,0.96)' : style.card_bg,
            borderRadius: 28,
            border: `1.5px solid ${light ? 'rgba(139,92,246,0.18)' : style.card_border}`,
            boxShadow: light ? '0 28px 65px rgba(99,102,241,0.16)' : glowShadow(style, 0.5),
          }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 11, height: 11, borderRadius: 99, background: '#FB7185' }} />
            <span style={{ width: 11, height: 11, borderRadius: 99, background: '#FBBF24' }} />
            <span style={{ width: 11, height: 11, borderRadius: 99, background: '#34D399' }} />
          </div>
          <div
            style={{
              fontFamily: getDisplayFont(style, heading),
              fontSize: compact ? 22 : 30,
              fontWeight: 800,
              color: style.text_color,
              lineHeight: hasBangla(heading) ? 1.32 : 1.15,
              textAlign: 'right',
            }}
          >
            {heading}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 18, alignItems: 'stretch' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {displayRows.map((row, idx) => {
              const rp = popSpring(localFrame, fps, 1 + idx * 2, 13, 250);
              const badge = pillPalette[idx % pillPalette.length];
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: compact ? '10px 14px' : '12px 18px',
                    borderRadius: 16,
                    background: light ? '#F8FAFC' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${light ? 'rgba(15,23,42,0.07)' : 'rgba(255,255,255,0.08)'}`,
                    opacity: 0.72 + 0.28 * rp,
                    transform: `translateX(${(1 - rp) * 14}px)`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: getBodyFont(style, row),
                      fontSize: compact ? 18 : 22,
                      fontWeight: 600,
                      color: style.text_color,
                      lineHeight: hasBangla(row) ? 1.35 : 1.25,
                    }}
                  >
                    {row}
                  </span>
                  <span
                    style={{
                      padding: '4px 12px',
                      borderRadius: 999,
                      background: badge.bg,
                      color: badge.fg,
                      fontFamily: getMonoFont(style),
                      fontSize: compact ? 12 : 13,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {badge.tag}
                  </span>
                </div>
              );
            })}
          </div>
          {validMedia && (
            <div style={{ width: compact ? 170 : 220, borderRadius: 18, overflow: 'hidden', border: `1px solid ${style.card_border}`, flexShrink: 0 }}>
              <Img src={validMedia} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
        </div>

        {/* Bottom Interactive View Switcher Bar */}
        <div
          style={{
            position: 'relative',
            marginTop: 18,
            display: 'inline-flex',
            gap: 8,
            padding: 6,
            borderRadius: 999,
            background: light ? '#EEF2FF' : 'rgba(255,255,255,0.07)',
          }}
        >
          {tabs.map((tab, tIdx) => (
            <div
              key={tab}
              style={{
                padding: compact ? '7px 16px' : '9px 22px',
                borderRadius: 999,
                background: activeTab === tIdx ? accentGradient(style) : 'transparent',
                color: activeTab === tIdx ? '#FFFFFF' : style.muted_color,
                fontFamily: getMonoFont(style),
                fontSize: compact ? 13 : 14,
                fontWeight: 700,
              }}
            >
              {tab}
            </div>
          ))}
          <PointerCursor x={cursorX} y={62} darkOutline={light} />
        </div>
      </div>
    </div>
  );
};

// ─── 2. Flike AI Pipeline & Multi-Color Bezier Flow ──────────────────────────
export const WasBezierFlowEffect: React.FC<EffectComponentProps> = ({
  title,
  items,
  textLines,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'AI Pipeline Flow';
  const nodes = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 3);
  const labels = nodes.length ? nodes : ['Ingest', 'Automate', 'Ship'];
  const nodeIcons = [icon || 'database', 'cpu', 'rocket'];
  const enter = popSpring(localFrame, fps, 0, 14, 180);
  const waveDash = interpolate(localFrame, [0, Math.round(fps * 1.1)], [680, 0], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        width: compact ? 680 : 900,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: compact ? 16 : 22,
        opacity: enter,
        transform: `scale(${0.92 + 0.08 * enter})`,
      }}
    >
      <div
        style={{
          padding: '7px 18px',
          borderRadius: 999,
          background: style.accent_color,
          color: '#FFFFFF',
          fontFamily: getMonoFont(style),
          fontSize: compact ? 13 : 15,
          fontWeight: 800,
          letterSpacing: '0.1em',
          boxShadow: glowShadow(style, 0.45),
        }}
      >
        {(microLabel || 'PIPELINE AUTOMATION').toUpperCase()}
      </div>

      <div
        style={{
          fontFamily: getDisplayFont(style, heading),
          fontSize: compact ? 34 : 48,
          fontWeight: 800,
          color: style.text_color,
          textAlign: 'center',
          lineHeight: hasBangla(heading) ? 1.3 : 1.12,
        }}
      >
        {heading}
      </div>

      {/* Multi-color Bezier Wave threading 3 circular medallions */}
      <div style={{ position: 'relative', width: '100%', height: compact ? 165 : 210, display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
        <svg viewBox="0 0 860 190" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
          <defs>
            <linearGradient id="wasBezierGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={style.accent_color} />
              <stop offset="45%" stopColor="#22C55E" />
              <stop offset="75%" stopColor="#FB6B54" />
              <stop offset="100%" stopColor={style.accent_secondary} />
            </linearGradient>
          </defs>
          <path
            d="M 40 95 C 160 20, 260 170, 430 95 C 600 20, 700 170, 820 95"
            fill="none"
            stroke="url(#wasBezierGrad)"
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={900}
            strokeDashoffset={waveDash}
          />
          <path
            d="M 40 112 C 170 42, 265 182, 430 112 C 595 42, 695 182, 820 112"
            fill="none"
            stroke={style.accent_color}
            strokeOpacity={0.22}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </svg>

        {labels.map((lbl, i) => {
          const np = popSpring(localFrame, fps, 6 + i * 5, 11, 200);
          return (
            <div key={i} style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, transform: `scale(${np})` }}>
              <div
                style={{
                  width: compact ? 86 : 112,
                  height: compact ? 86 : 112,
                  borderRadius: 999,
                  background: light ? '#FFFFFF' : style.card_bg,
                  border: `3px solid ${i === 1 ? style.accent_color : style.accent_secondary}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 18px 40px rgba(15,23,42,0.14)',
                }}
              >
                <SceneIcon name={nodeIcons[i % nodeIcons.length]} size={compact ? 34 : 44} color={i === 1 ? style.accent_color : style.accent_secondary} />
              </div>
              <div
                style={{
                  padding: '6px 14px',
                  borderRadius: 12,
                  background: light ? 'rgba(255,255,255,0.92)' : style.card_bg,
                  border: `1px solid ${style.card_border}`,
                  fontFamily: getBodyFont(style, lbl),
                  fontSize: compact ? 16 : 20,
                  fontWeight: 700,
                  color: style.text_color,
                  lineHeight: hasBangla(lbl) ? 1.32 : 1.2,
                }}
              >
                {lbl}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── 3. Showreel Dark Emerald Liquid AI Core ──────────────────────────────────
export const WasLiquidAiCoreEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  unit,
  items,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'AI Core Engine';
  const tags = toList(items).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 13, 175);
  const phase = localFrame * 0.09;
  const sphereSize = compact ? 156 : 208;

  return (
    <div style={{ width: compact ? 660 : 880, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: enter }}>
      {/* Central Matte Sphere + Glowing Sinusoidal AI Threads */}
      <div style={{ position: 'relative', width: '100%', height: compact ? 220 : 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 800 260" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {[0, 1, 2].map((wIdx) => {
            const amp = 28 + wIdx * 16;
            const y0 = 130 + Math.sin(phase + wIdx) * 14;
            return (
              <path
                key={wIdx}
                d={`M 20 ${y0} Q 200 ${130 - amp * Math.cos(phase + wIdx)} 400 130 T 780 ${130 - Math.sin(phase + wIdx) * 14}`}
                fill="none"
                stroke={wIdx === 0 ? style.accent_color : style.accent_secondary}
                strokeWidth={3.5 - wIdx * 0.8}
                strokeOpacity={0.85 - wIdx * 0.22}
              />
            );
          })}
        </svg>

        <div
          style={{
            position: 'relative',
            width: sphereSize,
            height: sphereSize,
            borderRadius: 999,
            background: `radial-gradient(circle at 35% 30%, #1F3B2A 0%, #09130D 68%, #040906 100%)`,
            border: `2px solid ${style.accent_color}88`,
            boxShadow: `0 0 65px ${style.accent_color}66, inset 0 0 36px ${style.accent_color}33`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${1 + Math.sin(phase * 0.8) * 0.035})`,
          }}
        >
          <SceneIcon name={icon || 'brain'} size={compact ? 42 : 56} color={style.accent_color} />
          {number && (
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 26 : 34, fontWeight: 800, color: '#FFFFFF', marginTop: 4 }}>
              {number}
              {unit ? <span style={{ fontSize: 16, color: style.accent_color }}> {unit}</span> : null}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          fontFamily: getDisplayFont(style, heading),
          fontSize: compact ? 34 : 50,
          fontWeight: 800,
          color: style.text_color,
          textAlign: 'center',
          lineHeight: hasBangla(heading) ? 1.32 : 1.1,
        }}
      >
        {heading}
      </div>

      {tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
          {tags.map((t, idx) => (
            <div
              key={idx}
              style={{
                padding: '8px 18px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.06)',
                border: `1px solid ${style.accent_color}55`,
                color: style.text_color,
                fontFamily: getBodyFont(style, t),
                fontSize: compact ? 16 : 20,
                fontWeight: 600,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── 4. Kinetic Bezier Spline Typography & Editorial Bokeh ───────────────────
export const WasKineticSplineEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  textLines,
  items,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines) || 'MOTION STORYTELLING';
  const lines = (toList(textLines).length ? toList(textLines) : toList(items)).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 13, 190);
  const splineSlide = interpolate(localFrame, [0, Math.round(fps * 0.7)], [120, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ position: 'relative', width: compact ? 680 : 920, padding: compact ? 22 : 34, opacity: enter }}>
      <svg viewBox="0 0 900 320" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}>
        <path
          d="M -30 250 C 200 110, 480 280, 930 60"
          fill="none"
          stroke={style.accent_color}
          strokeWidth={4}
          strokeOpacity={0.75}
        />
        <path
          d="M -10 278 C 230 140, 500 305, 920 96"
          fill="none"
          stroke={style.accent_secondary}
          strokeWidth={2}
          strokeOpacity={0.35}
        />
        <circle cx={780} cy={92} r={10} fill={style.accent_color} />
      </svg>

      <div style={{ position: 'relative', zIndex: 2, transform: `translateX(${splineSlide.toFixed(1)}px)` }}>
        {number && (
          <div
            style={{
              display: 'inline-block',
              padding: '6px 18px',
              borderRadius: 999,
              background: accentGradient(style),
              color: light ? '#FFFFFF' : '#0B0F14',
              fontFamily: getMonoFont(style),
              fontSize: compact ? 18 : 22,
              fontWeight: 800,
              marginBottom: 14,
            }}
          >
            {number}
          </div>
        )}
        <div
          style={{
            fontFamily: getDisplayFont(style, heading),
            fontSize: compact ? 42 : 64,
            fontWeight: 900,
            letterSpacing: hasBangla(heading) ? '0em' : '-0.03em',
            lineHeight: hasBangla(heading) ? 1.28 : 1.03,
            color: style.text_color,
          }}
        >
          {heading}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 18 }}>
          {lines.map((ln, idx) => {
            const p = popSpring(localFrame, fps, 6 + idx * 5, 13, 190);
            return (
              <div
                key={idx}
                style={{
                  fontFamily: getBodyFont(style, ln),
                  fontSize: compact ? 20 : 28,
                  fontWeight: 600,
                  color: style.muted_color,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 14}px)`,
                  lineHeight: hasBangla(ln) ? 1.35 : 1.25,
                }}
              >
                {ln}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ─── 5. 3D Studio Orbital Ribbon Carousel ────────────────────────────────────
export const WasOrbitalRibbonsEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  items,
  icon,
  mediaSrc,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items) || 'Creative Showcase';
  const tags = toList(items).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const rotDeg = Math.sin(localFrame * 0.04) * 6;
  const validMedia = isValidMediaAssetUrl(mediaSrc) ? String(mediaSrc).trim() : '';

  return (
    <div style={{ position: 'relative', width: compact ? 660 : 880, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: enter }}>
      {/* Multi-color curved 3D orbital ribbons */}
      <svg
        viewBox="0 0 880 420"
        style={{
          position: 'absolute',
          inset: '-10% -6%',
          width: '112%',
          height: '120%',
          transform: `rotate(${rotDeg.toFixed(2)}deg)`,
          pointerEvents: 'none',
        }}
      >
        <ellipse cx="440" cy="210" rx="390" ry="125" fill="none" stroke="#D96B52" strokeWidth="18" strokeOpacity="0.82" transform="rotate(-14 440 210)" />
        <ellipse cx="440" cy="210" rx="370" ry="118" fill="none" stroke="#EBB562" strokeWidth="14" strokeOpacity="0.78" transform="rotate(10 440 210)" />
        <ellipse cx="440" cy="210" rx="355" ry="105" fill="none" stroke="#2E6FD9" strokeWidth="10" strokeOpacity="0.75" transform="rotate(-4 440 210)" />
      </svg>

      <div
        style={{
          ...cardSurface(style, {
            position: 'relative',
            zIndex: 2,
            width: compact ? 500 : 660,
            padding: compact ? 24 : 34,
            background: light ? 'rgba(255,255,255,0.96)' : style.card_bg,
            borderRadius: 30,
            textAlign: 'center',
            transform: `scale(${0.9 + 0.1 * enter})`,
          }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10 }}>
          <SceneIcon name={icon || 'sparkles'} size={24} color={style.accent_color} />
          {number && (
            <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 22 : 28, fontWeight: 900, color: style.accent_color }}>
              {number}
            </span>
          )}
        </div>
        {validMedia && (
          <div style={{ width: '100%', height: compact ? 150 : 210, borderRadius: 18, overflow: 'hidden', marginBottom: 14 }}>
            <Img src={validMedia} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
        <div
          style={{
            fontFamily: getDisplayFont(style, heading),
            fontSize: compact ? 30 : 42,
            fontWeight: 800,
            color: style.text_color,
            lineHeight: hasBangla(heading) ? 1.32 : 1.12,
          }}
        >
          {heading}
        </div>
        {tags.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
            {tags.map((t, idx) => (
              <span
                key={idx}
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: light ? '#F1F5F9' : 'rgba(255,255,255,0.08)',
                  color: style.text_color,
                  fontFamily: getBodyFont(style, t),
                  fontSize: compact ? 15 : 18,
                  fontWeight: 600,
                }}
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── 6. Midnight Radar Target + 3D Dark CRM Donut Card ───────────────────────
export const WasRadarCrmEffect: React.FC<EffectComponentProps> = ({
  title,
  items,
  chartData,
  chartLabels,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'CRM Command Deck';
  const kpis = chartData && chartData.length >= 3 ? chartData.slice(0, 3) : [88, 74, 93];
  const kpiNames = chartLabels && chartLabels.length >= 3 ? chartLabels.slice(0, 3) : ['Pipeline', 'Close Rate', 'Retention'];
  const kpiColors = ['#22C55E', '#FBBF24', '#FB7185'];
  const clickZoom = popSpring(localFrame, fps, 6, 13, 170);
  const ry = interpolate(clickZoom, [0, 1], [14, -4]);
  const rx = interpolate(clickZoom, [0, 1], [8, 2]);
  const rows = toList(items).slice(0, 2);

  return (
    <div style={{ position: 'relative', width: compact ? 670 : 880, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Radar concentric rings backdrop */}
      <svg viewBox="0 0 420 180" style={{ position: 'absolute', top: -48, width: compact ? 320 : 420, opacity: 0.72, pointerEvents: 'none' }}>
        {[34, 58, 84, 114].map((r, i) => (
          <circle
            key={r}
            cx={210}
            cy={90}
            r={r + ((localFrame * 1.4 + i * 8) % 14)}
            fill="none"
            stroke="#1F51FF"
            strokeOpacity={0.65 - i * 0.14}
            strokeWidth={2}
          />
        ))}
      </svg>

      {/* 3D Tilted Dark CRM Deck */}
      <div
        style={{
          width: '100%',
          background: '#12151C',
          border: '1.5px solid rgba(59,130,246,0.34)',
          borderRadius: 28,
          padding: compact ? 22 : 30,
          boxShadow: '0 28px 75px rgba(31,81,255,0.28)',
          transform: `perspective(1200px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${(0.84 + 0.16 * clickZoom).toFixed(4)})`,
          opacity: clickZoom,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 99, background: 'linear-gradient(135deg,#1F51FF,#60A5FA)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <SceneIcon name={icon || 'target'} size={22} color="#FFFFFF" />
            </div>
            <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 32, fontWeight: 800, color: '#F8FAFC', lineHeight: hasBangla(heading) ? 1.3 : 1.15 }}>
              {heading}
            </div>
          </div>
          <div style={{ padding: '7px 16px', borderRadius: 999, background: '#1F51FF', color: '#FFFFFF', fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800 }}>
            + NEW DEAL
          </div>
        </div>

        {/* 3 Animated Circular Donut Gauges */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: compact ? 12 : 18 }}>
          {kpis.map((val, idx) => {
            const pct = Math.max(5, Math.min(100, val));
            const prog = popSpring(localFrame, fps, 10 + idx * 4, 15, 160);
            const circ = 2 * Math.PI * 36;
            const offset = circ * (1 - (pct / 100) * prog);
            return (
              <div
                key={idx}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: 20,
                  padding: compact ? 14 : 18,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <svg width={90} height={90} viewBox="0 0 90 90">
                  <circle cx={45} cy={45} r={36} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={8} />
                  <circle
                    cx={45}
                    cy={45}
                    r={36}
                    fill="none"
                    stroke={kpiColors[idx % kpiColors.length]}
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={offset}
                    transform="rotate(-90 45 45)"
                  />
                  <text x="45" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="800" fontFamily={getMonoFont(style)}>
                    {Math.round(pct * prog)}%
                  </text>
                </svg>
                <div style={{ fontFamily: getBodyFont(style, kpiNames[idx]), fontSize: compact ? 14 : 16, fontWeight: 600, color: '#CBD5E1', marginTop: 4 }}>
                  {kpiNames[idx]}
                </div>
              </div>
            );
          })}
        </div>

        {rows.length > 0 && (
          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            {rows.map((r, i) => (
              <span key={i} style={{ padding: '6px 14px', borderRadius: 10, background: 'rgba(31,81,255,0.18)', color: '#93C5FD', fontFamily: getBodyFont(style, r), fontSize: 15, fontWeight: 600 }}>
                {r}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── 7. Pastel Lavender-Blush Orbital Convergence ─────────────────────────────
export const WasPastelOrbitEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  items,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'Signal Convergence';
  const tags = (toList(items).length ? toList(items) : ['Feedback', 'Voice', 'Trends', 'Insight']).slice(0, 4);
  const discColors = ['#E15A52', '#E69F4E', '#6C5CE7', '#00B894'];
  const icons = [icon || 'sparkles', 'mic', 'trending-up', 'layers'];
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const angleBase = localFrame * 0.025;

  return (
    <div style={{ position: 'relative', width: compact ? 660 : 880, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: enter }}>
      <div style={{ position: 'relative', width: compact ? 360 : 460, height: compact ? 270 : 340, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 460 340" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <ellipse cx={230} cy={170} rx={175} ry={125} fill="none" stroke="#6C5CE7" strokeOpacity={0.35} strokeWidth={2.5} strokeDasharray="8 8" />
          <path d="M 30 90 Q 140 160 230 170" fill="none" stroke="#E15A52" strokeOpacity={0.35} strokeWidth={3} />
          <path d="M 430 90 Q 320 160 230 170" fill="none" stroke="#E69F4E" strokeOpacity={0.35} strokeWidth={3} />
          <path d="M 45 260 Q 145 185 230 170" fill="none" stroke="#6C5CE7" strokeOpacity={0.35} strokeWidth={3} />
        </svg>

        {tags.map((tag, idx) => {
          const theta = angleBase + (idx * Math.PI * 2) / tags.length;
          const x = Math.cos(theta) * (compact ? 140 : 175);
          const y = Math.sin(theta) * (compact ? 94 : 118);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 13px',
                borderRadius: 999,
                background: '#FFFFFF',
                boxShadow: '0 12px 26px rgba(108,92,231,0.16)',
                border: `1.5px solid ${discColors[idx % discColors.length]}44`,
                zIndex: 3,
              }}
            >
              <div style={{ width: 28, height: 28, borderRadius: 99, background: discColors[idx % discColors.length], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <SceneIcon name={icons[idx % icons.length]} size={15} color="#FFFFFF" />
              </div>
              <span style={{ fontFamily: getBodyFont(style, tag), fontSize: 14, fontWeight: 700, color: '#1E1B4B' }}>{tag}</span>
            </div>
          );
        })}

        <div
          style={{
            width: compact ? 130 : 164,
            height: compact ? 130 : 164,
            borderRadius: 999,
            background: '#FFFFFF',
            border: '4px solid #7B2A7F',
            boxShadow: '0 16px 40px rgba(123,42,127,0.22)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 4,
          }}
        >
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 28 : 38, fontWeight: 900, color: '#7B2A7F' }}>{number || 'AI'}</div>
        </div>
      </div>

      <div
        style={{
          fontFamily: getDisplayFont(style, heading),
          fontSize: compact ? 32 : 44,
          fontWeight: 800,
          color: style.text_color,
          textAlign: 'center',
          lineHeight: hasBangla(heading) ? 1.32 : 1.12,
        }}
      >
        {heading}
      </div>
    </div>
  );
};

// ─── 8. Dark Teal & Lime Fintech Orbit ───────────────────────────────────────
export const WasFintechOrbitEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  unit,
  items,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'Capital Velocity';
  const bullets = toList(items).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 14, 180);
  const parsed = parseNumericMetric(number);
  const animVal = parsed ? `${parsed.prefix}${(parsed.value * enter).toFixed(parsed.decimals)}${parsed.suffix}` : number || '10X';

  return (
    <div style={{ position: 'relative', width: compact ? 670 : 880, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: enter }}>
      <div style={{ position: 'relative', width: compact ? 240 : 300, height: compact ? 200 : 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 300 240" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <circle cx={150} cy={120} r={108} fill="none" stroke="#9EFF4D" strokeOpacity={0.28} strokeWidth={2} />
          <circle cx={150} cy={120} r={80} fill="none" stroke="#2DD4BF" strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="6 6" />
          <text x={36} y={64} fill="#9EFF4D" fillOpacity={0.14} fontSize={42} fontWeight={900}>$</text>
          <text x={242} y={196} fill="#9EFF4D" fillOpacity={0.14} fontSize={42} fontWeight={900}>$</text>
        </svg>

        <div
          style={{
            width: compact ? 150 : 192,
            height: compact ? 150 : 192,
            borderRadius: 999,
            background: 'radial-gradient(circle at 35% 30%, #B8FF6E 0%, #9EFF4D 58%, #3F6212 100%)',
            boxShadow: '0 0 65px rgba(158,255,77,0.45)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#07140E',
          }}
        >
          <SceneIcon name={icon || 'wallet'} size={compact ? 26 : 32} color="#07140E" />
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 34 : 46, fontWeight: 900, lineHeight: 1.05 }}>{animVal}</div>
          {unit && <div style={{ fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800, textTransform: 'uppercase' }}>{unit}</div>}
        </div>
      </div>

      <div
        style={{
          fontFamily: getDisplayFont(style, heading),
          fontSize: compact ? 34 : 48,
          fontWeight: 900,
          color: '#F8FAFC',
          textAlign: 'center',
          textTransform: hasBangla(heading) ? 'none' : 'uppercase',
          letterSpacing: hasBangla(heading) ? '0em' : '0.02em',
          lineHeight: hasBangla(heading) ? 1.32 : 1.1,
        }}
      >
        {heading}
      </div>

      {bullets.length > 0 && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                padding: '7px 16px',
                borderRadius: 12,
                background: 'rgba(158,255,77,0.12)',
                border: '1px solid rgba(158,255,77,0.4)',
                color: '#ECFCCB',
                fontFamily: getBodyFont(style, b),
                fontSize: compact ? 15 : 19,
                fontWeight: 600,
              }}
            >
              {b}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── 9. Neutral Contrast Bento Analytics (UpSend & Membrain BI) ─────────────
export const WasBentoAnalyticsEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  items,
  chartData,
  chartLabels,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items) || 'Real-Time Analytics';
  const vals = chartData && chartData.length >= 2 ? chartData.slice(0, 6) : [28, 42, 39, 64, 78, 94];
  const lbls = chartLabels && chartLabels.length >= 2 ? chartLabels.slice(0, 6) : ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];
  const maxVal = Math.max(1, ...vals);
  const points = vals
    .map((v, idx) => {
      const px = 16 + (idx / Math.max(1, vals.length - 1)) * 288;
      const py = 112 - (v / maxVal) * 86;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');
  const pctNum = parseNumericMetric(number)?.value ?? vals[vals.length - 1];
  const pctClamped = Math.min(100, Math.max(8, pctNum));
  const prog = popSpring(localFrame, fps, 2, 14, 170);
  const circ = 2 * Math.PI * 34;
  const rows = toList(items).slice(0, 3);

  return (
    <div style={{ width: compact ? 680 : 900, display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: compact ? 14 : 20, opacity: prog }}>
      {/* Contrast Light/Dark Line Chart Tile */}
      <div
        style={{
          ...cardSurface(style, {
            padding: compact ? 18 : 24,
            background: light ? '#FFFFFF' : '#121822',
            borderRadius: 24,
          }),
        }}
      >
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 28, fontWeight: 800, color: style.text_color, marginBottom: 10, lineHeight: hasBangla(heading) ? 1.3 : 1.15 }}>
          {heading}
        </div>
        <svg viewBox="0 0 320 135" style={{ width: '100%', height: compact ? 115 : 145 }}>
          <polyline fill="none" stroke={style.accent_color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" points={points} />
          {vals.map((v, idx) => {
            const px = 16 + (idx / Math.max(1, vals.length - 1)) * 288;
            const py = 112 - (v / maxVal) * 86;
            return (
              <g key={idx}>
                <circle cx={px} cy={py} r={5.5} fill={style.accent_secondary} stroke="#FFFFFF" strokeWidth={2} />
                <text x={px} y={130} textAnchor="middle" fill={style.muted_color} fontSize="11" fontFamily={getMonoFont(style)}>
                  {lbls[idx] || ''}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* High-Contrast Dark Donut + Insights Tile */}
      <div
        style={{
          background: '#0F141D',
          borderRadius: 24,
          padding: compact ? 18 : 24,
          border: `1.5px solid ${style.accent_color}55`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#F8FAFC',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <svg width={88} height={88} viewBox="0 0 88 88">
            <circle cx={44} cy={44} r={34} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={8} />
            <circle
              cx={44}
              cy={44}
              r={34}
              fill="none"
              stroke="#14B8A6"
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - (pctClamped / 100) * prog)}
              transform="rotate(-90 44 44)"
            />
            <text x="44" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="900" fontFamily={getMonoFont(style)}>
              {number || `${Math.round(pctClamped)}%`}
            </text>
          </svg>
          <div>
            <div style={{ fontFamily: getMonoFont(style), fontSize: 12, color: '#5EEAD4', fontWeight: 700 }}>LIVE SCORE</div>
            <div style={{ fontFamily: getBodyFont(style), fontSize: compact ? 16 : 19, fontWeight: 700 }}>KPI Velocity</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
          {(rows.length ? rows : ['Fast onboarding', 'Live trend signal']).map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: getBodyFont(style, r), fontSize: compact ? 14 : 16, color: '#CBD5E1' }}>
              <span style={{ width: 7, height: 7, borderRadius: 99, background: '#FB6B54', flexShrink: 0 }} />
              <span>{r}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── 10. Frosted Glassmorphism Photo/Receipt Card (Blessedroot) ───────────────
export const WasGlassReceiptEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  items,
  textLines,
  icon,
  mediaSrc,
  sourceNote,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Verified Summary';
  const rows = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 180);
  const validMedia = isValidMediaAssetUrl(mediaSrc) ? String(mediaSrc).trim() : '';

  return (
    <div style={{ position: 'relative', width: compact ? 670 : 880, borderRadius: 30, overflow: 'hidden', opacity: enter, transform: `scale(${0.92 + 0.08 * enter})` }}>
      {validMedia ? (
        <Img src={validMedia} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.45) blur(3px)' }} />
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(135deg, ${style.accent_color}38 0%, #0F172A 60%, ${style.accent_secondary}33 100%)`,
          }}
        />
      )}

      <div
        style={{
          position: 'relative',
          margin: compact ? 14 : 20,
          padding: compact ? 22 : 30,
          borderRadius: 24,
          background: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1.5px solid rgba(255,255,255,0.22)',
          color: '#F8FAFC',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: `${style.accent_color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <SceneIcon name={icon || 'file-check-2'} size={20} color={style.accent_color} />
            </div>
            <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 32, fontWeight: 800, lineHeight: hasBangla(heading) ? 1.3 : 1.15 }}>
              {heading}
            </div>
          </div>
          {number && (
            <div style={{ padding: '6px 14px', borderRadius: 999, background: '#FB6B54', color: '#FFFFFF', fontFamily: getMonoFont(style), fontSize: compact ? 18 : 22, fontWeight: 900 }}>
              {number}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(rows.length ? rows : ['Transparent breakdown', 'Zero hidden steps', 'Instant verification']).map((r, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 14px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <SceneIcon name="check-circle-2" size={18} color="#4ADE80" />
              <span style={{ fontFamily: getBodyFont(style, r), fontSize: compact ? 17 : 21, fontWeight: 600, lineHeight: hasBangla(r) ? 1.34 : 1.24 }}>{r}</span>
            </div>
          ))}
        </div>

        {sourceNote && (
          <div style={{ marginTop: 12, fontFamily: getMonoFont(style), fontSize: 12, color: '#94A3B8', textAlign: 'right' }}>
            {sourceNote}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── 11. AISeeKing Crimson Paper & Code Benchmark (youtube.com/watch?v=1J_l1a_elLg) ───
export const RefCodeBenchmarkEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  unit,
  items,
  textLines,
  chartData,
  chartLabels,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Cached Test Execution';
  const codeLines = toList(textLines).length
    ? toList(textLines).slice(0, 4)
    : ['$ blood test', 'ok listed=0 picked=1 passed=1', 'cached=1 · zero rebuild', 'Elapsed: 7 ms'];
  const bullets = toList(items).slice(0, 3);
  const vals = chartData && chartData.length >= 2 ? chartData.slice(0, 4) : [3120, 7];
  const lbls = chartLabels && chartLabels.length >= 2 ? chartLabels.slice(0, 4) : ['Cold Run', 'Blood Cached'];
  const enter = popSpring(localFrame, fps, 0, 14, 180);
  const dialProg = popSpring(localFrame, fps, 4, 14, 140);
  const circ = 2 * Math.PI * 44;
  const accent = style.accent_color || '#E11D48';

  return (
    <div
      style={{
        width: compact ? 680 : 940,
        display: 'grid',
        gridTemplateColumns: '1.15fr 0.85fr',
        gap: compact ? 14 : 22,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 24}px) scale(${0.94 + 0.06 * enter})`,
      }}
    >
      {/* Clean Porcelain White macOS Terminal / Code Card */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 24,
          padding: compact ? 18 : 26,
          border: `1.5px solid ${accent}24`,
          boxShadow: '0 22px 54px rgba(15,23,42,0.10)',
          color: '#111827',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: '#EF4444' }} />
            <span style={{ width: 10, height: 10, borderRadius: 99, background: '#F59E0B' }} />
            <span style={{ width: 10, height: 10, borderRadius: 99, background: '#10B981' }} />
          </div>
          <span style={{ fontFamily: getMonoFont(style), fontSize: 11.5, fontWeight: 700, color: accent, letterSpacing: '0.06em' }}>
            {microLabel || 'BENCHMARK'}
          </span>
        </div>

        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 28, fontWeight: 800, color: '#111827', lineHeight: hasBangla(heading) ? 1.3 : 1.15 }}>
          {heading}
        </div>

        <div
          style={{
            background: '#FFF5F6',
            border: `1px solid ${accent}26`,
            borderRadius: 14,
            padding: compact ? 12 : 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {codeLines.map((ln, idx) => {
            const p = popSpring(localFrame, fps, 2 + idx * 2, 13, 210);
            const isCmd = ln.trim().startsWith('$') || idx === 0;
            return (
              <div
                key={idx}
                style={{
                  fontFamily: hasBangla(ln) ? getBodyFont(style, ln) : getMonoFont(style),
                  fontSize: compact ? 13 : 15,
                  fontWeight: isCmd ? 700 : 500,
                  color: isCmd ? accent : '#334155',
                  opacity: p,
                  transform: `translateX(${(1 - p) * 10}px)`,
                }}
              >
                {ln}
              </div>
            );
          })}
        </div>

        {bullets.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
            {bullets.map((b, i) => (
              <span
                key={i}
                style={{
                  padding: '5px 11px',
                  borderRadius: 999,
                  background: '#FFE4E6',
                  color: '#9F1239',
                  fontFamily: getBodyFont(style, b),
                  fontSize: compact ? 12 : 13.5,
                  fontWeight: 700,
                }}
              >
                {b}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Crimson Radial Speed Ring & Comparison Bars */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 24,
          padding: compact ? 18 : 26,
          border: `1.5px solid ${accent}24`,
          boxShadow: '0 22px 54px rgba(225,29,72,0.12)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ position: 'relative', width: 124, height: 124, display: 'grid', placeItems: 'center' }}>
          <svg width={124} height={124} viewBox="0 0 124 124" style={{ position: 'absolute', inset: 0 }}>
            <circle cx={62} cy={62} r={50} fill="none" stroke="#FFE4E6" strokeWidth={9} />
            <circle
              cx={62}
              cy={62}
              r={50}
              fill="none"
              stroke={accent}
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 50}
              strokeDashoffset={(2 * Math.PI * 50) * (1 - 0.88 * dialProg)}
              transform="rotate(-90 62 62)"
            />
          </svg>
          <div style={{ textAlign: 'center', maxWidth: 80, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <SceneIcon name={icon || 'zap'} size={18} color={accent} />
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 20 : 24, fontWeight: 900, color: '#111827', lineHeight: 1.05 }}>
              {number || '7 ms'}
            </div>
            {unit && <div style={{ fontSize: 8.5, fontWeight: 800, color: '#64748B', lineHeight: 1.1 }}>{unit}</div>}
          </div>
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 9 }}>
          {vals.map((v, idx) => {
            const maxV = Math.max(1, ...vals);
            const pct = Math.max(8, Math.round((v / maxV) * 100));
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 700, color: '#1E293B' }}>
                  <span>{lbls[idx] || `Metric ${idx + 1}`}</span>
                  <span style={{ color: idx === vals.length - 1 ? accent : '#64748B' }}>{v}</span>
                </div>
                <div style={{ height: 9, borderRadius: 99, background: '#F1F5F9', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct * dialProg}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: idx === vals.length - 1 ? accent : '#94A3B8',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ─── 12. The Next Shore Dark Countdown Constellation (youtube.com/watch?v=R_H8tesIhPE&t=61s) ───
export const RefCountdownConstellationEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  unit,
  items,
  chartData,
  sourceNote,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'Breakthrough Milestone';
  const bullets = toList(items).slice(0, 3);
  const vals = chartData && chartData.length >= 2 ? chartData.slice(0, 6) : [12, 22, 40, 75, 140, 260];
  const enter = popSpring(localFrame, fps, 0, 14, 170);
  const curveProg = popSpring(localFrame, fps, 3, 14, 130);
  const pink = style.accent_color || '#F43F5E';
  const cyan = style.accent_secondary || '#38BDF8';
  const maxVal = Math.max(1, ...vals);

  const pts = vals
    .map((v, i) => {
      const px = 20 + (i / Math.max(1, vals.length - 1)) * 280;
      const py = 128 - (v / maxVal) * 102;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div
      style={{
        width: compact ? 680 : 940,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: compact ? 14 : 20,
        opacity: enter,
        transform: `scale(${0.93 + 0.07 * enter})`,
      }}
    >
      {/* Top Countdown Step Strip (10 .. 1 style from The Next Shore) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
        {['10', '9', '8', '7', '6', '5', '4', '3', '2', '1'].map((n) => {
          const numStr = String(number || '').trim();
          const isCur = numStr
            ? numStr === n || new RegExp(`(?:^|\\D)${n}(?:\\D|$)`).test(numStr)
            : n === '10';
          return (
            <span
              key={n}
              style={{
                width: compact ? 24 : 28,
                height: compact ? 24 : 28,
                borderRadius: 7,
                display: 'grid',
                placeItems: 'center',
                fontFamily: getMonoFont(style),
                fontSize: compact ? 11 : 12.5,
                fontWeight: 800,
                background: isCur ? pink : 'rgba(255,255,255,0.08)',
                color: isCur ? '#FFFFFF' : '#94A3B8',
                boxShadow: isCur ? `0 0 18px ${pink}99` : 'none',
                border: `1px solid ${isCur ? pink : 'rgba(255,255,255,0.14)'}`,
              }}
            >
              {n}
            </span>
          );
        })}
      </div>

      {/* Main Split Documentary Deck: Glowing Exponential Curve + Headline Cutout */}
      <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: compact ? 14 : 22, alignItems: 'stretch' }}>
        {/* Glowing Exponential Breakthrough Graph */}
        <div
          style={{
            background: 'rgba(13, 19, 38, 0.86)',
            borderRadius: 22,
            padding: compact ? 16 : 24,
            border: `1.5px solid ${cyan}44`,
            boxShadow: `0 0 42px ${pink}22`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: cyan, letterSpacing: '0.12em' }}>
              {unit || 'MILESTONE CURVE'}
            </span>
            <SceneIcon name={icon || 'sparkles'} size={18} color="#FACC15" />
          </div>

          <svg viewBox="0 0 320 148" style={{ width: '100%', height: compact ? 120 : 152 }}>
            <defs>
              <linearGradient id="nsCurveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={pink} />
                <stop offset="100%" stopColor="#FACC15" />
              </linearGradient>
            </defs>
            {[35, 70, 105].map((y) => (
              <line key={y} x1={16} y1={y} x2={304} y2={y} stroke="rgba(148,163,184,0.14)" strokeWidth={1} />
            ))}
            <polyline
              fill="none"
              stroke="url(#nsCurveGrad)"
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              points={pts}
              strokeDasharray={520}
              strokeDashoffset={520 * (1 - curveProg)}
            />
            {vals.map((v, i) => {
              const px = 20 + (i / Math.max(1, vals.length - 1)) * 280;
              const py = 128 - (v / maxVal) * 102;
              const isLast = i === vals.length - 1;
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={isLast ? 7 : 4}
                  fill={isLast ? '#FACC15' : cyan}
                  opacity={curveProg}
                />
              );
            })}
          </svg>
        </div>

        {/* High-Contrast Documentary Headline + Paper Cutout */}
        <div
          style={{
            background: 'rgba(13, 19, 38, 0.88)',
            borderRadius: 22,
            padding: compact ? 18 : 24,
            border: `1.5px solid ${pink}44`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 38 : 52, fontWeight: 900, color: '#FFFFFF', textShadow: `0 0 26px ${pink}88`, lineHeight: 1 }}>
              {number || '#10'}
            </span>
            <span style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 28, fontWeight: 900, color: '#F8FAFC', textTransform: hasBangla(heading) ? 'none' : 'uppercase', lineHeight: hasBangla(heading) ? 1.3 : 1.12 }}>
              {heading}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(bullets.length ? bullets : ['Breakthrough verified', 'Exponential research velocity']).map((b, i) => (
              <div
                key={i}
                style={{
                  background: i === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.08)',
                  color: i === 0 ? '#0F172A' : '#E2E8F0',
                  borderRadius: 12,
                  padding: '8px 13px',
                  fontFamily: getBodyFont(style, b),
                  fontSize: compact ? 14 : 16.5,
                  fontWeight: i === 0 ? 800 : 600,
                  borderLeft: `4px solid ${i === 0 ? pink : cyan}`,
                }}
              >
                {b}
              </div>
            ))}
          </div>

          {sourceNote && (
            <div style={{ fontFamily: getMonoFont(style), fontSize: 11.5, color: cyan, letterSpacing: '0.04em' }}>
              {sourceNote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
