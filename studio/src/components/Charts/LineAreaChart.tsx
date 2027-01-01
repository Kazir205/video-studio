import React from 'react';
import { spring } from 'remotion';
import type { ChartComponentProps } from './BarChartAnimated';

export const LineAreaChart: React.FC<ChartComponentProps> = ({
  title = 'Growth Velocity',
  subtitle = 'Retention Curve',
  unit = '%',
  accentColor = '#10B981',
  data = [
    { label: 'W1', value: 35 },
    { label: 'W2', value: 52 },
    { label: 'W3', value: 78 },
    { label: 'W4', value: 92 },
  ],
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 85 } });
  const rawDataContainer = data;
  const rawList = 
    Array.isArray(rawDataContainer) && rawDataContainer.length > 0
      ? rawDataContainer
      : (rawDataContainer as any)?.series ||
        (rawDataContainer as any)?.items ||
        (rawDataContainer as any)?.metrics ||
        (rawDataContainer as any)?.data || [
          { label: 'W1', value: 35 },
          { label: 'W2', value: 52 },
          { label: 'W3', value: 78 },
          { label: 'W4', value: 92 },
        ];
  const listArray = Array.isArray(rawList) ? rawList : [rawList];
  const normalized = listArray.map((d: any, idx: number) => {
    let val = 50 * (idx + 1);
    if (d !== null && typeof d === 'object') {
      const rawVal = d.value ?? d.val ?? d.metric ?? d.score;
      const num = Number(rawVal);
      if (Number.isFinite(num)) val = num;
    } else if (typeof d === 'number' && Number.isFinite(d)) {
      val = d;
    }
    const label = String(d?.label || d?.name || d?.title || `P${idx + 1}`);
    return { label, value: Number.isFinite(val) ? val : 50 * (idx + 1) };
  });
  const safeNormalized = normalized.length > 0 ? normalized : [{ label: 'P1', value: 50 }];

  const pts = safeNormalized.map((d, i) => {
    const x = 40 + i * 95;
    const safeVal = Number.isFinite(d.value) ? d.value : 50;
    const y = Math.max(10, Math.min(170, 160 - safeVal * 1.3 * anim));
    return { x: Number.isFinite(x) ? x : 40, y: Number.isFinite(y) ? y : 100, ...d };
  });

  const pathD = pts.reduce((acc: string, p: { x: number; y: number }, i: number) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`), '');

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(15,23,42,0.92)', border: `1.5px solid ${accentColor}55`, display: 'flex', flexDirection: 'column', gap: 16, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 99, background: `${accentColor}22`, color: accentColor, fontSize: 13, fontWeight: 700 }}>{unit}</span>
      </div>
      <svg width="100%" height="180" viewBox="0 0 380 180" fill="none">
        <path d={`${pathD} L 340 160 L 40 160 Z`} fill={accentColor} fillOpacity="0.18" />
        <path d={pathD} stroke={accentColor} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p: { x: number; y: number; label: string }, i: number) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="6" fill="#0B0F14" stroke={accentColor} strokeWidth="3" />
            <text x={p.x} y="176" fill="#94A3B8" fontSize="11" textAnchor="middle" fontFamily="monospace">{p.label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
};
