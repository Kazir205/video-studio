import React from 'react';
import { Easing, interpolate } from 'remotion';
import {
  type EffectComponentProps,
  getBodyFont,
  getDisplayFont,
  getMonoFont,
  hasBangla,
  popSpring,
  resolveHeading,
  SceneIcon,
  toList,
} from './shared';

// ─── Cute Pixar-Style 3D Vector Characters (SVG Radial Shading) ─────────────
const MentorCharacter3D: React.FC<{ bounce: number; blink: boolean; gestureWave: number }> = ({
  bounce,
  blink,
  gestureWave,
}) => (
  <svg
    viewBox="0 0 180 230"
    style={{
      width: 175,
      height: 220,
      transform: `translateY(${bounce.toFixed(1)}px)`,
      filter: 'drop-shadow(0 16px 26px rgba(15,23,42,0.35))',
    }}
  >
    <defs>
      <radialGradient id="skinWarm" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FFE1C4" />
        <stop offset="65%" stopColor="#F1B78B" />
        <stop offset="100%" stopColor="#C98253" />
      </radialGradient>
      <radialGradient id="robeBlue" cx="35%" cy="25%" r="75%">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="70%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </radialGradient>
      <radialGradient id="capWhite" cx="40%" cy="25%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </radialGradient>
    </defs>
    {/* Body / Tunic */}
    <path d="M 38 220 C 38 158, 56 140, 90 140 C 124 140, 142 158, 142 220 Z" fill="url(#robeBlue)" />
    {/* Pointing / Explaining Arm */}
    <g transform={`rotate(${gestureWave.toFixed(1)} 128 164)`}>
      <path d="M 122 158 Q 156 142 162 124" stroke="#2563EB" strokeWidth={20} strokeLinecap="round" fill="none" />
      <circle cx={162} cy={121} r={11} fill="url(#skinWarm)" />
    </g>
    {/* Neck & Head */}
    <rect x="78" y="122" width="24" height="22" rx="10" fill="#D9986B" />
    <ellipse cx="90" cy="84" rx="44" ry="48" fill="url(#skinWarm)" />
    {/* Kufi / Cap */}
    <path d="M 48 64 C 48 30, 132 30, 132 64 Z" fill="url(#capWhite)" />
    <ellipse cx="90" cy="64" rx="42" ry="6" fill="#E2E8F0" />
    {/* Expressive Brows & Eyes */}
    <path d="M 64 73 Q 74 68 82 73" stroke="#E2E8F0" strokeWidth={4.5} strokeLinecap="round" fill="none" />
    <path d="M 98 73 Q 106 68 116 73" stroke="#E2E8F0" strokeWidth={4.5} strokeLinecap="round" fill="none" />
    {blink ? (
      <>
        <line x1="67" y1="84" x2="80" y2="84" stroke="#1E293B" strokeWidth={3.5} strokeLinecap="round" />
        <line x1="100" y1="84" x2="113" y2="84" stroke="#1E293B" strokeWidth={3.5} strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="74" cy="84" r="7.5" fill="#FFFFFF" />
        <circle cx="75.5" cy="84" r="4.2" fill="#0F172A" />
        <circle cx="76.5" cy="82.5" r="1.5" fill="#FFFFFF" />
        <circle cx="106" cy="84" r="7.5" fill="#FFFFFF" />
        <circle cx="107.5" cy="84" r="4.2" fill="#0F172A" />
        <circle cx="108.5" cy="82.5" r="1.5" fill="#FFFFFF" />
      </>
    )}
    {/* Glasses */}
    <circle cx="74" cy="84" r="12" fill="none" stroke="#FACC15" strokeWidth={2.5} />
    <circle cx="106" cy="84" r="12" fill="none" stroke="#FACC15" strokeWidth={2.5} />
    <line x1="86" y1="84" x2="94" y2="84" stroke="#FACC15" strokeWidth={2.5} />
    {/* White Rounded Beard */}
    <path d="M 52 98 C 52 142, 128 142, 128 98 C 118 112, 62 112, 52 98 Z" fill="#F8FAFC" />
    <path d="M 81 104 Q 90 112 99 104" stroke="#0F172A" strokeWidth={3} strokeLinecap="round" fill="none" />
  </svg>
);

