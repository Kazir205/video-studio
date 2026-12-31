import React from 'react';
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
  SceneIcon,
  smoothStep,
  toList,
} from './shared';

/** 62. QUADRANT MATRIX — 2x2 Cartesian X/Y scatter plot highlighting the winning upper-right quadrant */
export const QuadrantMatrixEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  chartLabels = [],
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'STRATEGIC QUADRANT';
  const pts = (toList(items).length ? toList(items) : ['Legacy Tool', 'Manual Ops', 'Hybrid Stack', 'Automated AI']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const coords = [
    { x: 110, y: 205, win: false },
    { x: 175, y: 120, win: false },
    { x: 315, y: 190, win: false },
    { x: 375, y: 65, win: true },
  ];

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 900, maxWidth: '100%', padding: compact ? 18 : 28, opacity: enter, display: 'flex', flexDirection: 'column', gap: 12 }) }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SceneIcon name={icon || 'target'} size={22} color={style.accent_color} />
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
        </div>
        {number && <span style={{ fontFamily: getMonoFont(style), fontSize: 16, fontWeight: 800, color: style.accent_color }}>{number}</span>}
      </div>

      <div style={{ position: 'relative', borderRadius: 18, padding: 12, background: `${style.accent_color}08`, border: `1px solid ${style.card_border}` }}>
        <svg viewBox="0 0 480 260" style={{ width: '100%', height: compact ? 190 : 250 }}>
          <rect x="240" y="14" width="224" height="114" rx="12" fill={`${style.accent_color}1C`} stroke={style.accent_color} strokeOpacity={0.45} strokeDasharray="5 5" />
          <line x1="240" y1="12" x2="240" y2="246" stroke={style.card_border} strokeWidth={2} />
          <line x1="24" y1="128" x2="466" y2="128" stroke={style.card_border} strokeWidth={2} />
          <text x="456" y="145" textAnchor="end" fill={style.muted_color} fontSize="11" fontWeight="700" fontFamily={getMonoFont(style)}>
            {(chartLabels?.[0] || 'SPEED →').toUpperCase()}
          </text>
          <text x="250" y="26" fill={style.accent_color} fontSize="11" fontWeight="800" fontFamily={getMonoFont(style)}>
            {(chartLabels?.[1] || 'HIGH IMPACT ↑').toUpperCase()}
          </text>
          {pts.map((lbl, i) => {
            const c = coords[i % coords.length];
            const p = popSpring(localFrame, fps, 4 + i * 5, 11, 210);
            return (
              <g key={i} opacity={p}>
                {c.win && <circle cx={c.x} cy={c.y} r={22} fill={style.accent_color} opacity={0.22} />}
                <circle cx={c.x} cy={c.y} r={c.win ? 10 : 7} fill={c.win ? style.accent_color : style.accent_secondary} stroke="#fff" strokeWidth={2} />
                <text x={c.x} y={c.y - 14} textAnchor="middle" fill={c.win ? style.accent_color : style.text_color} fontSize="13" fontWeight={c.win ? '900' : '700'} fontFamily={getBodyFont(style, lbl)}>
                  {lbl.slice(0, 22)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/** 63. LAYER STACK — Cascading isometric stack architecture bars (Foundation to Outcome) */
export const LayerStackEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  textLines = [],
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'ARCHITECTURE STACK';
  const rows = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 4);
  const displayRows = rows.length ? rows : ['Foundation Layer', 'Logic Router', 'Motion Chrome', 'Delivery Ready'];
  const enter = popSpring(localFrame, fps, 0, 14, 170);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 20 : 30, opacity: enter, display: 'flex', flexDirection: 'column', gap: 14 }) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SceneIcon name={icon || 'layers'} size={22} color={style.accent_color} />
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
        </div>
        {number && <span style={{ padding: '4px 12px', borderRadius: 99, background: `${style.accent_color}22`, color: style.accent_color, fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800 }}>{number}</span>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '6px 0' }}>
        {displayRows.map((row, idx) => {
          const p = popSpring(localFrame, fps, idx * 4, 12, 200);
          const isTop = idx === displayRows.length - 1;
          const insetPct = (displayRows.length - 1 - idx) * 3;
          return (
            <div
              key={idx}
              style={{
                marginLeft: `${insetPct}%`,
                marginRight: `${insetPct}%`,
                padding: compact ? '10px 16px' : '13px 22px',
                borderRadius: 14,
                background: isTop ? accentGradient(style) : `${style.accent_color}${12 + idx * 7}`,
                border: `1.5px solid ${isTop ? style.accent_color : style.card_border}`,
                boxShadow: isTop ? glowShadow(style, 0.5) : '0 6px 14px rgba(0,0,0,0.08)',
                color: isTop ? '#FFFFFF' : style.text_color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: p,
                transform: `translateY(${(1 - p) * 20}px)`,
              }}
            >
              <span style={{ fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, opacity: 0.85 }}>LAYER 0{idx + 1}</span>
              <span style={{ fontFamily: getBodyFont(style, row), fontSize: compact ? 16 : 20, fontWeight: 800 }}>{row}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 64. CODE DIFF — Red removed lines vs Green optimized lines in a crisp diff pane */
export const CodeDiffEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'BEFORE vs AFTER DIFF';
  const lines = (toList(items).length ? toList(items) : toList(textLines)).slice(0, 4);
  const oldLines = lines.slice(0, 2);
  const newLines = lines.slice(2).length ? lines.slice(2) : ['+ Automated multi-slide routing enabled', '+ Consistent locked narration voice'];
  const enter = popSpring(localFrame, fps, 0, 14, 180);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 900, maxWidth: '100%', padding: compact ? 18 : 26, opacity: enter, display: 'flex', flexDirection: 'column', gap: 12 }) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 20 : 30, fontWeight: 900, color: style.text_color }}>{heading}</div>
        {number && <span style={{ fontFamily: getMonoFont(style), fontSize: 14, fontWeight: 800, color: '#22C55E' }}>{number}</span>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, borderRadius: 14, padding: compact ? 12 : 16, background: '#090D14', border: '1px solid rgba(255,255,255,0.12)', fontFamily: getMonoFont(style), fontSize: compact ? 13 : 16 }}>
        {(oldLines.length ? oldLines : ['Legacy manual card loop (slow)', 'Repeated slide every 4 seconds']).map((ln, i) => (
          <div key={`old-${i}`} style={{ padding: '7px 12px', borderRadius: 8, background: 'rgba(239,68,68,0.14)', color: '#FCA5A5', opacity: smoothStep(localFrame, 3 + i * 3, 12 + i * 3) }}>
            - {ln.replace(/^[-+]\s*/, '')}
          </div>
        ))}
        {newLines.map((ln, i) => (
          <div key={`new-${i}`} style={{ padding: '7px 12px', borderRadius: 8, background: 'rgba(34,197,94,0.16)', color: '#86EFAC', borderLeft: '3px solid #22C55E', opacity: smoothStep(localFrame, 10 + i * 4, 18 + i * 4) }}>
            + {ln.replace(/^[-+]\s*/, '')}
          </div>
        ))}
      </div>
    </div>
  );
};

