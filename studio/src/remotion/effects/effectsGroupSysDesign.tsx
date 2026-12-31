import React from 'react';
import { Easing, interpolate } from 'remotion';
import { evolvePath, getLength, getPointAtLength } from '@remotion/paths';
import {
  type EffectComponentProps,
  cardSurface,
  getBodyFont,
  getDisplayFont,
  getMonoFont,
  glowShadow,
  isLightStyle,
  popSpring,
  resolveHeading,
  SceneIcon,
  smoothStep,
  toList,
} from './shared';

/** Shared verified source / protocol footer chip for system-design diagrams. */
const SysSourceBar: React.FC<{ sourceNote?: string; accent: string; secondary: string; monoFont: string }> = ({
  sourceNote,
  accent,
  secondary,
  monoFont,
}) => {
  if (!sourceNote) return null;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 8,
        borderTop: '1px solid rgba(148,163,184,0.18)',
        fontFamily: monoFont,
        fontSize: 11.5,
        color: '#94A3B8',
        fontWeight: 700,
      }}
    >
      <span>{sourceNote}</span>
      <span style={{ color: secondary || accent }}>VERIFIED ARCHITECTURE</span>
    </div>
  );
};

/** 93. SYS CDN TOPOLOGY — Animated Origin Bottleneck vs Nearest Edge PoP Routing Visualizer */
export const SysCdnTopologyEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = 'CDN EDGE TOPOLOGY',
  number = 'EDGE HIT',
  unit = 'LOWER RTT & SERVER LOAD',
  items = [],
  textLines = [],
  sourceNote = 'Source: Cloudflare CDN Docs · MDN HTTP Caching',
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Nearest Edge Server Cuts Latency';
  const tags = (toList(items).length ? toList(items) : ['Anycast Routes to Nearest PoP', 'Long Cross-Ocean Trips Eliminated', 'Central Origin Protected from Spikes']).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 13, 195);
  const tSec = localFrame / Math.max(1, fps);

  const upperNum = `${number} ${unit} ${subtitle} ${heading}`.toUpperCase();
  const originOnlyMode = /NO CDN|BOTTLENECK|SINGLE ORIGIN|OVERLOAD|SLOW/.test(upperNum);
  const drawProg = Math.min(1, smoothStep(localFrame, 3, 32, 0, 1));
  const pulseFrac = (tSec * 0.48) % 1;

  const accent = style.accent_color || '#38BDF8';
  const emerald = style.accent_secondary || '#22C55E';
  const warnCoral = '#F97316';
  const monoFont = getMonoFont(style);

  const svgW = 540;
  const svgH = 310;
  // Coordinates inside network diagram SVG
  const originPt = { x: 435, y: 155 };
  const users = [
    { label: 'Europe', ux: 95, uy: 75, px: 220, py: 82, pop: 'Frankfurt PoP' },
    { label: 'Asia', ux: 95, uy: 162, px: 225, py: 162, pop: 'Singapore PoP' },
    { label: 'Americas', ux: 95, uy: 248, px: 225, py: 242, pop: 'São Paulo PoP' },
  ];

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 700 : 1140,
          maxWidth: '100%',
          padding: compact ? 18 : 26,
          opacity: enter,
          transform: `scale(${(0.94 + 0.06 * enter).toFixed(4)})`,
          display: 'grid',
          gridTemplateColumns: compact ? '1fr' : '1.16fr 0.94fr',
          gap: compact ? 14 : 24,
          alignItems: 'center',
          background: isLightStyle(style) ? '#FFFFFF' : 'rgba(10, 17, 32, 0.92)',
          border: `1.5px solid ${(originOnlyMode ? warnCoral : accent)}66`,
          boxShadow: glowShadow(style, 0.48),
        }),
      }}
    >
      {/* Left: Animated World Routing Canvas */}
      <div
        style={{
          position: 'relative',
          borderRadius: 18,
          overflow: 'hidden',
          background: '#050A14',
          border: `1px solid ${(originOnlyMode ? warnCoral : accent)}44`,
          padding: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 8px 6px' }}>
          <span style={{ fontFamily: monoFont, fontSize: 11, fontWeight: 800, color: originOnlyMode ? warnCoral : emerald }}>
            {originOnlyMode ? '● DIRECT ORIGIN MODE (HIGH RTT)' : '● CDN ANYCAST + EDGE CACHE ACTIVE'}
          </span>
          <span style={{ fontFamily: monoFont, fontSize: 11, fontWeight: 800, color: accent }}>
            {number}
          </span>
        </div>

        <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: compact ? 220 : 285, display: 'block' }}>
          {/* Subtle Engineering Coordinate Grid */}
          <g stroke="rgba(56,189,248,0.08)" strokeWidth="1">
            {[60, 130, 200, 270, 340, 410, 480].map((gx) => (
              <line key={gx} x1={gx} y1="15" x2={gx} y2="295" />
            ))}
            {[55, 115, 175, 235].map((gy) => (
              <line key={gy} x1="15" y1={gy} x2="525" y2={gy} />
            ))}
          </g>

          {/* Network Paths: either long direct hops to Origin OR fast Edge PoP hits */}
          {users.map((u, idx) => {
            const directPath = `M ${u.ux + 28} ${u.uy} Q 270 ${u.uy - (idx - 1) * 35} ${originPt.x - 42} ${originPt.y}`;
            const edgePath = `M ${u.ux + 28} ${u.uy} L ${u.px - 34} ${u.py}`;
            const shieldPath = `M ${u.px + 34} ${u.py} L ${originPt.x - 42} ${originPt.y}`;
            const activePath = originOnlyMode ? directPath : edgePath;
            const evo = evolvePath(drawProg, activePath);
            const len = getLength(activePath);
            const dot = getPointAtLength(activePath, ((pulseFrac + idx * 0.22) % 1) * len) || { x: u.ux, y: u.uy };

            return (
              <g key={u.label}>
                {/* Background faint shield path when CDN enabled */}
                {!originOnlyMode && (
                  <path d={shieldPath} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="2" strokeDasharray="5 6" />
                )}
                {/* Primary active route */}
                <path
                  d={activePath}
                  fill="none"
                  stroke={originOnlyMode ? warnCoral : emerald}
                  strokeWidth={originOnlyMode ? 3 : 3.5}
                  strokeLinecap="round"
                  strokeDasharray={evo.strokeDasharray}
                  strokeDashoffset={evo.strokeDashoffset}
                />
                {drawProg > 0.35 && (
                  <>
                    <circle cx={dot.x} cy={dot.y} r="8" fill={originOnlyMode ? warnCoral : emerald} opacity="0.28" />
                    <circle cx={dot.x} cy={dot.y} r="4" fill="#FFFFFF" />
                  </>
                )}

                {/* User Node */}
                <rect x={u.ux - 54} y={u.uy - 20} width="86" height="40" rx="10" fill="#0F172A" stroke={accent} strokeWidth="1.8" />
                <text x={u.ux - 11} y={u.uy + 4} textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="800" fontFamily="InterLocal, sans-serif">
                  {u.label}
                </text>

                {/* Nearest Edge Server (PoP) */}
                {!originOnlyMode && (
                  <g>
                    <rect x={u.px - 42} y={u.py - 20} width="108" height="40" rx="10" fill="#06221B" stroke={emerald} strokeWidth="2" />
                    <text x={u.px + 12} y={u.py - 2} textAnchor="middle" fill={emerald} fontSize="11.5" fontWeight="900" fontFamily="JetBrainsMonoLocal, monospace">
                      EDGE HIT
                    </text>
                    <text x={u.px + 12} y={u.py + 12} textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="700" fontFamily="InterLocal, sans-serif">
                      {u.pop}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Central Origin Server Node */}
          <g transform={`translate(${originPt.x}, ${originPt.y})`}>
            <rect
              x="-52"
              y="-46"
              width="104"
              height="92"
              rx="14"
              fill={originOnlyMode ? '#29120D' : '#0B172A'}
              stroke={originOnlyMode ? warnCoral : accent}
              strokeWidth={originOnlyMode ? '2.8' : '1.8'}
            />
            <text x="0" y="-12" textAnchor="middle" fill={originOnlyMode ? warnCoral : accent} fontSize="12" fontWeight="900" fontFamily="JetBrainsMonoLocal, monospace">
              ORIGIN SERVER
            </text>
            <text x="0" y="8" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800" fontFamily="InterLocal, sans-serif">
              {originOnlyMode ? 'HIGH LOAD' : 'SHIELDED'}
            </text>
            <text x="0" y="27" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="700" fontFamily="JetBrainsMonoLocal, monospace">
              {originOnlyMode ? 'LONG RTT' : 'CACHE MISS ONLY'}
            </text>
          </g>
        </svg>
      </div>

      {/* Right: Clear Architectural Explanation */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 10 : 14 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: monoFont, fontSize: 12, fontWeight: 800, color: accent, letterSpacing: '0.12em' }}>
          <SceneIcon name={icon || 'server'} size={16} color={accent} />
          <span>{(subtitle || microLabel || 'SYSTEM DESIGN').toUpperCase()}</span>
        </div>

        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 34, fontWeight: 900, lineHeight: 1.14, color: style.text_color || '#FFFFFF' }}>
          {heading}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {tags.map((it, idx) => {
            const rp = popSpring(localFrame, fps, 4 + idx * 5, 13, 210);
            const active = Math.floor(tSec * 0.95) % tags.length === idx;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 11,
                  padding: compact ? '9px 12px' : '11px 15px',
                  borderRadius: 12,
                  background: active ? `${accent}1E` : 'rgba(255,255,255,0.045)',
                  border: `1.5px solid ${active ? accent : 'rgba(148,163,184,0.20)'}`,
                  opacity: 0.72 + 0.28 * rp,
                  transform: `translateX(${((1 - rp) * 16).toFixed(1)}px)`,
                }}
              >
                <span style={{ fontFamily: monoFont, fontSize: 12, fontWeight: 900, color: originOnlyMode ? warnCoral : emerald }}>
                  0{idx + 1}
                </span>
                <span style={{ fontFamily: getBodyFont(style, it), fontSize: compact ? 14 : 18, fontWeight: 700, color: style.text_color || '#F8FAFC' }}>
                  {it}
                </span>
              </div>
            );
          })}
        </div>

        <SysSourceBar sourceNote={sourceNote} accent={accent} secondary={emerald} monoFont={monoFont} />
      </div>
    </div>
  );
};

