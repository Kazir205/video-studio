import React from 'react';
import {
  EffectComponentProps,
  accentGradient,
  cardSurface,
  getBodyFont,
  getDisplayFont,
  getMonoFont,
  glowShadow,
  isLightStyle,
  parseNumericMetric,
  popSpring,
  resolveHeading,
  smoothStep,
  toList,
} from './shared';

/** 30. AUDIO SPECTRUM — Expressive live voice waveform equalizer + beat indicator */
export const AudioSpectrumEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '',
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel);
  const enter = popSpring(localFrame, fps, 0, 14, 170);
  const bars = 24;

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 400 : 890, padding: compact ? '20px 20px' : '46px 50px', textAlign: 'center', transform: `scale(${0.9 + 0.1 * enter})`, opacity: enter }) }}>
      {subtitle ? (
        <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, letterSpacing: '0.2em', color: style.accent_color }}>
          {subtitle}
        </div>
      ) : null}
      {heading ? (
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 52, fontWeight: 900, color: style.text_color, marginTop: compact ? 6 : 14 }}>
          {heading}
        </div>
      ) : null}
      <div style={{ height: compact ? 68 : 156, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: compact ? 5 : 10, marginTop: compact ? 14 : 32 }}>
        {Array.from({ length: bars }).map((_, i) => {
          const centerDist = 1 - Math.abs(i - bars / 2) / (bars / 2);
          const wave = 0.35 + 0.65 * Math.abs(Math.sin(localFrame * 0.22 + i * 0.55));
          const hPct = Math.round(18 + 82 * centerDist * wave);
          return (
            <div
              key={i}
              style={{
                width: compact ? 8 : 18,
                height: `${hPct}%`,
                borderRadius: 99,
                background: i % 3 === 0 ? accentGradient(style) : style.text_color,
                opacity: i % 3 === 0 ? 1 : 0.35,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

/** 31. PYRAMID FUNNEL — Tiered progressive narrowing conversion/filtering bars (supports chartData) */
export const PyramidFunnelEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  textLines = [],
  chartData,
  chartLabels,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, items, textLines);
  const srcList = toList(items).length ? toList(items) : toList(textLines);
  const labelFallback = chartLabels && chartLabels.length ? chartLabels : srcList;
  const tiers = (srcList.length ? srcList : labelFallback).slice(0, 4);
  const maxC = chartData && chartData.length ? Math.max(1, ...chartData) : 0;

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 400 : 880, padding: compact ? '18px 20px' : '44px 48px', display: 'flex', flexDirection: 'column', gap: compact ? 10 : 22, alignItems: 'center' }) }}>
      {heading ? (
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 19 : 44, fontWeight: 800, color: style.text_color }}>
          {heading}
        </div>
      ) : null}
      {tiers.map((tier, i) => {
        const s = popSpring(localFrame, fps, i * 8, 13, 170);
        const wPct =
          maxC > 0 && chartData && chartData[i] !== undefined
            ? Math.max(38, Math.min(100, Math.round((chartData[i] / maxC) * 100)))
            : Math.max(46, 100 - i * 16);
        const valTag = chartData && chartData[i] !== undefined ? ` (${chartData[i]})` : '';
        const isFinal = i === tiers.length - 1;
        return (
          <div
            key={i}
            style={{
              width: `${wPct}%`,
              padding: compact ? '10px 14px' : '22px 30px',
              borderRadius: compact ? 12 : 18,
              background: isFinal ? accentGradient(style) : (light ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.06)'),
              border: `1px solid ${isFinal ? style.accent_color : style.card_border}`,
              color: isFinal ? (light ? '#FFFFFF' : '#0B0F14') : style.text_color,
              fontFamily: getBodyFont(style, tier),
              fontSize: compact ? 13 : 27,
              fontWeight: 700,
              textAlign: 'center',
              transform: `scaleX(${s})`,
              opacity: s,
            }}
          >
            {tier}{valTag}
          </div>
        );
      })}
    </div>
  );
};