/** 65. FEATURE SCORECARD — Two-column capability checklist comparing Old Approach vs Automated Approach */
export const FeatureScorecardEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  items = [],
  chartLabels = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'CAPABILITY SCORECARD';
  const rows = (toList(items).length ? toList(items) : ['Non-Repeating Slides', 'Auto World Chrome', 'Locked Narrator Voice', 'Timed Smart Pop-Ups']).slice(0, 4);
  const leftHead = chartLabels?.[0] || 'OLD WORKFLOW';
  const rightHead = chartLabels?.[1] || 'THIS SYSTEM';
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 900, maxWidth: '100%', padding: compact ? 18 : 28, opacity: enter, display: 'flex', flexDirection: 'column', gap: 14 }) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
        {number && <span style={{ padding: '4px 12px', borderRadius: 99, background: accentGradient(style), color: '#fff', fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800 }}>{number}</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.7fr 0.7fr 0.7fr', gap: 8, paddingBottom: 6, borderBottom: `1.5px solid ${style.card_border}`, fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: style.muted_color }}>
        <span>FEATURE</span>
        <span style={{ textAlign: 'center' }}>{leftHead}</span>
        <span style={{ textAlign: 'center', color: style.accent_color }}>{rightHead}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {rows.map((row, idx) => {
          const p = popSpring(localFrame, fps, 3 + idx * 4, 12, 200);
          return (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.7fr 0.7fr 0.7fr', alignItems: 'center', padding: '9px 12px', borderRadius: 12, background: `${style.accent_color}09`, opacity: p }}>
              <span style={{ fontFamily: getBodyFont(style, row), fontSize: compact ? 15 : 19, fontWeight: 700, color: style.text_color }}>{row}</span>
              <span style={{ textAlign: 'center', color: '#EF4444', fontWeight: 900, fontSize: 18 }}>✕</span>
              <span style={{ textAlign: 'center', color: '#22C55E', fontWeight: 900, fontSize: 18 }}>✓</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 66. FLOW DECISION TREE — Root question diamond splitting cleanly into YES vs NO paths */
export const FlowDecisionTreeEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'DECISION PATH';
  const branches = toList(items);
  const yesBranch = branches[0] || 'Auto-route to tailored multi-slide world';
  const noBranch = branches[1] || 'Manual fallback & extra revision cycles';
  const enter = popSpring(localFrame, fps, 0, 14, 175);
  const leftP = popSpring(localFrame, fps, 6, 12, 200);
  const rightP = popSpring(localFrame, fps, 10, 12, 200);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 900, maxWidth: '100%', padding: compact ? 18 : 28, opacity: enter, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }) }}>
      <div style={{ padding: '12px 24px', borderRadius: 16, background: accentGradient(style), color: '#fff', fontFamily: getDisplayFont(style, heading), fontSize: compact ? 20 : 28, fontWeight: 900, textAlign: 'center', boxShadow: glowShadow(style, 0.5) }}>
        {heading}
      </div>

      <svg viewBox="0 0 500 54" style={{ width: compact ? 380 : 540, height: 48 }}>
        <path d="M 250 2 L 250 22 L 125 22 L 125 52" fill="none" stroke="#22C55E" strokeWidth={3} strokeDasharray={300} strokeDashoffset={300 * (1 - leftP)} />
        <path d="M 250 2 L 250 22 L 375 22 L 375 52" fill="none" stroke="#F59E0B" strokeWidth={3} strokeDasharray={300} strokeDashoffset={300 * (1 - rightP)} />
      </svg>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, width: '100%' }}>
        <div style={{ padding: compact ? 14 : 20, borderRadius: 18, background: 'rgba(34,197,94,0.12)', border: '1.5px solid rgba(34,197,94,0.45)', opacity: leftP }}>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 11.5, fontWeight: 900, color: '#22C55E', marginBottom: 6 }}>✓ OPTIMAL ROUTE</div>
          <div style={{ fontFamily: getBodyFont(style, yesBranch), fontSize: compact ? 15 : 19, fontWeight: 700, color: style.text_color }}>{yesBranch}</div>
        </div>
        <div style={{ padding: compact ? 14 : 20, borderRadius: 18, background: 'rgba(245,158,11,0.12)', border: '1.5px solid rgba(245,158,11,0.4)', opacity: rightP }}>
          <div style={{ fontFamily: getMonoFont(style), fontSize: 11.5, fontWeight: 900, color: '#F59E0B', marginBottom: 6 }}>! ALTERNATIVE</div>
          <div style={{ fontFamily: getBodyFont(style, noBranch), fontSize: compact ? 15 : 19, fontWeight: 700, color: style.text_color }}>{noBranch}</div>
        </div>
      </div>
    </div>
  );
};

