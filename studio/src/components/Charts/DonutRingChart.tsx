import React from 'react';
import { spring } from 'remotion';
import type { ChartComponentProps } from './BarChartAnimated';

export const DonutRingChart: React.FC<ChartComponentProps> = ({
  title = 'System Efficiency',
  subtitle = 'Resource Allocation',
  unit = '%',
  accentColor = '#8B5CF6',
  data = [
    { label: 'Render GPU', value: 55, color: '#8B5CF6' },
    { label: 'Audio TTS', value: 25, color: '#3B82F6' },
    { label: 'SFX & Bed', value: 20, color: '#10B981' },
  ],
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 80 } });
  const rawList = Array.isArray(data) && data.length > 0 ? data : [
    { label: 'Segment A', value: 50, color: '#8B5CF6' },
    { label: 'Segment B', value: 50, color: '#3B82F6' },
  ];
  const normalized = rawList.map((d: any, idx: number) => {
    if (typeof d === 'object' && d !== null) {
      return {
        label: String(d.label || d.name || `S${idx + 1}`),
        value: Number(d.value ?? d.val ?? 33),
        color: d.color,
      };
    }
    return { label: `S${idx + 1}`, value: Number(d) || 33 };
  });

  let accum = 0;
  const total: number = normalized.reduce((s: number, d: { value: number }) => s + d.value, 1);

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(15,23,42,0.92)', border: `1.5px solid ${accentColor}55`, display: 'flex', flexDirection: 'column', gap: 20, color: '#F8FAFC' }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
        <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <svg width="130" height="130" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="14" />
          {normalized.map((d, i) => {
            const pct = (d.value / total) * anim;
            const strokeDasharray = `${pct * 238.76} 238.76`;
            const strokeDashoffset = -accum * 238.76;
            accum += pct;
            return (
              <circle
                key={i}
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke={d.color || accentColor}
                strokeWidth="14"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 50 50)"
              />
            );
          })}
          <text x="50" y="54" fill="#FFFFFF" fontSize="16" fontWeight="800" textAnchor="middle" fontFamily="monospace">100{unit}</text>
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          {normalized.map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: 99, background: d.color || accentColor }} />
                <span style={{ color: '#CBD5E1' }}>{d.label}</span>
              </div>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#FFFFFF' }}>{Math.round(d.value * anim)}{unit}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
