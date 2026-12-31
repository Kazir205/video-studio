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
  popSpring,
  resolveHeading,
  smoothStep,
  toList,
} from './shared';

/** 25. TIMELINE SPINE — Vertical progressive energy spine unlocking strictly this scene's milestones */
export const TimelineSpineEffect: React.FC<EffectComponentProps> = ({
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
  const srcItems = toList(items);
  const steps = (srcItems.length ? srcItems : toList(textLines)).slice(0, 4);
  const spineHeight = smoothStep(localFrame, 2, Math.max(20, steps.length * 14 + 12));

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 395 : 880, padding: compact ? '18px 20px' : '44px 48px' }) }}>
      {heading ? (
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 18 : 42, fontWeight: 800, color: style.text_color, marginBottom: compact ? 14 : 32 }}>
          {heading}
        </div>
      ) : null}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: compact ? 12 : 26, paddingLeft: compact ? 28 : 54 }}>
        <div
          style={{
            position: 'absolute',
            left: compact ? 9 : 17,
            top: compact ? 8 : 14,
            bottom: compact ? 8 : 14,
            width: compact ? 3 : 5,
            background: `${style.accent_color}28`,
            borderRadius: 99,
          }}
        >
          <div style={{ width: '100%', height: `${spineHeight * 100}%`, background: accentGradient(style), borderRadius: 99 }} />
        </div>

        {steps.map((item, i) => {
          const s = popSpring(localFrame, fps, 6 + i * 9, 13, 175);
          return (
            <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', transform: `translateX(${(1 - s) * 28}px)`, opacity: s }}>
              <div
                style={{
                  position: 'absolute',
                  left: compact ? -25 : -47,
                  width: compact ? 14 : 26,
                  height: compact ? 14 : 26,
                  borderRadius: 99,
                  background: accentGradient(style),
                  border: `3px solid ${style.card_bg}`,
                  boxShadow: glowShadow(style, 0.7),
                }}
              />
              <div
                style={{
                  flex: 1,
                  padding: compact ? '9px 12px' : '18px 24px',
                  borderRadius: compact ? 12 : 18,
                  background: light ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${style.card_border}`,
                  fontFamily: getBodyFont(style, item),
                  fontSize: compact ? 13 : 27,
                  fontWeight: 600,
                  color: style.text_color,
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

/** 26. NOTIFICATION WATERFALL — Cascading alert stack */
export const NotificationWaterfallEffect: React.FC<EffectComponentProps> = ({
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
  const srcItems = toList(items);
  const alerts = (srcItems.length ? srcItems : toList(textLines)).slice(0, 4);

  return (
    <div style={{ width: compact ? 395 : 860, display: 'flex', flexDirection: 'column', gap: compact ? 10 : 20, alignItems: 'center' }}>
      {heading ? (
        <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 11 : 20, letterSpacing: '0.18em', color: style.accent_color, fontWeight: 700 }}>
          {heading}
        </div>
      ) : null}
      {alerts.map((msg, i) => {
        const s = popSpring(localFrame, fps, i * 8, 12, 185);
        const tilt = i % 2 === 0 ? -0.8 : 0.8;
        return (
          <div
            key={i}
            style={{
              ...cardSurface(style, {
                width: '100%',
                padding: compact ? '11px 14px' : '24px 30px',
                display: 'flex',
                alignItems: 'center',
                gap: compact ? 10 : 20,
                transform: `translateY(${(1 - s) * 30}px) scale(${0.92 + 0.08 * s}) rotate(${tilt * (1 - s * 0.4)}deg)`,
                opacity: s,
              }),
            }}
          >
            <div
              style={{
                width: compact ? 28 : 54,
                height: compact ? 28 : 54,
                borderRadius: compact ? 9 : 16,
                background: accentGradient(style),
                color: light ? '#FFFFFF' : '#0B0F14',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: getMonoFont(style),
                fontSize: compact ? 12 : 24,
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              0{i + 1}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: getBodyFont(style, msg), fontSize: compact ? 13 : 27, fontWeight: 700, color: style.text_color }}>
                {msg}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** 27. BROWSER WINDOW — Modern web frame with animated URL bar and hero reveal */
export const BrowserWindowEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '',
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
  const srcItems = toList(items);
  const tLines = toList(textLines);
  const leadBody = srcItems[0] || tLines[0] || '';
  const enter = popSpring(localFrame, fps, 0, 14, 165);
  const load = smoothStep(localFrame, 4, 28);

  return (
    <div
      style={{
        ...cardSurface(style, {
          width: compact ? 405 : 900,
          overflow: 'hidden',
          transform: `scale(${0.88 + 0.12 * enter})`,
          opacity: enter,
        }),
      }}
    >
      <div
        style={{
          padding: compact ? '10px 14px' : '18px 26px',
          borderBottom: `1px solid ${style.card_border}`,
          display: 'flex',
          alignItems: 'center',
          gap: compact ? 10 : 18,
          background: light ? 'rgba(15,23,42,0.03)' : 'rgba(255,255,255,0.03)',
        }}
      >
        <div style={{ display: 'flex', gap: compact ? 5 : 8 }}>
          {[0, 1, 2].map((d) => (
            <div key={d} style={{ width: compact ? 8 : 12, height: compact ? 8 : 12, borderRadius: 99, background: style.muted_color, opacity: 0.45 }} />
          ))}
        </div>
        {subtitle ? (
          <div
            style={{
              flex: 1,
              padding: compact ? '4px 10px' : '8px 18px',
              borderRadius: 999,
              background: light ? '#FFFFFF' : 'rgba(0,0,0,0.28)',
              border: `1px solid ${style.card_border}`,
              fontFamily: getMonoFont(style),
              fontSize: compact ? 10 : 18,
              color: style.muted_color,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
      <div style={{ height: compact ? 2 : 4, width: `${load * 100}%`, background: accentGradient(style) }} />
      <div style={{ padding: compact ? 20 : 48, display: 'flex', flexDirection: 'column', gap: compact ? 10 : 22 }}>
        {heading ? (
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 24 : 58, fontWeight: 900, color: style.text_color, lineHeight: 1.08 }}>
            {heading}
          </div>
        ) : null}
        {leadBody ? (
          <div style={{ fontFamily: getBodyFont(style, leadBody), fontSize: compact ? 13 : 27, color: style.muted_color, lineHeight: 1.4 }}>
            {leadBody}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** 28. GLITCH REVEAL — Controlled RGB chroma slice settling crisply onto headline */
export const GlitchRevealEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel);
  const lock = smoothStep(localFrame, 0, 18);
  const jitter = localFrame < 18 ? Math.sin(localFrame * 3.7) * (1 - lock) * (compact ? 10 : 26) : 0;
  const s = popSpring(localFrame, fps, 0, 14, 190);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 395 : 880, padding: compact ? '24px 20px' : '58px 54px', textAlign: 'center', position: 'relative', overflow: 'hidden' }) }}>
      {number ? (
        <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 19, letterSpacing: '0.22em', color: style.accent_color, marginBottom: compact ? 8 : 18 }}>
          {number}
        </div>
      ) : null}
      {heading ? (
        <div style={{ position: 'relative', display: 'inline-block', transform: `scale(${0.92 + 0.08 * s})` }}>
          {jitter !== 0 && (
            <>
              <div style={{ position: 'absolute', inset: 0, fontFamily: getDisplayFont(style, heading), fontSize: compact ? 28 : 70, fontWeight: 900, color: '#22D3EE', transform: `translate(${jitter}px, -2px)`, opacity: 0.72 }}>
                {heading}
              </div>
              <div style={{ position: 'absolute', inset: 0, fontFamily: getDisplayFont(style, heading), fontSize: compact ? 28 : 70, fontWeight: 900, color: style.accent_color, transform: `translate(${-jitter}px, 2px)`, opacity: 0.72 }}>
                {heading}
              </div>
            </>
          )}
          <div style={{ position: 'relative', fontFamily: getDisplayFont(style, heading), fontSize: compact ? 28 : 70, fontWeight: 900, color: style.text_color, lineHeight: 1.08 }}>
            {heading}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** 29. CARD FAN — Three stacked depth cards fanning cleanly in perspective */
export const CardFanEffect: React.FC<EffectComponentProps> = ({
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
  const fan = popSpring(localFrame, fps, 4, 12, 160);
  const srcList = toList(items).length ? toList(items) : toList(textLines);
  const cards = (srcList.length ? srcList : heading ? [heading] : []).slice(0, 3);

  return (
    <div style={{ position: 'relative', width: compact ? 395 : 880, height: compact ? 215 : 460, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {cards.map((text, idx) => {
        const offset = cards.length === 1 ? 0 : idx - 1;
        const angle = offset * 10 * fan;
        const shiftX = offset * (compact ? 68 : 165) * fan;
        const shiftY = Math.abs(offset) * (compact ? 12 : 26) * fan;
        const isFront = cards.length === 1 || idx === 1;
        return (
          <div
            key={idx}
            style={{
              ...cardSurface(style, {
                position: 'absolute',
                width: compact ? 210 : 470,
                padding: compact ? 16 : 38,
                zIndex: isFront ? 5 : 2,
                border: `2px solid ${isFront ? style.accent_color : style.card_border}`,
                boxShadow: isFront ? glowShadow(style, 0.9) : undefined,
                transform: `translate(${shiftX}px, ${shiftY}px) rotate(${angle}deg) scale(${isFront ? 1 : 0.92})`,
              }),
            }}
          >
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 9 : 17, color: isFront ? style.accent_color : style.muted_color, letterSpacing: '0.15em' }}>
              0{idx + 1}
            </div>
            <div style={{ fontFamily: getDisplayFont(style, text), fontSize: compact ? 15 : 34, fontWeight: 800, color: style.text_color, marginTop: compact ? 6 : 14, lineHeight: 1.25 }}>
              {text}
            </div>
          </div>
        );
      })}
    </div>
  );
};
