import React from 'react';
import { Easing, Img, interpolate } from 'remotion';
import { evolvePath, getLength, getPointAtLength } from '@remotion/paths';
import { ThreeSceneCanvas } from './ThreeSceneCanvas';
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

/** 86. AI 3D NEURAL BRAIN — Real Three.js 3D neural mesh beside floating AI telemetry HUD panels */
export const Ai3DNeuralBrainEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '3D NEURAL ENGINE',
  number = '99.4%',
  unit = 'ATTENTION ACCURACY',
  items = [],
  textLines = [],
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Neural Transformer Architecture';
  const isLight = isLightStyle(style);
  const tags = (toList(items).length ? toList(items) : ['Self-Attention Heads', 'Latent Vector Space', '60fps WebGL 3D']).slice(0, 3);
  const enter = popSpring(localFrame, fps, 0, 12, 200);
  const tSec = localFrame / Math.max(1, fps);
  const cW = compact ? 360 : 470;
  const cH = compact ? 300 : 390;

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 700 : 1120,
          maxWidth: '100%',
          padding: compact ? 18 : 28,
          opacity: enter,
          transform: `scale(${(0.93 + 0.07 * enter).toFixed(4)})`,
          display: 'grid',
          gridTemplateColumns: compact ? '1fr' : '1.02fr 1.18fr',
          gap: compact ? 14 : 24,
          alignItems: 'center',
          background: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(6, 12, 26, 0.86)',
          border: `1.5px solid ${style.accent_color}55`,
          boxShadow: `0 28px 80px rgba(0,0,0,0.52), 0 0 42px ${style.accent_color}22`,
        }),
      }}
    >
      {/* Left: Live Three.js 3D WebGL Neural Constellation */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: cH,
          borderRadius: 22,
          overflow: 'hidden',
          isolation: 'isolate',
          background: 'radial-gradient(circle at 50% 48%, rgba(6,182,212,0.16) 0%, rgba(3,7,18,0.95) 78%)',
          border: `1px solid ${style.accent_color}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ThreeSceneCanvas
            variant="neural_network"
            timeSec={tSec}
            width={cW}
            height={cH}
            accentColor={style.accent_color || '#06B6D4'}
            secondaryColor={style.accent_secondary || '#8B5CF6'}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            zIndex: 4,
            top: 12,
            left: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 11px',
            borderRadius: 999,
            background: 'rgba(3,7,18,0.78)',
            border: `1px solid ${style.accent_color}66`,
            fontFamily: getMonoFont(style),
            fontSize: 11,
            fontWeight: 800,
            color: style.accent_color,
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: 99, background: style.accent_color, boxShadow: `0 0 10px ${style.accent_color}` }} />
          <span>WEBGL 3D · LIVE TENSOR</span>
        </div>
        {number && (
          <div
            style={{
              position: 'absolute',
              zIndex: 4,
              bottom: 12,
              right: 12,
              padding: '7px 14px',
              borderRadius: 12,
              background: 'rgba(3,7,18,0.84)',
              border: `1px solid ${style.accent_secondary}66`,
              fontFamily: getMonoFont(style),
              textAlign: 'right',
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 900, color: '#FFFFFF' }}>{number}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: style.accent_secondary, letterSpacing: '0.08em' }}>{unit}</div>
          </div>
        )}
      </div>

      {/* Right: Crisp Technical Breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 10 : 14 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: style.accent_secondary, letterSpacing: '0.12em' }}>
          <SceneIcon name={icon || 'brain'} size={16} color={style.accent_color} />
          <span>{(subtitle || microLabel || '3D AI CORE').toUpperCase()}</span>
        </div>

        <div
          style={{
            fontFamily: getDisplayFont(style, heading),
            fontSize: compact ? 25 : 38,
            fontWeight: 900,
            lineHeight: hasBangla(heading) ? 1.32 : 1.12,
            color: style.text_color,
          }}
        >
          {heading}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {tags.map((item, idx) => {
            const rp = popSpring(localFrame, fps, 4 + idx * 4, 13, 220);
            const active = Math.floor(tSec * 1.1) % tags.length === idx;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 11,
                  padding: compact ? '9px 12px' : '11px 16px',
                  borderRadius: 14,
                  background: active ? `${style.accent_color}1E` : isLight ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.05)',
                  border: `1.5px solid ${active ? style.accent_color : `${style.muted_color}33`}`,
                  boxShadow: active ? `0 0 22px ${style.accent_color}25` : 'none',
                  opacity: 0.72 + 0.28 * rp,
                  transform: `translateX(${((1 - rp) * 16).toFixed(1)}px)`,
                }}
              >
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    background: accentGradient(style),
                    color: '#060B14',
                    fontFamily: getMonoFont(style),
                    fontSize: 12,
                    fontWeight: 900,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  0{idx + 1}
                </div>
                <span style={{ fontFamily: getBodyFont(style, item), fontSize: compact ? 15 : 19, fontWeight: 700, color: style.text_color }}>
                  {item}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** 87. AI ARCHITECTURE FLOW — @remotion/paths evolving Bezier signal connectors + photon packets */
export const AiArchitectureFlowEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = 'MULTI-AGENT PIPELINE',
  number = '4 STAGE',
  items = [],
  textLines = [],
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Automated Token Pipeline';
  const isLight = isLightStyle(style);
  const steps = (toList(items).length ? toList(items) : ['Prompt Ingest', 'Vector RAG', 'Tool Execution', 'Verified Out']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 190);
  const drawProg = Math.min(1, smoothStep(localFrame, 2, 34, 0, 1));
  const tSec = localFrame / Math.max(1, fps);

  const svgW = 920;
  const svgH = 190;
  const pathStr = 'M 95 95 C 210 25, 275 165, 370 95 C 465 25, 535 165, 625 95 C 715 35, 765 130, 825 95';
  const evo = evolvePath(drawProg, pathStr);
  const totalLen = getLength(pathStr);
  const photonFrac = (tSec * 0.42) % 1;
  const photonPt = getPointAtLength(pathStr, photonFrac * totalLen) || { x: 95, y: 95 };
  const nodeXs = [95, 340, 585, 825];
  const nodeIcons = [icon || 'terminal', 'database', 'cpu', 'check-circle-2'];

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 700 : 1100,
          maxWidth: '100%',
          padding: compact ? 20 : 30,
          opacity: enter,
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? 14 : 20,
          background: isLight ? 'rgba(255,255,255,0.94)' : 'rgba(7, 13, 24, 0.88)',
          border: `1.5px solid ${style.accent_color}55`,
          boxShadow: glowShadow(style, 0.5),
        }),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: style.accent_color, letterSpacing: '0.14em' }}>
            {(subtitle || microLabel || 'SYSTEM ARCHITECTURE').toUpperCase()}
          </div>
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 36, fontWeight: 900, color: style.text_color, marginTop: 2 }}>
            {heading}
          </div>
        </div>
        <div
          style={{
            padding: '7px 14px',
            borderRadius: 999,
            background: `${style.accent_color}22`,
            border: `1px solid ${style.accent_color}66`,
            fontFamily: getMonoFont(style),
            fontSize: 13,
            fontWeight: 900,
            color: style.accent_color,
          }}
        >
          {number}
        </div>
      </div>

      {/* Animated Bezier Ribbon + Flowing Photons */}
      <div style={{ position: 'relative', width: '100%' }}>
        <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: compact ? 145 : 195, overflow: 'visible' }}>
          <defs>
            <linearGradient id="aiFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={style.accent_color} />
              <stop offset="100%" stopColor={style.accent_secondary} />
            </linearGradient>
          </defs>
          {/* Dim background rail */}
          <path d={pathStr} fill="none" stroke={`${style.muted_color}2E`} strokeWidth={5} strokeDasharray="8 8" />
          {/* Evolving active path */}
          <path
            d={pathStr}
            fill="none"
            stroke="url(#aiFlowGrad)"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={evo.strokeDasharray}
            strokeDashoffset={evo.strokeDashoffset}
          />
          {/* Traveling energy photon */}
          {drawProg > 0.35 && (
            <>
              <circle cx={photonPt.x} cy={photonPt.y} r={14} fill={style.accent_color} opacity={0.28} />
              <circle cx={photonPt.x} cy={photonPt.y} r={6} fill="#FFFFFF" />
            </>
          )}
          {/* Nodes anchored over rail */}
          {steps.map((_, idx) => {
            const x = nodeXs[idx] ?? 95 + idx * 240;
            const y = 95;
            const active = drawProg >= idx / Math.max(1, steps.length - 1) - 0.1;
            const distFromPhoton = Math.abs(photonPt.x - x);
            const lit = distFromPhoton < 75;
            return (
              <g key={idx}>
                <circle
                  cx={x}
                  cy={y}
                  r={lit ? 38 : 32}
                  fill={isLight ? '#FFFFFF' : '#0B1325'}
                  stroke={lit ? '#FFFFFF' : active ? style.accent_color : `${style.muted_color}55`}
                  strokeWidth={lit ? 4 : 2.5}
                />
                <text
                  x={x}
                  y={y + 6}
                  textAnchor="middle"
                  fill={lit ? style.accent_color : style.text_color}
                  fontSize={16}
                  fontWeight={900}
                  fontFamily="JetBrainsMonoLocal, monospace"
                >
                  0{idx + 1}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Labeled Step Cards Aligned Underneath Nodes */}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${steps.length}, 1fr)`, gap: 10, marginTop: 6 }}>
          {steps.map((lbl, idx) => {
            const rp = popSpring(localFrame, fps, 4 + idx * 5, 13, 210);
            const isActive = Math.floor((tSec * 1.15) % steps.length) === idx;
            return (
              <div
                key={idx}
                style={{
                  padding: compact ? '9px 10px' : '12px 14px',
                  borderRadius: 14,
                  background: isActive ? `${style.accent_color}22` : isLight ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.045)',
                  border: `1.5px solid ${isActive ? style.accent_color : `${style.muted_color}33`}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  opacity: 0.72 + 0.28 * rp,
                  transform: `translateY(${((1 - rp) * 10).toFixed(1)}px)`,
                }}
              >
                <SceneIcon name={nodeIcons[idx % nodeIcons.length]} size={16} color={isActive ? style.accent_color : style.accent_secondary} />
                <span style={{ fontFamily: getBodyFont(style, lbl), fontSize: compact ? 13 : 16, fontWeight: 700, color: style.text_color, lineHeight: 1.25 }}>
                  {lbl}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** 88. AI SCREEN ZOOM SPOTLIGHT — OS/IDE frame with dynamic smooth zoom-in pan + cursor click ring */
export const AiScreenZoomSpotEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = 'UI WORKFLOW ZOOM',
  number = '2.4X ZOOM',
  items = [],
  textLines = [],
  mediaSrc,
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Automated Execution Spotlight';
  const isLight = isLightStyle(style);
  const rows = (toList(items).length ? toList(items) : toList(textLines).length ? toList(textLines) : ['Prompt Analysis & Routing', 'Realtime Vector Lookup', 'Verified Build & Export']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 13, 190);
  const zoomT = interpolate(localFrame, [8, Math.round(fps * 1.45)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const camScale = 1 + zoomT * 0.13;
  const camX = -zoomT * 12;
  const camY = -zoomT * 6;
  const clickRipple = localFrame > Math.round(fps * 1.1) ? Math.min(1, (localFrame - Math.round(fps * 1.1)) / 14) : 0;

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 700 : 1120,
          maxWidth: '100%',
          padding: compact ? 16 : 24,
          opacity: enter,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          background: isLight ? '#FFFFFF' : '#080D18',
          border: `1.5px solid ${style.accent_color}55`,
          boxShadow: glowShadow(style, 0.55),
        }),
      }}
    >
      {/* Top Window Chrome + Zoom Indicator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${style.muted_color}26`, paddingBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: '#EF4444' }} />
            <span style={{ width: 10, height: 10, borderRadius: 99, background: '#FACC15' }} />
            <span style={{ width: 10, height: 10, borderRadius: 99, background: '#22C55E' }} />
          </div>
          <span style={{ fontFamily: getMonoFont(style), fontSize: 12, color: style.muted_color }}>
            {subtitle || 'DOKKHOLAB_AGENT_UI.TSX'}
          </span>
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, background: `${style.accent_color}22`, border: `1px solid ${style.accent_color}66`, fontFamily: getMonoFont(style), fontSize: 11, fontWeight: 800, color: style.accent_color }}>
          <SceneIcon name={icon || 'search'} size={13} color={style.accent_color} />
          <span>{number}</span>
        </div>
      </div>

      {/* Camera Zoomed Viewport (Sidebar + Focused Control Grid — crisp edges, zero text clipping) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: compact ? 270 : 385,
          borderRadius: 18,
          overflow: 'hidden',
          background: '#050812',
          border: `1px solid ${style.muted_color}33`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: '62% 54%',
            transform: `translate(${camX.toFixed(1)}px, ${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            display: 'grid',
            gridTemplateColumns: mediaSrc ? '220px 1fr 1fr' : '180px 1fr',
            gap: 16,
            padding: '20px 26px',
            alignItems: 'center',
          }}
        >
          {/* Simulated IDE / Studio Nav Sidebar so zoom naturally crops peripheral chrome instead of main text */}
          <div
            style={{
              height: '100%',
              borderRadius: 12,
              padding: 12,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              opacity: Math.max(0.32, 1 - zoomT * 0.58),
            }}
          >
            <div style={{ fontFamily: getMonoFont(style), fontSize: 10, fontWeight: 800, color: style.muted_color, letterSpacing: '0.1em' }}>
              WORKSPACE
            </div>
            {['Pipeline', '3D Stage', 'Tracker', 'Export'].map((nav, ni) => (
              <div
                key={nav}
                style={{
                  padding: '7px 10px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: getMonoFont(style),
                  fontWeight: ni === 2 ? 800 : 600,
                  color: ni === 2 ? style.accent_color : '#94A3B8',
                  background: ni === 2 ? `${style.accent_color}1A` : 'transparent',
                  border: ni === 2 ? `1px solid ${style.accent_color}55` : '1px solid transparent',
                }}
              >
                {nav}
              </div>
            ))}
          </div>

          {mediaSrc && (
            <div style={{ height: '100%', borderRadius: 12, overflow: 'hidden', border: `1px solid ${style.accent_color}44` }}>
              <Img src={mediaSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, minWidth: 0 }}>
            <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 18 : 24, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.18 }}>
              {heading}
            </div>
            {rows.map((r, i) => {
              const isSpot = i === Math.min(1, rows.length - 1);
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '9px 14px',
                    borderRadius: 12,
                    background: isSpot ? `${style.accent_color}28` : 'rgba(255,255,255,0.04)',
                    border: `1.5px solid ${isSpot ? style.accent_color : 'rgba(255,255,255,0.10)'}`,
                    opacity: isSpot ? 1 : Math.max(0.45, 1 - zoomT * 0.45),
                    boxShadow: isSpot ? `0 0 28px ${style.accent_color}38` : 'none',
                  }}
                >
                  <span style={{ fontFamily: getBodyFont(style, r), fontSize: compact ? 13 : 16, fontWeight: isSpot ? 800 : 600, color: '#F8FAFC' }}>
                    {r}
                  </span>
                  {isSpot && (
                    <span style={{ padding: '3px 9px', borderRadius: 999, background: style.accent_color, color: '#060B14', fontFamily: getMonoFont(style), fontSize: 10.5, fontWeight: 900, flexShrink: 0 }}>
                      ACTIVE
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Vignette Spotlight + Pointer Cursor Click Ring */}
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 64% 58%, transparent 32%, rgba(2,5,12,${(0.35 + 0.35 * zoomT).toFixed(2)}) 100%)`, pointerEvents: 'none' }} />
        <div
          style={{
            position: 'absolute',
            left: `${interpolate(zoomT, [0, 1], [35, 68]).toFixed(1)}%`,
            top: `${interpolate(zoomT, [0, 1], [28, 56]).toFixed(1)}%`,
            pointerEvents: 'none',
          }}
        >
          {clickRipple > 0 && clickRipple < 1 && (
            <div
              style={{
                position: 'absolute',
                left: -18,
                top: -18,
                width: 44,
                height: 44,
                borderRadius: 999,
                border: `2.5px solid ${style.accent_color}`,
                transform: `scale(${(0.5 + clickRipple * 1.4).toFixed(2)})`,
                opacity: 1 - clickRipple,
              }}
            />
          )}
          <svg width="26" height="26" viewBox="0 0 24 24" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.8))' }}>
            <path d="M4 2 L20 11 L13 13 L10 21 Z" fill="#FFFFFF" stroke="#0B0F14" strokeWidth={1.8} />
          </svg>
        </div>
      </div>
    </div>
  );
};

/** 89. AI GPU / STACK 3D — Exploded 3D silicon blades + stack breakdown cards */
export const AiGpuStack3DEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = 'COMPUTE STACK 3D',
  number = '4 LAYERS',
  unit = 'ZERO CLOUD LATENCY',
  items = [],
  textLines = [],
  icon,
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Full-Stack Local Compute';
  const isLight = isLightStyle(style);
  const layers = (toList(items).length ? toList(items) : ['WebGL 3D Shaders', 'Edge-TTS / Coqui Audio', 'Whisper Keyword Sync', 'Remotion 60fps MUX']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 12, 200);
  const tSec = localFrame / Math.max(1, fps);

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 700 : 1120,
          maxWidth: '100%',
          padding: compact ? 18 : 28,
          opacity: enter,
          display: 'grid',
          gridTemplateColumns: compact ? '1fr' : '1.08fr 1fr',
          gap: compact ? 14 : 24,
          alignItems: 'center',
          background: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(6, 12, 24, 0.86)',
          border: `1.5px solid ${style.accent_color}55`,
          boxShadow: glowShadow(style, 0.45),
        }),
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: style.accent_color, letterSpacing: '0.12em' }}>
          <SceneIcon name={icon || 'layers'} size={16} color={style.accent_color} />
          <span>{(subtitle || microLabel || 'COMPUTE ARCHITECTURE').toUpperCase()}</span>
        </div>
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 36, fontWeight: 900, color: style.text_color, lineHeight: 1.12 }}>
          {heading}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {layers.map((lay, i) => {
            const rp = popSpring(localFrame, fps, 3 + i * 4, 13, 210);
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: i === 0 ? `${style.accent_color}22` : isLight ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${i === 0 ? style.accent_color : `${style.muted_color}33`}`,
                  opacity: 0.75 + 0.25 * rp,
                  transform: `translateY(${((1 - rp) * 10).toFixed(1)}px)`,
                }}
              >
                <span style={{ fontFamily: getBodyFont(style, lay), fontSize: compact ? 14 : 18, fontWeight: 700, color: style.text_color }}>
                  L{layers.length - i} · {lay}
                </span>
                <span style={{ fontFamily: getMonoFont(style), fontSize: 11, fontWeight: 800, color: i === 0 ? style.accent_color : style.accent_secondary }}>
                  ACTIVE
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: compact ? 270 : 370,
          borderRadius: 22,
          overflow: 'hidden',
          isolation: 'isolate',
          background: 'radial-gradient(circle at 50% 50%, rgba(139,92,246,0.16) 0%, rgba(4,9,20,0.96) 78%)',
          border: `1px solid ${style.accent_secondary}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ThreeSceneCanvas
            variant="gpu_rack"
            timeSec={tSec}
            width={compact ? 360 : 460}
            height={compact ? 270 : 370}
            accentColor={style.accent_color || '#06B6D4'}
            secondaryColor={style.accent_secondary || '#8B5CF6'}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            zIndex: 4,
            bottom: 12,
            left: 12,
            right: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '7px 12px',
            borderRadius: 12,
            background: 'rgba(3,7,18,0.82)',
            border: `1px solid ${style.accent_color}44`,
            fontFamily: getMonoFont(style),
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          <span style={{ color: style.accent_color }}>{number}</span>
          <span style={{ color: '#CBD5E1' }}>{unit}</span>
        </div>
      </div>
    </div>
  );
};

/** 90. AI TERMINAL TRACE — Reasoning & tool-call live log + animated velocity curve */
export const AiTerminalTraceEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = 'AGENT EXECUTION TRACE',
  number = '142 TOK/S',
  items = [],
  textLines = [],
  style,
  localFrame,
  fps,
  compact,
  microLabel,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines) || 'Autonomous Agent Execution';
  const rawTrace = (toList(textLines).length ? toList(textLines) : toList(items).length ? toList(items) : [
    '[PLAN] Parsing user prompt & blueprint constraints',
    '[TOOL] Querying local Whisper + RAG index (14ms)',
    '[EXEC] Generating 60fps shader + scene graph',
    '[DONE] Verified MP4 stream ready (0 cloud errors)',
  ]).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 190);
  const sparkPath = 'M 10 56 Q 65 52, 110 38 T 205 26 T 300 10';
  const draw = Math.min(1, smoothStep(localFrame, 4, 34, 0, 1));
  const evo = evolvePath(draw, sparkPath);
  const blinkOn = Math.floor(localFrame / 10) % 2 === 0;

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 700 : 1080,
          maxWidth: '100%',
          padding: compact ? 18 : 26,
          opacity: enter,
          background: '#050912',
          border: `1.5px solid ${style.accent_color}66`,
          boxShadow: glowShadow(style, 0.52),
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 11.5, fontWeight: 800, color: style.accent_secondary, letterSpacing: '0.14em' }}>
            {(subtitle || microLabel || 'TERMINAL TRACE').toUpperCase()}
          </div>
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: '#F8FAFC' }}>
            {heading}
          </div>
        </div>

        {/* Live Evolving Throughput Curve */}
        <div style={{ padding: '8px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: `1px solid ${style.accent_color}44`, display: 'flex', alignItems: 'center', gap: 12 }}>
          <svg viewBox="0 0 310 64" style={{ width: compact ? 120 : 170, height: 40 }}>
            <path d={sparkPath} fill="none" stroke={style.accent_color} strokeWidth={4} strokeLinecap="round" strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} />
          </svg>
          <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 13 : 16, fontWeight: 900, color: style.accent_color }}>
            {number}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: compact ? 12 : 16, borderRadius: 14, background: '#02050B', border: '1px solid rgba(255,255,255,0.10)', fontFamily: getMonoFont(style) }}>
        {rawTrace.map((line, i) => {
          const revealStart = 3 + i * 8;
          const visibleFrac = Math.min(1, Math.max(0, (localFrame - revealStart) / 10));
          const shown = line.slice(0, Math.max(1, Math.round(line.length * visibleFrac)));
          const isCurrent = localFrame >= revealStart && (i === rawTrace.length - 1 || localFrame < revealStart + 10);
          return (
            <div
              key={i}
              style={{
                fontSize: compact ? 13 : 16.5,
                lineHeight: 1.45,
                color: line.includes('[DONE]') ? '#4ADE80' : line.includes('[TOOL]') ? style.accent_color : line.includes('[EXEC]') ? style.accent_secondary : '#E2E8F0',
                opacity: localFrame >= revealStart ? 1 : 0.16,
              }}
            >
              <span>$ {shown}</span>
              {isCurrent && blinkOn && (
                <span style={{ display: 'inline-block', width: 9, height: 16, background: style.accent_color, marginLeft: 4, verticalAlign: 'middle' }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