/** 94. SYS CACHE FLOW — Animated Cache Hit vs Cache Miss Sequence + HTTP Cache-Control Inspector */
export const SysCacheFlowEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = 'EDGE CACHING LIFECYCLE',
  number = 'HIT vs MISS',
  items = [],
  textLines = [],
  sourceNote = 'Source: MDN HTTP Caching (RFC 9111) · Cloudflare',
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Cache Hit vs Cache Miss Flow';
  const notes = (toList(items).length ? toList(items) : ['1st Visit (Miss): Fetch Origin + Store at Edge', 'Next Visits (Hit): Serve Directly From Edge PoP', 'Result: Lower Latency & Reduced Origin Load']).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 13, 195);
  const hitReveal = interpolate(localFrame, [Math.round(fps * 0.55), Math.round(fps * 1.45)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const accent = style.accent_color || '#38BDF8';
  const emerald = style.accent_secondary || '#22C55E';
  const warnCoral = '#F97316';
  const monoFont = getMonoFont(style);

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 700 : 1140,
          maxWidth: '100%',
          padding: compact ? 18 : 28,
          opacity: enter,
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? 12 : 18,
          background: isLightStyle(style) ? '#FFFFFF' : 'rgba(10, 17, 32, 0.94)',
          border: `1.5px solid ${accent}66`,
          boxShadow: glowShadow(style, 0.48),
        }),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: monoFont, fontSize: 12, fontWeight: 800, color: accent, letterSpacing: '0.12em' }}>
            <SceneIcon name={icon || 'network'} size={15} color={accent} />
            <span>{(subtitle || microLabel || 'HTTP CACHING').toUpperCase()}</span>
          </div>
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 23 : 34, fontWeight: 900, color: style.text_color || '#FFFFFF', marginTop: 2 }}>
            {heading}
          </div>
        </div>

        {/* Real HTTP Header Pill */}
        <div
          style={{
            padding: '8px 14px',
            borderRadius: 12,
            background: '#050A14',
            border: `1.5px solid ${emerald}66`,
            fontFamily: monoFont,
            fontSize: compact ? 11 : 13,
            fontWeight: 800,
            color: emerald,
          }}
        >
          Cache-Control: public, s-maxage=3600
        </div>
      </div>

      {/* Two Clear Request Paths: Cache Miss vs Cache Hit */}
      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : '1fr 1fr', gap: 14 }}>
        {/* Path 1: Cache Miss */}
        <div
          style={{
            padding: compact ? 14 : 18,
            borderRadius: 16,
            background: 'rgba(249,115,22,0.08)',
            border: `1.5px solid ${warnCoral}66`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: monoFont, fontSize: 12, fontWeight: 900, color: warnCoral }}>
            <span>PATH A · CACHE MISS</span>
            <span>FIRST REQUEST</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, fontFamily: monoFont, fontSize: compact ? 11 : 13, fontWeight: 800, color: '#F8FAFC' }}>
            <span style={{ padding: '7px 10px', borderRadius: 8, background: '#0F172A', border: `1px solid ${accent}66` }}>User</span>
            <span style={{ color: warnCoral }}>→</span>
            <span style={{ padding: '7px 10px', borderRadius: 8, background: '#0F172A', border: `1px solid ${warnCoral}88` }}>Edge PoP</span>
            <span style={{ color: warnCoral }}>→</span>
            <span style={{ padding: '7px 10px', borderRadius: 8, background: '#2A120C', border: `1px solid ${warnCoral}` }}>Origin</span>
          </div>
          <div style={{ fontFamily: getBodyFont(style, notes[0]), fontSize: compact ? 13 : 16, color: '#E2E8F0', fontWeight: 600 }}>
            {notes[0]}
          </div>
        </div>

        {/* Path 2: Cache Hit */}
        <div
          style={{
            padding: compact ? 14 : 18,
            borderRadius: 16,
            background: 'rgba(34,197,94,0.10)',
            border: `1.5px solid ${emerald}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            opacity: 0.45 + 0.55 * hitReveal,
            transform: `translateY(${((1 - hitReveal) * 10).toFixed(1)}px)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: monoFont, fontSize: 12, fontWeight: 900, color: emerald }}>
            <span>PATH B · CACHE HIT</span>
            <span>ORIGIN BYPASSED</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, fontFamily: monoFont, fontSize: compact ? 11 : 13, fontWeight: 800, color: '#F8FAFC' }}>
            <span style={{ padding: '7px 10px', borderRadius: 8, background: '#0F172A', border: `1px solid ${accent}66` }}>User</span>
            <span style={{ color: emerald }}>⇄</span>
            <span style={{ padding: '7px 12px', borderRadius: 8, background: '#052E16', border: `1.5px solid ${emerald}`, color: emerald }}>
              Local Edge Cache
            </span>
            <span style={{ padding: '7px 9px', borderRadius: 8, background: 'rgba(148,163,184,0.12)', color: '#64748B', textDecoration: 'line-through' }}>
              Origin
            </span>
          </div>
          <div style={{ fontFamily: getBodyFont(style, notes[1]), fontSize: compact ? 13 : 16, color: '#F8FAFC', fontWeight: 700 }}>
            {notes[1]}
          </div>
        </div>
      </div>

      {/* Bottom Summary Strip + Source */}
      {notes[2] && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: `${accent}18`,
            border: `1px solid ${accent}44`,
            fontFamily: getBodyFont(style, notes[2]),
            fontSize: compact ? 14 : 17,
            fontWeight: 700,
            color: '#F8FAFC',
          }}
        >
          {notes[2]}
        </div>
      )}

      <SysSourceBar sourceNote={sourceNote} accent={accent} secondary={emerald} monoFont={monoFont} />
    </div>
  );
};
