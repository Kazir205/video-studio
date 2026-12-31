import React from 'react';
import { spring } from 'remotion';
import type { ChartComponentProps } from './BarChartAnimated';

export const FunnelPyramid: React.FC<ChartComponentProps> = ({
  title = 'Conversion Pipeline Funnel',
  subtitle = 'User Journey Drop-off',
  unit = '%',
  accentColor = '#38BDF8',
  data = [
    { label: 'Impressions', value: 100 },
    { label: 'Engagement', value: 68 },
    { label: 'Studio Export', value: 42 },
    { label: 'Viral Share', value: 24 },
  ],
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 85 } });
  const rawList = Array.isArray(data) && data.length > 0 ? data : [
    { label: 'Stage 1', value: 100 },
    { label: 'Stage 2', value: 70 },
    { label: 'Stage 3', value: 40 },
  ];
  const normalized = rawList.map((d: any, idx: number) => {
    if (typeof d === 'object' && d !== null) {
      return {
        label: String(d.label || d.name || `Tier ${idx + 1}`),
        value: Number(d.value ?? d.val ?? Math.max(20, 100 - idx * 25)),
      };
    }
    return { label: `Tier ${idx + 1}`, value: Number(d) || Math.max(20, 100 - idx * 25) };
  });

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(15,23,42,0.92)', border: `1.5px solid ${accentColor}55`, display: 'flex', flexDirection: 'column', gap: 20, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 99, background: `${accentColor}22`, color: accentColor, fontSize: 13, fontWeight: 700 }}>{unit}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', marginTop: 8 }}>
        {normalized.map((d, i) => {
          const widthPct = Math.max(35, Math.round(d.value * anim));
          const op = 0.35 + (i * 0.18);
          return (
            <div key={d.label} style={{ width: `${widthPct}%`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderRadius: 12, background: `linear-gradient(135deg, ${accentColor}${Math.round(op * 255).toString(16)}, ${accentColor}22)`, border: `1px solid ${accentColor}55`, boxShadow: `0 4px 16px rgba(0,0,0,0.2)` }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>{d.label}</span>
              <span style={{ fontFamily: 'monospace', fontSize: 14, fontWeight: 800, color: accentColor }}>{Math.round(d.value * anim)}{unit}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