/** 67. METRIC SPARKLINE — Big bold headline number paired with animated continuous Bezier trend curve */
export const MetricSparklineEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '+240%',
  unit = '',
  chartData = [16, 28, 24, 52, 68, 94],
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel) || 'LIVE TRAJECTORY';
  const vals = chartData.length >= 3 ? chartData.slice(0, 8) : [14, 28, 42, 65, 92];
  const maxV = Math.max(...vals, 1);
  const prog = smoothStep(localFrame, 4, 34);
  const pts = vals.map((v, i) => ({
    x: 20 + (i / Math.max(1, vals.length - 1)) * 460,
    y: 135 - (v / maxV) * 110,
  }));
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 20 : 32, opacity: enter, display: 'flex', flexDirection: 'column', gap: 12 }) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <SceneIcon name={icon || 'trending-up'} size={18} color={style.accent_color} />
            <span style={{ fontFamily: getMonoFont(style), fontSize: 12, fontWeight: 800, color: style.accent_color }}>{microLabel || 'TREND'}</span>
          </div>
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: getDisplayFont(style, number), fontSize: compact ? 36 : 56, fontWeight: 900, color: style.accent_color, lineHeight: 1 }}>{number}</div>
          {unit && <div style={{ fontFamily: getMonoFont(style), fontSize: 11.5, color: style.muted_color }}>{unit}</div>}
        </div>
      </div>

      <svg viewBox="0 0 500 150" style={{ width: '100%', height: compact ? 120 : 165 }}>
        <path d={d} fill="none" stroke={style.accent_color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={900} strokeDashoffset={900 * (1 - prog)} />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={i === pts.length - 1 ? 8 : 5} fill={i === pts.length - 1 ? style.accent_color : style.accent_secondary} stroke="#fff" strokeWidth={2} opacity={prog} />
        ))}
      </svg>
    </div>
  );
};

