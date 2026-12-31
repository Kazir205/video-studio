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

/** 11. PAPER CUTOUT — Crisp multi-plane matte architectural layers with tactile elevation shadows */
export const PaperCutoutEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const tLines = toList(textLines);
  const s1 = popSpring(localFrame, fps, 0, 14, 155);
  const s2 = popSpring(localFrame, fps, 7, 14, 165);
  const s3 = popSpring(localFrame, fps, 14, 13, 175);
  const sway = Math.sin(localFrame * 0.07) * (compact ? 4 : 9);
  const w = compact ? 380 : 840;
  const h = compact ? 225 : 510;

  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      {/* Accent Orange Back Cutout Plane */}
      <div
        style={{
          position: 'absolute',
          inset: compact ? '16px 20px 0 0' : '32px 40px 0 0',
          borderRadius: style.corner_radius,
          background: accentGradient(style),
          transform: `translate(${sway}px, ${-sway * 0.4}px) rotate(-3deg) scale(${s1})`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      />
      {/* Mid Charcoal Cutout Plane */}
      <div
        style={{
          position: 'absolute',
          inset: compact ? '8px 10px 8px 10px' : '16px 20px 16px 20px',
          borderRadius: style.corner_radius,
          background: '#1B232D',
          border: '1px solid rgba(255,255,255,0.12)',
          transform: `translate(${-sway * 0.6}px, ${sway * 0.4}px) rotate(1.8deg) scale(${s2})`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.72)',
        }}
      />
      {/* Foreground Sharp Cutout Subject */}
      <div
        style={{
          ...cardSurface(style),
          position: 'absolute',
          inset: compact ? '0 0 18px 20px' : '0 0 36px 40px',
          padding: compact ? 20 : 48,
          transform: `scale(${s3})`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          boxShadow: '0 34px 80px rgba(0,0,0,0.85)',
        }}
      >
        {number ? (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 11 : 19, letterSpacing: '0.18em', color: style.accent_secondary }}>
            {number}
          </div>
        ) : null}
        {heading ? (
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 56, fontWeight: 800, color: style.text_color, marginTop: 10 }}>
            {heading}
          </div>
        ) : null}
        {tLines[0] && (
          <div style={{ fontFamily: getBodyFont(style, tLines[0]), fontSize: compact ? 12.5 : 26, color: style.muted_color, marginTop: 10 }}>
            {tLines[0]}
          </div>
        )}
      </div>
    </div>
  );
};

/** 12. DOLLY ZOOM — Foreground card holds locked perspective while backdrop grid & depth rings warp */
export const DollyZoomEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  durationFrames,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const tLines = toList(textLines);
  const enter = popSpring(localFrame, fps, 0, 14, 155);
  const progress = smoothStep(localFrame, 0, Math.max(45, durationFrames), 0, 1);
  const bgScale = interpolate(progress, [0, 1], [1.0, 2.05], { easing: Easing.inOut(Easing.sin) });
  const fgCounterScale = interpolate(progress, [0, 1], [1.08, 0.94], { easing: Easing.inOut(Easing.sin) });

  return (
    <div style={{ position: 'relative', width: compact ? 390 : 880, height: compact ? 230 : 540, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: style.corner_radius }}>
      {/* Perspective Shifting Background Field */}
      <div
        style={{
          position: 'absolute',
          inset: -60,
          transform: `scale(${bgScale})`,
          backgroundImage: `radial-gradient(${style.accent_color}55 2px, transparent 2px)`,
          backgroundSize: '36px 36px',
          opacity: 0.45,
        }}
      />
      {[1, 2, 3].map((ring) => (
        <div
          key={ring}
          style={{
            position: 'absolute',
            width: (compact ? 120 : 280) * ring,
            height: (compact ? 120 : 280) * ring,
            borderRadius: 999,
            border: `1.5px solid rgba(255, 107, 26, ${0.35 / ring})`,
            transform: `scale(${bgScale * (0.85 + ring * 0.1)})`,
          }}
        />
      ))}

      {/* Counter-Scaled Locked Foreground Card */}
      <div
        style={{
          ...cardSurface(style),
          position: 'relative',
          zIndex: 5,
          width: compact ? 330 : 720,
          padding: compact ? '20px 24px' : '48px 50px',
          textAlign: 'center',
          transform: `scale(${enter * fgCounterScale})`,
          boxShadow: glowShadow(style, 0.8),
        }}
      >
        {unit ? (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, letterSpacing: '0.2em', color: style.accent_secondary }}>
            {unit}
          </div>
        ) : null}
        {heading ? (
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 26 : 62, fontWeight: 800, color: style.text_color, margin: '10px 0' }}>
            {heading}
          </div>
        ) : null}
        {(number || tLines[0]) ? (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 13 : 24, color: style.accent_color, fontWeight: 700 }}>
            {[number, tLines[0]].filter(Boolean).join(' · ')}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** 13. MAGAZINE COVER — High-contrast editorial tech cover with oversized typography & hairline grid */