/** 32. QUOTE SPOTLIGHT — Oversized editorial quotation statement */
export const QuoteSpotlightEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const tLines = toList(textLines);
  const bodyQuote = heading || tLines[0] || '';
  const enter = popSpring(localFrame, fps, 0, 14, 160);
  const barGrow = smoothStep(localFrame, 2, 24);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 400 : 880, padding: compact ? '22px 22px' : '54px 56px', position: 'relative', transform: `scale(${0.92 + 0.08 * enter})`, opacity: enter }) }}>
      <div style={{ fontFamily: getDisplayFont(style), fontSize: compact ? 52 : 120, lineHeight: 0.7, fontWeight: 900, color: style.accent_color, opacity: 0.35 }}>
        “
      </div>
      <div style={{ display: 'flex', gap: compact ? 12 : 24, marginTop: compact ? 4 : 10 }}>
        <div style={{ width: compact ? 4 : 8, borderRadius: 99, background: accentGradient(style), transformOrigin: 'top', transform: `scaleY(${barGrow})`, flexShrink: 0 }} />
        <div>
          {bodyQuote ? (
            <div style={{ fontFamily: getDisplayFont(style, bodyQuote), fontSize: compact ? 20 : 48, fontWeight: 800, color: style.text_color, lineHeight: 1.24 }}>
              {bodyQuote}
            </div>
          ) : null}
          {subtitle ? (
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 19, letterSpacing: '0.18em', color: style.muted_color, marginTop: compact ? 10 : 24 }}>
              — {subtitle}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/** 33. MATRIX GRID — 2x2 bento quadrant scanner */
export const MatrixGridEffect: React.FC<EffectComponentProps> = ({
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
  const heading = resolveHeading(title, microLabel, items, textLines);
  const srcList = toList(items).length ? toList(items) : toList(textLines);
  const cells = srcList.slice(0, 4);
  const activeIdx = cells.length ? Math.floor(localFrame / 18) % cells.length : 0;

  return (
    <div style={{ width: compact ? 405 : 880, display: 'flex', flexDirection: 'column', gap: compact ? 10 : 22 }}>
      {heading ? (
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 19 : 44, fontWeight: 800, color: style.text_color, textAlign: 'center' }}>
          {heading}
        </div>
      ) : null}
      <div style={{ display: 'grid', gridTemplateColumns: cells.length === 1 ? '1fr' : '1fr 1fr', gap: compact ? 10 : 20 }}>
        {cells.map((cell, i) => {
          const s = popSpring(localFrame, fps, i * 5, 13, 180);
          const isHot = i === activeIdx;
          return (
            <div
              key={i}
              style={{
                ...cardSurface(style, {
                  padding: compact ? 14 : 32,
                  border: `2px solid ${isHot ? style.accent_color : style.card_border}`,
                  background: isHot ? (light ? `${style.accent_color}12` : `${style.accent_color}1A`) : style.card_bg,
                  boxShadow: isHot ? glowShadow(style, 0.7) : undefined,
                  transform: `scale(${(0.9 + 0.1 * s) * (isHot ? 1.02 : 1)})`,
                  opacity: s,
                }),
              }}
            >
              <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 9 : 17, color: isHot ? style.accent_color : style.muted_color }}>
                0{i + 1}
              </div>
              <div style={{ fontFamily: getDisplayFont(style, cell), fontSize: compact ? 14 : 30, fontWeight: 800, color: style.text_color, marginTop: compact ? 4 : 10, lineHeight: 1.26 }}>
                {cell}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 34. COUNTDOWN BURST — Expanding pulse rings with locked reveal */
export const CountdownBurstEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  subtitle = '',
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel);
  const s = popSpring(localFrame, fps, 0, 11, 200);
  const parsed = parseNumericMetric(number);
  const targetNum = parsed ? Math.round(parsed.value) : 3;
  const ringPhase = (localFrame % 36) / 36;
  const shown = number
    ? (localFrame < 12 ? String(targetNum + 2) : localFrame < 24 ? String(targetNum + 1) : number)
    : '';

  return (
    <div style={{ position: 'relative', width: compact ? 380 : 840, height: compact ? 225 : 480, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          position: 'absolute',
          width: (compact ? 120 : 280) * (1 + ringPhase * 0.9),
          height: (compact ? 120 : 280) * (1 + ringPhase * 0.9),
          borderRadius: 999,
          border: `2px solid ${style.accent_color}`,
          opacity: (1 - ringPhase) * 0.65,
        }}
      />
      {shown ? (
        <div style={{ fontFamily: getDisplayFont(style), fontSize: compact ? 64 : 152, fontWeight: 900, lineHeight: 0.95, color: style.accent_color, transform: `scale(${0.8 + 0.2 * s})` }}>
          {shown}
        </div>
      ) : null}
      {heading ? (
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 52, fontWeight: 900, color: style.text_color, marginTop: compact ? 6 : 16, textAlign: 'center' }}>
          {heading}
        </div>
      ) : null}
      {subtitle ? (
        <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 19, letterSpacing: '0.2em', color: style.muted_color, marginTop: compact ? 4 : 10 }}>
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
