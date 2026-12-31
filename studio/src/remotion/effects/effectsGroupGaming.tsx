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
  isLightStyle,
  popSpring,
  resolveHeading,
  SceneIcon,
  toList,
} from './shared';

/** Shared retro-arcade SFX cue pill rendered when `sfxCue` is supplied on a gaming scene. */
const SfxCueBadge: React.FC<{ cue?: string; accent: string; monoFont: string }> = ({ cue, accent, monoFont }) => {
  if (!cue) return null;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px',
        borderRadius: 999,
        background: 'rgba(15, 23, 42, 0.88)',
        border: `1.5px solid ${accent}88`,
        fontFamily: monoFont,
        fontSize: 11,
        fontWeight: 900,
        letterSpacing: '0.08em',
        color: accent,
      }}
    >
      <SceneIcon name="volume-2" size={13} color={accent} />
      <span>SFX · {cue.toUpperCase()}</span>
    </div>
  );
};

/** 91. GAME CLIP REACTION — Funny gameplay viewport, HP/XP bars, mid-scene punch-in zoom & meme freeze stamp */
export const GameClipReactionEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = 'CLIP REACTION',
  number = '+999 XP',
  unit = 'CHAOS LVL',
  items = [],
  textLines = [],
  mediaSrc,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
  memeEmoji = '💀',
  reactionTag = 'WAIT WHAT?!',
  sfxCue = 'BOOM + BONK',
  scoreLabel = 'LVL 99 · 1% LUCK',
  hpPercent = 1,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || '1 HP vs Boss Physics';
  const tags = (toList(items).length ? toList(items) : ['Zero Heals Left', 'Panic Dodge Input', 'Physics Said Nope']).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 12, 220);
  const tSec = localFrame / Math.max(1, fps);

  // Trigger comedic punch-in zoom + micro-shake ~36% into scene
  const punchFrame = Math.max(10, Math.round(fps * 1.15));
  const punchT = interpolate(localFrame, [punchFrame, punchFrame + 9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.7)),
  });
  const afterPunch = Math.max(0, localFrame - punchFrame);
  const shakeX = afterPunch > 0 && afterPunch < 10 ? Math.sin(afterPunch * 2.7) * (10 - afterPunch) * 0.9 : 0;
  const shakeY = afterPunch > 0 && afterPunch < 10 ? Math.cos(afterPunch * 3.1) * (10 - afterPunch) * 0.7 : 0;
  const stampPop = localFrame >= punchFrame ? popSpring(localFrame - punchFrame, fps, 0, 10, 290) : 0;

  const accent = style.accent_color || '#FACC15';
  const coral = style.accent_secondary || '#FF3B6B';
  const monoFont = getMonoFont(style);
  const safeHp = Math.min(100, Math.max(1, Number(hpPercent) || 1));
  const hpDanger = safeHp <= 20;
  const bossSlide = interpolate(localFrame, [0, punchFrame], [-26, 4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const playerDodge = localFrame >= punchFrame ? -Math.min(28, afterPunch * 2.4) : 0;

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 680 : 940,
          maxWidth: '100%',
          padding: compact ? 16 : 24,
          opacity: enter,
          transform: `translate(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px) scale(${(0.92 + 0.08 * enter).toFixed(4)})`,
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? 12 : 16,
          background: isLightStyle(style) ? '#FFFDF5' : 'linear-gradient(155deg, #0D1122 0%, #151029 100%)',
          border: `2.5px solid ${punchT > 0.4 ? coral : accent}`,
          boxShadow: `0 22px 58px rgba(0,0,0,0.65), 0 0 36px ${(punchT > 0.4 ? coral : accent)}33`,
        }),
      }}
    >
      {/* Top Game HUD Strip: HP + Score + SFX Cue */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 11px',
              borderRadius: 8,
              background: hpDanger ? 'rgba(255,59,107,0.22)' : 'rgba(34,197,94,0.22)',
              border: `1.5px solid ${hpDanger ? coral : '#22C55E'}`,
              fontFamily: monoFont,
              fontSize: 12,
              fontWeight: 900,
              color: '#FFFFFF',
            }}
          >
            <span style={{ color: hpDanger ? coral : '#4ADE80' }}>HP {safeHp}%</span>
            <div style={{ width: 64, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.max(8, safeHp)}%`,
                  height: '100%',
                  background: hpDanger ? coral : '#22C55E',
                  borderRadius: 4,
                }}
              />
            </div>
          </div>
          <div
            style={{
              padding: '4px 11px',
              borderRadius: 8,
              background: `${accent}20`,
              border: `1.5px solid ${accent}66`,
              fontFamily: monoFont,
              fontSize: 12,
              fontWeight: 900,
              color: accent,
            }}
          >
            {scoreLabel || number}
          </div>
        </div>
        <SfxCueBadge cue={sfxCue} accent={accent} monoFont={monoFont} />
      </div>

      {/* Simulated 16:9 Game Clip Monitor with Zoom Punch-In & Reaction Freeze */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          borderRadius: 18,
          overflow: 'hidden',
          background: 'radial-gradient(circle at 50% 42%, #1E1B4B 0%, #060913 85%)',
          border: `2px solid ${punchT > 0.35 ? coral : 'rgba(255,255,255,0.16)'}`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: '62% 50%',
            transform: `scale(${(1 + punchT * 0.22).toFixed(4)})`,
          }}
        >
          {mediaSrc ? (
            <Img src={mediaSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <svg viewBox="0 0 640 360" style={{ width: '100%', height: '100%', display: 'block' }}>
              <defs>
                <linearGradient id="arenaFloor" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1E1B4B" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
                </linearGradient>
              </defs>
              {/* Perspective Arcade Floor Lines */}
              <rect x="0" y="235" width="640" height="125" fill="url(#arenaFloor)" />
              <g stroke={`${accent}30`} strokeWidth="1.5">
                {[80, 180, 280, 360, 460, 560].map((gx) => (
                  <line key={gx} x1="320" y1="235" x2={gx} y2="360" />
                ))}
                <line x1="0" y1="265" x2="640" y2="265" />
                <line x1="0" y1="305" x2="640" y2="305" />
              </g>
              {/* Player Sprite (Panic Dodging Left) */}
              <g transform={`translate(${145 + playerDodge}, ${185 + Math.sin(tSec * 8) * 5})`}>
                <circle cx="0" cy="-22" r="22" fill={accent} />
                <rect x="-18" y="2" width="36" height="46" rx="10" fill="#38BDF8" />
                <circle cx="8" cy="-24" r="5" fill="#0F172A" />
                <text x="-18" y="-52" fill={accent} fontSize="14" fontWeight="900" fontFamily="monospace">
                  1 HP!
                </text>
              </g>
              {/* Oversized Glowing Boss Shape Lunging Right->Center */}
              <g transform={`translate(${435 + bossSlide}, 148)`}>
                <polygon points="0,-58 68,18 32,78 -44,72 -66,-8" fill={coral} opacity="0.28" stroke={coral} strokeWidth="3.5" />
                <circle cx="-10" cy="4" r="10" fill="#FFFFFF" />
                <circle cx="20" cy="4" r="10" fill="#FFFFFF" />
                <circle cx="-10" cy="4" r="4" fill="#090D16" />
                <circle cx="20" cy="4" r="4" fill="#090D16" />
                <path d="M -20 34 Q 5 20 30 34" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" />
                <text x="-45" y="-68" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="monospace">
                  BOSS HITBOX?
                </text>
              </g>
              {/* Hitbox Spark Burst at Punch Frame */}
              {punchT > 0.1 && (
                <g transform="translate(300, 175)" opacity={Math.max(0.25, 1 - afterPunch / 28)}>
                  <circle cx="0" cy="0" r={16 + punchT * 42} fill="none" stroke={accent} strokeWidth="4" strokeDasharray="10 8" />
                  <circle cx="0" cy="0" r={10 + punchT * 22} fill={coral} opacity="0.35" />
                </g>
              )}
            </svg>
          )}
        </div>

        {/* Top-Left REC / CLIP Badge */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '5px 11px',
            borderRadius: 999,
            background: 'rgba(5,8,16,0.86)',
            border: `1.5px solid ${coral}`,
            fontFamily: monoFont,
            fontSize: 11,
            fontWeight: 900,
            color: '#FFFFFF',
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: 99, background: coral, boxShadow: `0 0 10px ${coral}` }} />
          <span>{(subtitle || 'GAME CLIP').toUpperCase()}</span>
        </div>

        {/* Punch-In Comedic Meme Stamp Overlay */}
        {stampPop > 0.05 && (
          <div
            style={{
              position: 'absolute',
              right: 16,
              bottom: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
              borderRadius: 14,
              background: accent,
              color: '#090D16',
              border: '3px solid #FFFFFF',
              boxShadow: '6px 6px 0px #000000',
              fontFamily: getDisplayFont(style, reactionTag),
              fontSize: compact ? 16 : 21,
              fontWeight: 900,
              letterSpacing: '0.03em',
              transform: `rotate(-4deg) scale(${(0.7 + 0.3 * stampPop).toFixed(4)})`,
            }}
          >
            <span style={{ fontSize: compact ? 20 : 25 }}>{memeEmoji}</span>
            <span>{reactionTag.toUpperCase()}</span>
          </div>
        )}
      </div>

      {/* Headline + Snappy Comedy Points */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div
            style={{
              fontFamily: getDisplayFont(style, heading),
              fontSize: compact ? 24 : 33,
              fontWeight: 900,
              lineHeight: 1.12,
              color: style.text_color || '#FFFFFF',
            }}
          >
            {heading}
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 12,
              background: accentGradient(style),
              color: '#070913',
              fontFamily: monoFont,
              fontSize: 13,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            <SceneIcon name={icon || 'gamepad-2'} size={15} color="#070913" />
            <span>{unit}</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(3, tags.length)}, 1fr)`, gap: 8 }}>
          {tags.map((it, idx) => {
            const rp = popSpring(localFrame, fps, 4 + idx * 4, 13, 220);
            const isHot = Math.floor(tSec * 1.2) % tags.length === idx;
            return (
              <div
                key={idx}
                style={{
                  padding: '9px 12px',
                  borderRadius: 12,
                  background: isHot ? `${accent}26` : 'rgba(255,255,255,0.06)',
                  border: `1.5px solid ${isHot ? accent : 'rgba(255,255,255,0.14)'}`,
                  fontFamily: getBodyFont(style, it),
                  fontSize: compact ? 13 : 15,
                  fontWeight: 800,
                  color: '#F8FAFC',
                  opacity: 0.72 + 0.28 * rp,
                  transform: `translateY(${((1 - rp) * 10).toFixed(1)}px)`,
                  textAlign: 'center',
                }}
              >
                {it}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** 92. GAME CLIP BREAKDOWN — Animated XP/score progress bar, funny mechanic logic + SFX cues & payoff rank */
export const GameClipBreakdownEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = 'HOW IT ACTUALLY WORKED',
  number = '+5,000 XP',
  unit = 'CLUTCH PROBABILITY',
  items = [],
  textLines = [],
  chartData = [4, 98],
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
  memeEmoji = '🎯',
  reactionTag = 'S-TIER CHAOS',
  sfxCue = 'COIN + LEVELUP',
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'The Hidden Game Physics Bug';
  const steps = (toList(items).length ? toList(items) : ['Corner wall pushed boss hitbox', 'I-frames skipped second slam', 'Greed somehow paid off']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 12, 210);
  const xpFill = interpolate(localFrame, [6, Math.round(fps * 1.45)], [Number(chartData?.[0] ?? 5), Number(chartData?.[chartData.length - 1] ?? 98)], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const accent = style.accent_color || '#FACC15';
  const coral = style.accent_secondary || '#FF3B6B';
  const monoFont = getMonoFont(style);

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 680 : 940,
          maxWidth: '100%',
          padding: compact ? 18 : 26,
          opacity: enter,
          transform: `scale(${(0.93 + 0.07 * enter).toFixed(4)})`,
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? 12 : 16,
          background: isLightStyle(style) ? '#FFFFFF' : 'linear-gradient(155deg, #0C1022 0%, #141935 100%)',
          border: `2.5px solid ${accent}99`,
          boxShadow: glowShadow(style, 0.55),
        }),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: monoFont, fontSize: 12, fontWeight: 900, color: coral, letterSpacing: '0.12em' }}>
          <SceneIcon name={icon || 'crosshair'} size={16} color={accent} />
          <span>{(subtitle || microLabel || 'MECHANIC EXPLAINED').toUpperCase()}</span>
        </div>
        <SfxCueBadge cue={sfxCue} accent={accent} monoFont={monoFont} />
      </div>

      <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 25 : 34, fontWeight: 900, color: style.text_color || '#FFFFFF', lineHeight: 1.12 }}>
        {heading}
      </div>

      {/* Live XP / Score Progress Meter */}
      <div
        style={{
          padding: '12px 16px',
          borderRadius: 16,
          background: 'rgba(255,255,255,0.05)',
          border: `1.5px solid ${accent}44`,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: monoFont, fontSize: 12, fontWeight: 800, color: style.muted_color || '#CBD5E1' }}>
            {unit.toUpperCase()}
          </span>
          <span style={{ fontFamily: monoFont, fontSize: 22, fontWeight: 900, color: accent }}>
            {Math.round(xpFill)}% · {number}
          </span>
        </div>
        <div style={{ width: '100%', height: 14, borderRadius: 999, background: 'rgba(255,255,255,0.10)', overflow: 'hidden', padding: 2 }}>
          <div
            style={{
              width: `${Math.min(100, Math.max(4, xpFill)).toFixed(1)}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${coral} 0%, ${accent} 100%)`,
              boxShadow: `0 0 18px ${accent}88`,
            }}
          />
        </div>
      </div>

      {/* Sequential Explanation Breakdown Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {steps.map((step, i) => {
          const rp = popSpring(localFrame, fps, 6 + i * 7, 12, 220);
          const lit = localFrame >= 10 + i * 16;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: compact ? '10px 12px' : '12px 16px',
                borderRadius: 14,
                background: lit ? `${accent}1E` : 'rgba(255,255,255,0.04)',
                border: `1.5px solid ${lit ? accent : 'rgba(255,255,255,0.12)'}`,
                opacity: 0.65 + 0.35 * rp,
                transform: `translateX(${((1 - rp) * 18).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  background: lit ? accent : 'rgba(255,255,255,0.12)',
                  color: lit ? '#070913' : '#F8FAFC',
                  fontFamily: monoFont,
                  fontSize: 13,
                  fontWeight: 900,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                0{i + 1}
              </div>
              <span style={{ fontFamily: getBodyFont(style, step), fontSize: compact ? 15 : 19, fontWeight: 700, color: '#F8FAFC', lineHeight: 1.25 }}>
                {step}
              </span>
            </div>
          );
        })}
      </div>

      {/* Verdict Footer Stamp */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
        <span style={{ fontFamily: monoFont, fontSize: 12, color: style.muted_color || '#94A3B8', fontWeight: 700 }}>
          VERIFIED GAMEPLAY LOGIC
        </span>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            borderRadius: 999,
            background: `${coral}28`,
            border: `2px solid ${coral}`,
            fontFamily: monoFont,
            fontSize: 13,
            fontWeight: 900,
            color: '#FFFFFF',
          }}
        >
          <span>{memeEmoji}</span>
          <span>{reactionTag.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
};