export const MagazineCoverEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '',
  number = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const tLines = toList(textLines);
  const enter = popSpring(localFrame, fps, 0, 14, 155);
  const w = compact ? 360 : 820;
  const h = compact ? 265 : 740;

  return (
    <div
      style={{
        ...cardSurface(style),
        width: w,
        height: h,
        padding: compact ? '16px 20px' : '42px 46px',
        transform: `scale(${0.92 + 0.08 * enter})`,
        opacity: enter,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {(subtitle || number) ? (
        <div style={{ borderBottom: `2px solid ${style.accent_color}`, paddingBottom: compact ? 8 : 18, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          {subtitle ? (
            <div style={{ fontFamily: getDisplayFont(style, subtitle), fontSize: compact ? 15 : 36, fontWeight: 800, letterSpacing: '0.1em', color: style.text_color }}>
              {subtitle}
            </div>
          ) : <span />}
          {number ? (
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: style.accent_secondary }}>
              {number}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Giant Translucent Watermark Numeral Behind Cutout Title */}
      {number ? (
        <div
          style={{
            position: 'absolute',
            right: compact ? -8 : -20,
            top: compact ? 42 : 120,
            fontFamily: getDisplayFont(style, number),
            fontSize: compact ? 110 : 320,
            fontWeight: 800,
            lineHeight: 0.85,
            color: style.accent_color,
            opacity: 0.16,
            pointerEvents: 'none',
          }}
        >
          {number}
        </div>
      ) : null}

      {/* Main Cover Headline Block */}
      {heading ? (
        <div style={{ position: 'relative', zIndex: 3, margin: 'auto 0' }}>
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 25 : 70, fontWeight: 800, lineHeight: 0.98, color: style.text_color, textTransform: 'uppercase' }}>
            {heading}
          </div>
        </div>
      ) : null}

      {/* Footer Strip */}
      {tLines[0] ? (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: compact ? 8 : 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: getBodyFont(style, tLines[0]), fontSize: compact ? 11 : 22, color: style.muted_color }}>
            {tLines[0]}
          </span>
        </div>
      ) : null}
    </div>
  );
};