const CuriousYouth3D: React.FC<{ bounce: number; blink: boolean; tilt: number }> = ({ bounce, blink, tilt }) => (
  <svg
    viewBox="0 0 180 230"
    style={{
      width: 170,
      height: 215,
      transform: `translateY(${bounce.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`,
      filter: 'drop-shadow(0 16px 26px rgba(15,23,42,0.35))',
    }}
  >
    <defs>
      <radialGradient id="skinYouth" cx="40%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FFE6CE" />
        <stop offset="70%" stopColor="#F2BC92" />
        <stop offset="100%" stopColor="#C98354" />
      </radialGradient>
      <radialGradient id="hoodieOrange" cx="35%" cy="25%" r="78%">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="65%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#9A3412" />
      </radialGradient>
    </defs>
    <path d="M 42 220 C 42 158, 60 142, 90 142 C 120 142, 138 158, 138 220 Z" fill="url(#hoodieOrange)" />
    <rect x="78" y="124" width="24" height="22" rx="10" fill="#DC9B6E" />
    <ellipse cx="90" cy="84" rx="42" ry="46" fill="url(#skinYouth)" />
    {/* Pixar-style stylized hair */}
    <path d="M 45 72 C 42 30, 138 24, 135 72 C 122 54, 102 48, 86 52 C 68 55, 55 62, 45 72 Z" fill="#1E293B" />
    {blink ? (
      <>
        <line x1="68" y1="84" x2="80" y2="84" stroke="#0F172A" strokeWidth={3.5} strokeLinecap="round" />
        <line x1="100" y1="84" x2="112" y2="84" stroke="#0F172A" strokeWidth={3.5} strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="74" cy="84" r="8.5" fill="#FFFFFF" />
        <circle cx="75.5" cy="84" r="4.8" fill="#0F172A" />
        <circle cx="77" cy="82" r="1.8" fill="#FFFFFF" />
        <circle cx="106" cy="84" r="8.5" fill="#FFFFFF" />
        <circle cx="107.5" cy="84" r="4.8" fill="#0F172A" />
        <circle cx="109" cy="82" r="1.8" fill="#FFFFFF" />
      </>
    )}
    <path d="M 80 107 Q 90 116 101 107" stroke="#7C2D12" strokeWidth={3.2} strokeLinecap="round" fill="none" />
  </svg>
);

