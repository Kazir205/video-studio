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

/** 20. KINETIC TYPOGRAPHY — Borderless monumental type with outlined/solid alternation & highlight wipe */
export const KineticTypographyEffect: React.FC<EffectComponentProps> = ({
  title = '',
  textLines = [],
  subtitle = '',
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const light = isLightStyle(style);
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const linesArr = toList(textLines);
  const words = [heading, ...linesArr].filter(Boolean).slice(0, 3);
  const wipe = smoothStep(localFrame, 10, 34);

  return (
    <div style={{ width: compact ? 400 : 900, display: 'flex', flexDirection: 'column', gap: compact ? 8 : 20, alignItems: 'center' }}>
      {words.map((line, i) => {
        const s = popSpring(localFrame, fps, i * 6, 13, 185);
        const isMiddle = i === 1;
        return (
          <div
            key={i}
            style={{
              position: 'relative',
              padding: isMiddle ? (compact ? '4px 16px' : '8px 34px') : 0,
              transform: `translateY(${(1 - s) * 32}px) scale(${0.92 + 0.08 * s})`,
              opacity: s,
            }}
          >
            {isMiddle && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: compact ? 10 : 18,
                  background: accentGradient(style),
                  transformOrigin: 'left center',
                  transform: `scaleX(${wipe})`,
                  boxShadow: glowShadow(style, 0.8),
                }}
              />
            )}
            <div
              style={{
                position: 'relative',
                fontFamily: getDisplayFont(style, line),
                fontSize: compact ? (i === 0 ? 30 : 24) : (i === 0 ? 84 : 68),
                fontWeight: 900,
                letterSpacing: '-0.03em',
                lineHeight: 1.04,
                textAlign: 'center',
                color: isMiddle
                  ? (light ? '#FFFFFF' : '#0B0F14')
                  : i === 2
                    ? 'transparent'
                    : style.text_color,
                WebkitTextStroke: i === 2 ? `${compact ? 1.5 : 3}px ${style.text_color}` : undefined,
              }}
            >
              {line}
            </div>
          </div>
        );
      })}
      {subtitle ? (
        <div
          style={{
            marginTop: compact ? 6 : 16,
            fontFamily: getMonoFont(style),
            fontSize: compact ? 10 : 20,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: style.accent_color,
            opacity: popSpring(localFrame, fps, 18, 16, 150),
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};

/** 21. SPLIT VERSUS — Asymmetric Old vs New dual-pane comparison card */
export const SplitVersusEffect: React.FC<EffectComponentProps> = ({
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
  const leftIn = popSpring(localFrame, fps, 0, 14, 160);
  const rightIn = popSpring(localFrame, fps, 10, 12, 180);
  const vsSpin = popSpring(localFrame, fps, 6, 11, 200);
  const leftText = srcList[0] || '';
  const rightText = srcList[1] || '';

  return (
    <div style={{ width: compact ? 410 : 920, display: 'flex', flexDirection: 'column', gap: compact ? 12 : 24, alignItems: 'center' }}>
      {heading ? (
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 46, fontWeight: 800, color: style.text_color, textAlign: 'center' }}>
          {heading}
        </div>
      ) : null}
      <div style={{ position: 'relative', width: '100%', display: 'flex', gap: compact ? 12 : 24, alignItems: 'stretch' }}>
        {leftText ? (
          <div
            style={{
              ...cardSurface(style, {
                flex: 1,
                padding: compact ? 16 : 36,
                opacity: 0.72 * leftIn,
                transform: `translateX(${(1 - leftIn) * -36}px)`,
              }),
            }}
          >
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: style.muted_color, letterSpacing: '0.16em' }}>
              A
            </div>
            <div style={{ fontFamily: getBodyFont(style, leftText), fontSize: compact ? 14 : 30, fontWeight: 600, color: style.muted_color, marginTop: compact ? 8 : 18, lineHeight: 1.35 }}>
              {leftText}
            </div>
          </div>
        ) : null}

        {rightText ? (
          <div
            style={{
              ...cardSurface(style, {
                flex: 1,
                padding: compact ? 16 : 36,
                border: `2px solid ${style.accent_color}`,
                boxShadow: glowShadow(style, 0.9),
                transform: `translateX(${(1 - rightIn) * 36}px) scale(${0.95 + 0.05 * rightIn})`,
                opacity: rightIn,
              }),
            }}
          >
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: style.accent_color, letterSpacing: '0.16em', fontWeight: 700 }}>
              B
            </div>
            <div style={{ fontFamily: getDisplayFont(style, rightText), fontSize: compact ? 15 : 32, fontWeight: 800, color: style.text_color, marginTop: compact ? 8 : 18, lineHeight: 1.32 }}>
              {rightText}
            </div>
          </div>
        ) : null}

        {leftText && rightText ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(-50%, -50%) scale(${vsSpin}) rotate(${(1 - vsSpin) * -120}deg)`,
              width: compact ? 36 : 74,
              height: compact ? 36 : 74,
              borderRadius: 999,
              background: accentGradient(style),
              color: light ? '#FFFFFF' : '#0B0F14',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: getMonoFont(style),
              fontSize: compact ? 12 : 24,
              fontWeight: 900,
              boxShadow: glowShadow(style, 1.1),
            }}
          >
            VS
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** 22. CODE TERMINAL — Line-by-line typed CLI / script terminal with cursor */
export const CodeTerminalEffect: React.FC<EffectComponentProps> = ({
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
  const enter = popSpring(localFrame, fps, 0, 14, 170);
  const srcLines = toList(textLines).length ? toList(textLines) : toList(items);
  const lines = (srcLines.length ? srcLines : heading ? [heading] : []).slice(0, 4);
  const blink = Math.floor(localFrame / 15) % 2 === 0;

  return (
    <div
      style={{
        width: compact ? 400 : 880,
        borderRadius: style.corner_radius,
        background: '#090D12',
        border: `1.5px solid ${style.accent_color}55`,
        boxShadow: glowShadow(style, 0.75),
        overflow: 'hidden',
        transform: `scale(${0.88 + 0.12 * enter})`,
        opacity: enter,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: compact ? '10px 14px' : '18px 28px',
          background: 'rgba(255,255,255,0.04)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div style={{ display: 'flex', gap: compact ? 6 : 10 }}>
          {['#FF5F56', '#FFBD2E', '#27C93F'].map((c) => (
            <div key={c} style={{ width: compact ? 9 : 14, height: compact ? 9 : 14, borderRadius: 99, background: c }} />
          ))}
        </div>
        {heading ? (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: '#94A3B8' }}>
            {heading}
          </div>
        ) : null}
      </div>

      <div style={{ padding: compact ? 16 : 36, display: 'flex', flexDirection: 'column', gap: compact ? 8 : 18 }}>
        {lines.map((line, i) => {
          const reveal = smoothStep(localFrame, i * 10, i * 10 + 16);
          const chars = Math.max(1, Math.round(line.length * reveal));
          const isSuccess = line.includes('[OK]') || (lines.length > 1 && i === lines.length - 1);
          return (
            <div
              key={i}
              style={{
                fontFamily: getMonoFont(style),
                fontSize: compact ? 12 : 25,
                color: isSuccess ? '#34D399' : i === 0 ? style.accent_secondary : '#E2E8F0',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {line.slice(0, chars)}
              {i === Math.min(lines.length - 1, Math.floor(localFrame / 14)) && blink ? ' ▋' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 23. KPI TRIO — Three bento metric pillars counting up with real chartData/chartLabels */
export const KpiTrioEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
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
  const heading = resolveHeading(title, microLabel, items, textLines);
  const srcList = toList(items).length ? toList(items) : toList(textLines);
  const hasChart = Boolean(chartData && chartData.length >= 2);
  const cols = hasChart
    ? (chartData || []).slice(0, 3).map((v, idx) => `${v} ${(chartLabels && chartLabels[idx]) || srcList[idx] || `KPI ${idx + 1}`}`)
    : (srcList.length ? srcList : number ? [number] : []).slice(0, 3);
  const maxChart = hasChart ? Math.max(1, ...(chartData || [100])) : 100;
  return (
    <div style={{ width: compact ? 410 : 920, display: 'flex', flexDirection: 'column', gap: compact ? 12 : 24 }}>
      {heading ? (
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 20 : 44, fontWeight: 800, color: style.text_color, textAlign: 'center' }}>
          {heading}
        </div>
      ) : null}
      <div style={{ display: 'flex', gap: compact ? 10 : 20 }}>
        {cols.map((raw, i) => {
          const s = popSpring(localFrame, fps, i * 6, 13, 175);
          const countProg = smoothStep(localFrame, i * 5 + 4, i * 5 + 32);
          const parts = raw.split(' ');
          const lead = parts[0] || '';
          const parsed = parseNumericMetric(lead);
          const displayNum = parsed
            ? `${parsed.prefix}${(parsed.value * countProg).toFixed(parsed.decimals)}${parsed.suffix}`
            : lead;
          const label = parts.slice(1).join(' ');
          const barPct = hasChart ? Math.max(16, Math.min(100, Math.round((((chartData || [])[i] || 0) / maxChart) * 100))) : Math.round(70 + i * 12);
          return (
            <div
              key={i}
              style={{
                ...cardSurface(style, {
                  flex: 1,
                  padding: compact ? 14 : 30,
                  transform: `translateY(${(1 - s) * 28}px) scale(${0.92 + 0.08 * s})`,
                  opacity: s,
                  borderColor: i === 0 ? style.accent_color : style.card_border,
                }),
              }}
            >
              <div style={{ fontFamily: getDisplayFont(style, displayNum), fontSize: compact ? 24 : 56, fontWeight: 900, color: i === 0 ? style.accent_color : style.text_color }}>
                {displayNum}
              </div>
              {label ? (
                <div style={{ fontFamily: getBodyFont(style, label), fontSize: compact ? 11 : 22, color: style.muted_color, marginTop: compact ? 4 : 10, fontWeight: 600 }}>
                  {label}
                </div>
              ) : null}
              <div style={{ marginTop: compact ? 8 : 16, height: compact ? 4 : 7, borderRadius: 99, background: `${style.accent_color}22`, overflow: 'hidden' }}>
                <div style={{ width: `${barPct * countProg}%`, height: '100%', background: accentGradient(style), borderRadius: 99 }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 24. RADIAL GAUGE — Precision SVG progress ring with live counter (supports chartData) */
export const RadialGaugeEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  subtitle = '',
  items = [],
  chartData,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel);
  const enter = popSpring(localFrame, fps, 0, 14, 165);
  const prog = smoothStep(localFrame, 6, 40);
  const fallbackChartVal = chartData && chartData.length ? chartData[chartData.length - 1] : undefined;
  const parsed = parseNumericMetric(number || (fallbackChartVal !== undefined ? `${fallbackChartVal}%` : ''));
  const pct = parsed ? Math.min(100, Math.max(12, parsed.value <= 10 ? parsed.value * 10 : parsed.value)) : 85;
  const shown = parsed ? `${parsed.prefix}${(parsed.value * prog).toFixed(parsed.decimals)}${parsed.suffix}` : (number || '85%');
  const tags = toList(items).slice(0, 3);

  const size = compact ? 168 : 390;
  const stroke = compact ? 12 : 24;
  const radius = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - (pct / 100) * prog);

  return (
    <div style={{ ...cardSurface(style, { padding: compact ? '18px 26px' : '46px 64px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: compact ? 10 : 24, transform: `scale(${0.86 + 0.14 * enter})`, opacity: enter }) }}>
      <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={`${style.accent_color}22`} strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={style.accent_color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div style={{ position: 'absolute', textAlign: 'center' }}>
          {shown ? (
            <div style={{ fontFamily: getDisplayFont(style), fontSize: compact ? 36 : 86, fontWeight: 900, color: style.text_color, lineHeight: 1 }}>
              {shown}
            </div>
          ) : null}
          {subtitle ? (
            <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 9 : 17, letterSpacing: '0.16em', color: style.accent_color, marginTop: compact ? 4 : 8 }}>
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>
      {heading ? (
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 16 : 36, fontWeight: 800, color: style.text_color, textAlign: 'center' }}>
          {heading}
        </div>
      ) : null}
      {tags.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {tags.map((tg, i) => (
            <span key={i} style={{ padding: '4px 12px', borderRadius: 99, background: `${style.accent_color}18`, color: style.text_color, fontFamily: getBodyFont(style, tg), fontSize: compact ? 11 : 16, fontWeight: 600 }}>
              {tg}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