/** 68. POLL BARS — Audience survey / voting bar distribution */
export const PollBarsEffect: React.FC<EffectComponentProps> = ({
  title = '',
  items = [],
  chartData = [68, 22, 10],
  chartLabels = [],
  icon,
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'SURVEY BREAKDOWN';
  const labels = (chartLabels?.length ? chartLabels : toList(items)).slice(0, 4);
  const rows = labels.length ? labels : ['Dynamic Visuals', 'Clear Story Arc', 'Consistent Voice'];
  const vals = chartData.length ? chartData : [64, 24, 12];
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 640 : 880, maxWidth: '100%', padding: compact ? 20 : 30, opacity: enter, display: 'flex', flexDirection: 'column', gap: 14 }) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <SceneIcon name={icon || 'bar-chart-3'} size={22} color={style.accent_color} />
        <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 34, fontWeight: 900, color: style.text_color }}>{heading}</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.map((lbl, i) => {
          const pct = Math.min(100, Math.max(8, Number(vals[i] ?? (72 - i * 20))));
          const w = smoothStep(localFrame, 3 + i * 4, 26 + i * 4, 0, pct);
          const win = i === 0;
          return (
            <div key={i} style={{ position: 'relative', borderRadius: 14, padding: compact ? '11px 16px' : '14px 20px', background: `${style.accent_color}0A`, border: `1px solid ${win ? style.accent_color : style.card_border}`, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, width: `${w.toFixed(1)}%`, background: win ? `${style.accent_color}28` : `${style.accent_secondary}18` }} />
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: getBodyFont(style, lbl), fontSize: compact ? 15 : 19, fontWeight: win ? 800 : 600, color: style.text_color }}>{lbl}</span>
                <span style={{ fontFamily: getMonoFont(style), fontSize: compact ? 15 : 18, fontWeight: 900, color: win ? style.accent_color : style.muted_color }}>{Math.round(w)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 69. RECEIPT ITEMIZER — Monospace itemized ledger breaking down components into a final net result */
export const ReceiptItemizerEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '$0 FEE',
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items) || 'ITEMIZED SUMMARY';
  const rows = (toList(items).length ? toList(items) : ['World Selection · Instant', 'Slide Routing · 85 Types', 'Narrator Lock · Active']).slice(0, 4);
  const enter = popSpring(localFrame, fps, 0, 14, 175);

  return (
    <div style={{ ...cardSurface(style, { width: compact ? 580 : 720, maxWidth: '100%', padding: compact ? 20 : 32, opacity: enter, display: 'flex', flexDirection: 'column', gap: 12 }) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `2px dashed ${style.card_border}`, paddingBottom: 10 }}>
        <span style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 20 : 28, fontWeight: 900, color: style.text_color }}>{heading}</span>
        <span style={{ fontFamily: getMonoFont(style), fontSize: 12, color: style.muted_color }}>RECEIPT #01</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {rows.map((r, i) => {
          const p = smoothStep(localFrame, 3 + i * 4, 11 + i * 4);
          return (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: getMonoFont(style), fontSize: compact ? 13 : 16, color: style.text_color, opacity: p }}>
              <span>• {r}</span>
              <span style={{ color: '#22C55E', fontWeight: 800 }}>INCLUDED</span>
            </div>
          );
        })}
      </div>

      <div style={{ borderTop: `2px dashed ${style.card_border}`, paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: getMonoFont(style), fontSize: 13, fontWeight: 800, color: style.muted_color }}>NET OUTCOME</span>
        <span style={{ fontFamily: getDisplayFont(style, number), fontSize: compact ? 26 : 36, fontWeight: 900, color: style.accent_color }}>{number}</span>
      </div>
    </div>
  );
};