// ─── Reference 1: Bengali 3D Cartoon Explainer (Ek Kothay Style) ──────────────
export const FbCartoonExplainerEffect: React.FC<EffectComponentProps> = ({
  title,
  subtitle,
  number,
  unit,
  items,
  textLines,
  chartData,
  chartLabels,
  badge,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'কীভাবে কাজ করে?';
  const points = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 12, 220);
  const bob1 = Math.sin(localFrame * 0.14) * 5;
  const bob2 = Math.cos(localFrame * 0.12) * 5;
  const wave = Math.sin(localFrame * 0.18) * 9;
  const blink = localFrame % Math.max(40, Math.round(fps * 2.3)) < 4;
  const isHook = String(badge || '').toLowerCase() === 'hook';
  const isDiagram = String(badge || '').toLowerCase() === 'diagram' || Boolean(chartData?.length);
  const pulseGlow = 0.65 + 0.35 * Math.sin(localFrame * 0.16);

  return (
    <div
      style={{
        position: 'relative',
        width: compact ? 700 : 1220,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: compact ? 14 : 20,
        opacity: enter,
        transform: `scale(${(0.92 + 0.08 * enter).toFixed(4)})`,
      }}
    >
      {/* Ek Kothay Top Watermark Pill */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 16px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.72)',
            border: '2px solid #FACC15',
            color: '#FACC15',
            fontFamily: getMonoFont(style),
            fontSize: compact ? 12 : 14,
            fontWeight: 800,
            letterSpacing: '0.1em',
          }}
        >
          <SceneIcon name={icon || 'sparkles'} size={16} color="#FACC15" />
          <span>{subtitle || microLabel || 'SCIENCE EXPLAINER'}</span>
        </div>
        {number && (
          <div
            style={{
              padding: '7px 18px',
              borderRadius: 999,
              background: '#FACC15',
              color: '#0F172A',
              fontFamily: getBodyFont(style, number),
              fontSize: compact ? 16 : 20,
              fontWeight: 900,
              boxShadow: '0 8px 24px rgba(250,204,21,0.45)',
            }}
          >
            {number} {unit || ''}
          </div>
        )}
      </div>

      {/* Main 3D Pixar-Style Stage Panel */}
      <div
        style={{
          width: '100%',
          borderRadius: 30,
          padding: compact ? '20px 22px' : '26px 34px',
          background: 'linear-gradient(150deg, rgba(15, 36, 84, 0.90) 0%, rgba(30, 64, 175, 0.88) 55%, rgba(14, 116, 144, 0.88) 100%)',
          border: '2.5px solid rgba(250, 204, 21, 0.52)',
          boxShadow: '0 26px 70px rgba(15, 23, 42, 0.55), inset 0 1px 0 rgba(255,255,255,0.28)',
          display: 'grid',
          gridTemplateColumns: isHook ? '180px 1fr 180px' : '200px 1fr',
          gap: compact ? 16 : 26,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {isHook ? (
            <CuriousYouth3D bounce={bob1} blink={blink} tilt={Math.sin(localFrame * 0.1) * 3} />
          ) : (
            <MentorCharacter3D bounce={bob1} blink={blink} gestureWave={wave} />
          )}
        </div>

        {/* Center Highlighted Explanation / Science Diagram Block */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: isHook ? 'center' : 'left' }}>
          <div
            style={{
              fontFamily: getDisplayFont(style, heading),
              fontSize: compact ? 30 : isHook ? 54 : 40,
              fontWeight: 900,
              color: isHook ? '#FACC15' : '#FFFFFF',
              lineHeight: hasBangla(heading) ? 1.32 : 1.15,
              textShadow: '0 4px 18px rgba(0,0,0,0.65), 0 0 2px #000000',
            }}
          >
            {heading}
          </div>

          {isDiagram && (
            <div
              style={{
                borderRadius: 20,
                padding: '14px 18px',
                background: 'rgba(8, 17, 42, 0.65)',
                border: `2px solid rgba(250, 204, 21, ${(0.45 + 0.45 * pulseGlow).toFixed(2)})`,
                boxShadow: `0 0 ${Math.round(28 * pulseGlow)}px rgba(250,204,21,0.32)`,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              {/* Yellow Highlighted Mechanism Schematic (Dynamic Topic Labels) */}
              <svg viewBox="0 0 264 76" style={{ width: 238, height: 70, flexShrink: 0 }}>
                <rect x="6" y="14" width="108" height="48" rx="10" fill="#1E3A8A" stroke="#38BDF8" strokeWidth={3} />
                <rect
                  x="148"
                  y="14"
                  width="110"
                  height="48"
                  rx="10"
                  fill="rgba(250,204,21,0.22)"
                  stroke="#FACC15"
                  strokeWidth={3.5}
                />
                <path
                  d="M 114 28 L 148 28 M 148 48 L 114 48"
                  stroke="#FACC15"
                  strokeWidth={3.5}
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
                <text x="60" y="42" textAnchor="middle" fill="#7DD3FC" fontSize="10.5" fontWeight="800">
                  {String((chartLabels && chartLabels[0]) || points[0] || 'STAGE A').slice(0, 14).toUpperCase()}
                </text>
                <text x="203" y="42" textAnchor="middle" fill="#FACC15" fontSize="10.5" fontWeight="800">
                  {String((chartLabels && chartLabels[1]) || (chartLabels && chartLabels[chartLabels.length - 1]) || points[1] || 'RESULT B').slice(0, 14).toUpperCase()}
                </text>
              </svg>
              {chartData && chartData.length > 0 && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {chartData.slice(0, 3).map((val, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 12,
                        background: 'rgba(250,204,21,0.16)',
                        border: '1px solid rgba(250,204,21,0.5)',
                        color: '#FEF08A',
                        fontFamily: getMonoFont(style),
                        fontSize: 14,
                        fontWeight: 800,
                      }}
                    >
                      {chartLabels?.[i] ? `${chartLabels[i]}: ` : ''}
                      {val}{unit ? ` ${unit}` : ''}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {points.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {points.map((pt, i) => {
                const rp = popSpring(localFrame, fps, 2 + i * 3, 13, 210);
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: isHook ? 'center' : 'flex-start',
                      gap: 10,
                      padding: '9px 15px',
                      borderRadius: 14,
                      background: i === 0 ? 'rgba(250, 204, 21, 0.22)' : 'rgba(255,255,255,0.10)',
                      border: `1.5px solid ${i === 0 ? '#FACC15' : 'rgba(255,255,255,0.18)'}`,
                      color: i === 0 ? '#FEF08A' : '#FFFFFF',
                      fontFamily: getBodyFont(style, pt),
                      fontSize: compact ? 18 : 24,
                      fontWeight: 700,
                      lineHeight: hasBangla(pt) ? 1.38 : 1.25,
                      opacity: 0.78 + 0.22 * rp,
                      transform: `translateY(${((1 - rp) * 10).toFixed(1)}px)`,
                    }}
                  >
                    <SceneIcon name={i === 0 ? 'zap' : 'check-circle-2'} size={18} color="#FACC15" />
                    <span>{pt}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {isHook && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MentorCharacter3D bounce={bob2} blink={blink} gestureWave={-wave} />
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Reference 2: Cinematic Before/After Creator Reel (Sabbir Ahmed Style) ──
const StreetCreatorFigure: React.FC<{ graded: boolean; pulse: number }> = ({ graded, pulse }) => (
  <svg viewBox="0 0 260 320" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%', display: 'block' }}>
    <defs>
      <linearGradient id={graded ? 'skyAfter' : 'skyBefore'} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={graded ? '#041418' : '#7C858E'} />
        <stop offset="100%" stopColor={graded ? '#082A2E' : '#ADB5BD'} />
      </linearGradient>
      <radialGradient id="orangeRimGlow" cx="50%" cy="46%" r="54%">
        <stop offset="0%" stopColor="#FF6B1A" stopOpacity={graded ? 0.55 * pulse : 0} />
        <stop offset="100%" stopColor="#FF6B1A" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="260" height="320" fill={`url(#${graded ? 'skyAfter' : 'skyBefore'})`} />
    {/* Blurred bokeh streetlights */}
    <circle cx="48" cy="74" r={graded ? 20 : 12} fill={graded ? '#14B8A6' : '#CBD5E1'} opacity={graded ? 0.25 : 0.45} />
    <circle cx="212" cy="96" r={graded ? 26 : 14} fill={graded ? '#FF6B1A' : '#E2E8F0'} opacity={graded ? 0.26 : 0.35} />
    {/* Perspective urban street lines */}
    <polygon points="0,320 96,210 164,210 260,320" fill={graded ? '#030B0D' : '#64748B'} opacity={graded ? 0.85 : 0.55} />
    {/* Warm Orange Subject Rim Light Glow */}
    <circle cx="130" cy="180" r="110" fill="url(#orangeRimGlow)" />
    {/* Stylized Person in Isolated Orange Jacket */}
    <circle cx="130" cy="112" r="26" fill={graded ? '#E6A984' : '#C2A899'} />
    <path d="M 105 104 C 106 80, 154 80, 155 104 C 145 93, 115 93, 105 104 Z" fill={graded ? '#0B0F14' : '#475569'} />
    {/* Jacket torso — flat washed orange in BEFORE, crisp high-pop #FF6B1A in AFTER */}
    <path
      d="M 74 285 C 74 176, 94 146, 130 146 C 166 146, 186 176, 186 285 Z"
      fill={graded ? '#FF6B1A' : '#B58972'}
      stroke={graded ? '#FDBA74' : 'none'}
      strokeWidth={graded ? 3 : 0}
    />
    {/* Inner zipper & hoodie highlights */}
    <line x1="130" y1="150" x2="130" y2="285" stroke={graded ? '#0F172A' : '#64748B'} strokeWidth={5} />
    <circle cx="130" cy="150" r="18" fill="none" stroke={graded ? '#FB923C' : '#94A3B8'} strokeWidth={6} />
    {/* Moody vignette in AFTER */}
    {graded && (
      <rect
        x="0"
        y="0"
        width="260"
        height="320"
        fill="none"
        stroke="rgba(0,0,0,0.88)"
        strokeWidth="34"
      />
    )}
  </svg>
);

export const FbBeforeAfterGradeEffect: React.FC<EffectComponentProps> = ({
  title,
  number,
  unit,
  items,
  textLines,
  badge,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const mode = String(badge || 'after_hero').toLowerCase();
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Finally';
  const tags = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 3);
  const punch = popSpring(localFrame, fps, 0, 12, 260);
  const scaleZoom = interpolate(localFrame, [0, Math.round(fps * 1.6)], [1.0, 1.07], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const pulse = 0.8 + 0.2 * Math.sin(localFrame * 0.22);

  if (mode === 'before_after' || mode === 'split') {
    const splitSwipe = interpolate(localFrame, [4, Math.round(fps * 1.4)], [44, 52], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    return (
      <div
        style={{
          position: 'relative',
          width: compact ? 640 : 880,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          opacity: punch,
          transform: `scale(${(0.9 + 0.1 * punch).toFixed(4)})`,
        }}
      >
        {/* Top Huge Hook Title above frame */}
        <div
          style={{
            fontFamily: "Georgia, 'Playfair Display', serif",
            fontSize: compact ? 42 : 68,
            fontWeight: 900,
            fontStyle: 'italic',
            color: '#FFFFFF',
            letterSpacing: '-0.02em',
            textShadow: '0 8px 30px rgba(0,0,0,0.9)',
          }}
        >
          {heading}
        </div>

        {/* Before / After Side-by-Side Color Grading Showcase */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: compact ? 380 : 620,
            borderRadius: 28,
            overflow: 'hidden',
            border: '2px solid rgba(255,107,26,0.48)',
            boxShadow: '0 28px 80px rgba(0,0,0,0.82)',
            background: '#050B0D',
          }}
        >
          {/* Left: BEFORE flat desaturated */}
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${(100 - splitSwipe).toFixed(1)}% 0 0)` }}>
            <StreetCreatorFigure graded={false} pulse={1} />
          </div>
          {/* Right: AFTER teal shadows + isolated orange pop + vignette */}
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${splitSwipe.toFixed(1)}%)` }}>
            <StreetCreatorFigure graded={true} pulse={pulse} />
          </div>

          {/* Center Glowing Comparison Divider */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${splitSwipe}%`,
              width: 4,
              background: '#FFFFFF',
              boxShadow: '0 0 22px #FF6B1A, 0 0 8px #FFFFFF',
            }}
          />

          <div
            style={{
              position: 'absolute',
              top: 20,
              left: 20,
              padding: '8px 18px',
              borderRadius: 10,
              background: 'rgba(15,23,42,0.78)',
              border: '1px solid rgba(255,255,255,0.28)',
              color: '#E2E8F0',
              fontFamily: getMonoFont(style),
              fontSize: compact ? 15 : 20,
              fontWeight: 800,
              letterSpacing: '0.12em',
            }}
          >
            BEFORE
          </div>
          <div
            style={{
              position: 'absolute',
              top: 20,
              right: 20,
              padding: '8px 18px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, #FF6B1A 0%, #EA580C 100%)',
              color: '#0B0F14',
              fontFamily: getMonoFont(style),
              fontSize: compact ? 15 : 20,
              fontWeight: 900,
              letterSpacing: '0.12em',
              boxShadow: '0 0 24px rgba(255,107,26,0.75)',
            }}
          >
            AFTER
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'cta') {
    return (
      <div
        style={{
          width: compact ? 640 : 860,
          borderRadius: 30,
          padding: compact ? 26 : 38,
          background: 'radial-gradient(circle at 50% 25%, rgba(255,107,26,0.24) 0%, rgba(5,16,20,0.96) 65%)',
          border: '2px solid rgba(255,107,26,0.62)',
          boxShadow: '0 30px 90px rgba(0,0,0,0.85), 0 0 46px rgba(255,107,26,0.25)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 18,
          opacity: punch,
          transform: `scale(${(0.9 * punch + 0.1) * (1 + Math.sin(localFrame * 0.18) * 0.015)})`,
        }}
      >
        <SceneIcon name={icon || 'sparkles'} size={42} color="#FF6B1A" />
        <div
          style={{
            fontFamily: getDisplayFont(style, heading),
            fontSize: compact ? 34 : 52,
            fontWeight: 900,
            color: '#FFFFFF',
            lineHeight: 1.12,
          }}
        >
          {heading}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          {(tags.length ? tags : ['Teal & Orange Grade', 'Beat-Synced SFX', 'Kinetic Captions']).map((t, i) => (
            <span
              key={i}
              style={{
                padding: '7px 14px',
                borderRadius: 10,
                background: 'rgba(20, 184, 166, 0.16)',
                border: '1px solid rgba(45, 212, 191, 0.45)',
                color: '#CCFBF1',
                fontFamily: getBodyFont(style, t),
                fontSize: compact ? 15 : 19,
                fontWeight: 700,
              }}
            >
              {t}
            </span>
          ))}
        </div>
        <div
          style={{
            marginTop: 6,
            padding: '14px 36px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #FF6B1A 0%, #FB923C 100%)',
            color: '#0B0F14',
            fontFamily: getMonoFont(style),
            fontSize: compact ? 22 : 30,
            fontWeight: 900,
            letterSpacing: '0.08em',
            boxShadow: '0 0 36px rgba(255,107,26,0.68)',
          }}
        >
          {number || 'DM ME'}
        </div>
      </div>
    );
  }

  // Default Mode: Graded "After" Showcase with Giant Serif Hook Above Subject Head
  return (
    <div
      style={{
        position: 'relative',
        width: compact ? 640 : 880,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        opacity: punch,
        transform: `scale(${scaleZoom.toFixed(4)})`,
      }}
    >
      {/* Oversized Serif Hook Above Subject */}
      <div
        style={{
          fontFamily: "Georgia, 'Playfair Display', serif",
          fontSize: compact ? 52 : 84,
          fontWeight: 900,
          fontStyle: 'italic',
          color: '#FFFFFF',
          lineHeight: 0.98,
          textShadow: '0 10px 36px rgba(0,0,0,0.92), 0 0 28px rgba(255,107,26,0.35)',
        }}
      >
        {number || heading}
      </div>

      {/* Graded Subject Frame with Teal Shadows + Isolated Orange Pop */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: compact ? 330 : 470,
          borderRadius: 28,
          overflow: 'hidden',
          border: '2px solid rgba(45, 212, 191, 0.35)',
          boxShadow: '0 26px 80px rgba(0,0,0,0.85)',
        }}
      >
        <StreetCreatorFigure graded={true} pulse={pulse} />
        <div
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: 20,
            display: 'flex',
            justifyContent: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          {(tags.length ? tags : ['Teal Shadows', 'Orange Pop', 'High Contrast']).map((t, i) => (
            <span
              key={i}
              style={{
                padding: '7px 14px',
                borderRadius: 999,
                background: i === 0 ? 'rgba(255,107,26,0.92)' : 'rgba(5,16,20,0.84)',
                color: i === 0 ? '#0B0F14' : '#F8FAFC',
                border: '1px solid rgba(255,255,255,0.22)',
                fontFamily: getMonoFont(style),
                fontSize: compact ? 13 : 16,
                fontWeight: 800,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {unit && (
        <div
          style={{
            fontFamily: getDisplayFont(style, unit),
            fontSize: compact ? 22 : 30,
            fontWeight: 800,
            color: '#FDBA74',
            textAlign: 'center',
          }}
        >
          {unit}
        </div>
      )}
    </div>
  );
};

// ─── Reference 3: Dark Waveform Voice-Clone Promo (Apiary Spark Style) ───────
export const FbWaveformPromoEffect: React.FC<EffectComponentProps> = ({
  title,
  subtitle,
  number,
  unit,
  items,
  textLines,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'নিজের কণ্ঠেই অডিও ভয়েসওভার';
  const tags = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 2);
  const enter = popSpring(localFrame, fps, 0, 15, 165);
  const violet = style.accent_color || '#A855F7';
  const violetGlow = style.accent_secondary || '#C084FC';
  const tSec = localFrame / Math.max(1, fps);
  const bars = 38;

  return (
    <div
      style={{
        position: 'relative',
        width: compact ? 680 : 1040,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: compact ? 18 : 26,
        opacity: enter,
        transform: `scale(${(0.95 + 0.05 * enter).toFixed(4)})`,
      }}
    >
      {/* Top Sparse Minimal Step Tag */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 16px',
          borderRadius: 999,
          background: 'rgba(168, 85, 247, 0.14)',
          border: `1px solid ${violet}66`,
          color: '#E9D5FF',
          fontFamily: getMonoFont(style),
          fontSize: compact ? 12 : 14,
          fontWeight: 700,
          letterSpacing: '0.14em',
        }}
      >
        <SceneIcon name={icon || 'mic'} size={15} color={violetGlow} />
        <span>{(subtitle || microLabel || 'VOICE ENGINE').toUpperCase()}</span>
      </div>

      {/* Glowing Violet Audio Waveform Backdrop Halo */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: compact ? 150 : 210,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 28,
          background: 'radial-gradient(closest-side at 50% 50%, rgba(168,85,247,0.22) 0%, rgba(10,21,27,0.12) 65%, transparent 100%)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: compact ? 5 : 7,
            height: compact ? 110 : 155,
          }}
        >
          {Array.from({ length: bars }).map((_, idx) => {
            const centerDist = Math.abs(idx - (bars - 1) / 2) / (bars / 2);
            const env = Math.max(0.18, 1 - centerDist * 0.72);
            const wave =
              0.38 +
              0.34 * Math.sin(tSec * 7.2 + idx * 0.55) +
              0.28 * Math.cos(tSec * 4.5 - idx * 0.35);
            const hPct = Math.min(100, Math.max(14, Math.round(wave * env * 100)));
            const isCenter = centerDist < 0.35;
            return (
              <div
                key={idx}
                style={{
                  width: compact ? 6 : 8,
                  height: `${hPct}%`,
                  borderRadius: 999,
                  background: isCenter
                    ? `linear-gradient(180deg, #F3E8FF 0%, ${violet} 50%, #6D28D9 100%)`
                    : `linear-gradient(180deg, ${violetGlow} 0%, #6D28D9 100%)`,
                  boxShadow: isCenter ? `0 0 18px ${violet}AA` : `0 0 8px ${violet}44`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Large Sparse Claim Headline */}
      <div
        style={{
          fontFamily: getDisplayFont(style, heading),
          fontSize: compact ? 34 : 52,
          fontWeight: 800,
          color: '#F8FAFC',
          lineHeight: hasBangla(heading) ? 1.34 : 1.12,
          maxWidth: compact ? 620 : 900,
          textShadow: `0 6px 26px rgba(0,0,0,0.75), 0 0 30px ${violet}33`,
        }}
      >
        {heading}
      </div>

      {/* Minimal Pill Metric / Benefit Tags */}
      {(number || tags.length > 0) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
          {number && (
            <div
              style={{
                padding: '9px 22px',
                borderRadius: 999,
                background: `linear-gradient(135deg, ${violet} 0%, #7C3AED 100%)`,
                color: '#FFFFFF',
                fontFamily: getMonoFont(style),
                fontSize: compact ? 17 : 22,
                fontWeight: 900,
                boxShadow: `0 0 28px ${violet}66`,
              }}
            >
              {number} {unit || ''}
            </div>
          )}
          {tags.map((t, i) => (
            <div
              key={i}
              style={{
                padding: '9px 20px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#E2E8F0',
                fontFamily: getBodyFont(style, t),
                fontSize: compact ? 16 : 21,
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