/** 14. LIQUID GLASS — Frosted transparent glass panels, diagonal specular refraction & glow */
export const LiquidGlassEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items);
  const iArr = toList(items);
  const enter = popSpring(localFrame, fps, 0, 14, 150);
  const sweepX = ((localFrame * 9) % 240) - 70;
  const orbFloat = Math.sin(localFrame * 0.08) * (compact ? 12 : 28);

  return (
    <div style={{ position: 'relative', width: compact ? 390 : 880, height: compact ? 225 : 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Glowing Orbs Behind Glass (CPU-free radial gradients) */}
      <div
        style={{
          position: 'absolute',
          width: compact ? 150 : 360,
          height: compact ? 150 : 360,
          borderRadius: 999,
          background: `radial-gradient(circle, ${style.accent_color}88 0%, transparent 70%)`,
          transform: `translate(${compact ? -90 : -210}px, ${orbFloat}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: compact ? 130 : 310,
          height: compact ? 130 : 310,
          borderRadius: 999,
          background: `radial-gradient(circle, ${(style.accent_secondary || '#FF8A3D')}66 0%, transparent 70%)`,
          transform: `translate(${compact ? 95 : 220}px, ${-orbFloat}px)`,
        }}
      />

      {/* Frosted Liquid Glass Surface */}
      <div
        style={{
          position: 'relative',
          width: '92%',
          padding: compact ? '22px 24px' : '50px 52px',
          borderRadius: style.corner_radius,
          background: style.bg_color && parseInt(style.bg_color.slice(1, 3), 16) > 150
            ? 'rgba(255, 255, 255, 0.72)'
            : 'rgba(20, 26, 33, 0.64)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1.5px solid rgba(255,255,255,0.20)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 32px 90px rgba(0,0,0,0.65)',
          transform: `scale(${0.86 + 0.14 * enter})`,
          overflow: 'hidden',
        }}
      >
        {/* Diagonal Refraction Shine */}
        <div
          style={{
            position: 'absolute',
            top: -80,
            bottom: -80,
            width: '36%',
            background: 'linear-gradient(105deg, transparent, rgba(255,255,255,0.16), transparent)',
            transform: `translateX(${sweepX * 4}px) skewX(-18deg)`,
            pointerEvents: 'none',
          }}
        />
        {number ? (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, letterSpacing: '0.2em', color: style.accent_secondary }}>
            {number}
          </div>
        ) : null}
        {heading ? (
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 58, fontWeight: 800, color: style.text_color, marginTop: 10 }}>
            {heading}
          </div>
        ) : null}
        {iArr[0] ? (
          <div style={{ fontFamily: getBodyFont(style, iArr[0]), fontSize: compact ? 12.5 : 26, color: style.muted_color, marginTop: 10 }}>
            {iArr[0]}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** 15. ZOOM THROUGH — Camera dives through a luminous central aperture frame into the nested reveal */
export const ZoomThroughEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const tLines = toList(textLines);
  const dive = smoothStep(localFrame, 0, 38, 0, 1);
  const frameScale = interpolate(dive, [0, 1], [0.85, 3.6]);
  const frameOpacity = interpolate(dive, [0.55, 0.95], [1.0, 0.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const coreSpring = popSpring(localFrame, fps, 10, 14, 155);

  return (
    <div style={{ position: 'relative', width: compact ? 390 : 880, height: compact ? 235 : 540, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {/* Nested Core Content Rising Through Portal */}
      <div
        style={{
          ...cardSurface(style),
          width: compact ? 340 : 780,
          padding: compact ? 20 : 48,
          textAlign: 'center',
          transform: `scale(${interpolate(coreSpring, [0, 1], [0.45, 1.0])})`,
          opacity: coreSpring,
          boxShadow: glowShadow(style, 0.65),
        }}
      >
        {number ? (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, letterSpacing: '0.2em', color: style.accent_secondary }}>
            {number}
          </div>
        ) : null}
        {heading ? (
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 58, fontWeight: 800, color: style.text_color, marginTop: 10 }}>
            {heading}
          </div>
        ) : null}
        {tLines[0] ? (
          <div style={{ fontFamily: getBodyFont(style, tLines[0]), fontSize: compact ? 12 : 26, color: style.muted_color, marginTop: 10 }}>
            {tLines[0]}
          </div>
        ) : null}
      </div>

      {/* Foreground Viewfinder Frame That Camera Passes Through */}
      {frameOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            width: compact ? 220 : 500,
            height: compact ? 145 : 320,
            borderRadius: 28,
            border: `4px solid ${style.accent_color}`,
            boxShadow: glowShadow(style, 0.9),
            transform: `scale(${frameScale})`,
            opacity: frameOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};
