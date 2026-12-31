import React from 'react';
import { spring } from 'remotion';
import type { ChartComponentProps } from './BarChartAnimated';

export const ComparisonVersus: React.FC<ChartComponentProps> = ({
  title = 'Legacy Architecture vs DokkhoLab Studio',
  subtitle = 'Performance Showdown',
  unit = 'x',
  accentColor = '#FF3B6B',
  data = [
    { label: 'Legacy', value: 1.0 },
    { label: 'DokkhoLab', value: 8.5 },
  ],
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 90 } });
  const rawList = Array.isArray(data) && data.length > 0 ? data : [
    { label: 'Standard', value: 1.0 },
    { label: 'Optimized', value: 8.5 },
  ];
  const oldVal = Number(rawList[0]?.value ?? rawList[0] ?? 1.0);
  const newVal = Number(rawList[1]?.value ?? rawList[1] ?? 8.5);

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(15,23,42,0.92)', border: `1.5px solid ${accentColor}55`, display: 'flex', flexDirection: 'column', gap: 20, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 99, background: `${accentColor}22`, color: accentColor, fontSize: 13, fontWeight: 700 }}>VS</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 6 }}>
        <div style={{ padding: 20, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#94A3B8' }}>{rawList[0]?.label || 'Standard Method'}</span>
          <span style={{ fontFamily: 'monospace', fontSize: 36, fontWeight: 900, color: '#94A3B8' }}>{Math.round(oldVal * anim)}x</span>
          <span style={{ fontSize: 12, color: '#64748B' }}>Standard Pipeline</span>
        </div>
        <div style={{ padding: 20, borderRadius: 16, background: `${accentColor}18`, border: `1.5px solid ${accentColor}`, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: `0 0 24px ${accentColor}33` }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: accentColor }}>{rawList[1]?.label || 'DokkhoLab Studio'}</span>
          <span style={{ fontFamily: 'monospace', fontSize: 36, fontWeight: 900, color: accentColor }}>{(newVal * anim).toFixed(1)}x</span>
          <span style={{ fontSize: 12, color: '#F8FAFC', fontWeight: 600 }}>Zero-Lag Accelerated</span>
        </div>
      </div>
    </div>
  );
};
