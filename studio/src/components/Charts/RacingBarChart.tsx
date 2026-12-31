import React from 'react';
import { spring } from 'remotion';
import type { ChartComponentProps } from './BarChartAnimated';

export const RacingBarChart: React.FC<ChartComponentProps> = ({
  title = 'AI Model Benchmark Race',
  subtitle = 'Throughput Over Epochs',
  unit = 'TPS',
  accentColor = '#FF6B1A',
  data = [
    { label: 'GPT-4o mini', value: 85, color: '#3B82F6' },
    { label: 'Claude 3.5 Sonnet', value: 92, color: '#8B5CF6' },
    { label: 'Gemini 2.5 Flash', value: 98, color: '#10B981' },
    { label: 'Dokkho Neural', value: 110, color: '#FF6B1A' },
  ],
  highlightIndex = 3,
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 85 } });
  const rawList = Array.isArray(data) && data.length > 0 ? data : [
    { label: 'Model A', value: 85 },
    { label: 'Model B', value: 98 },
  ];
  const normalized = rawList.map((d: any, idx: number) => {
    if (typeof d === 'object' && d !== null) {
      return {
        label: String(d.label || d.name || `Model ${idx + 1}`),
        value: Number(d.value ?? d.val ?? 50 * (idx + 1)),
        color: d.color,
      };
    }
    return { label: `Model ${idx + 1}`, value: Number(d) || 50 * (idx + 1) };
  });

  const sorted = [...normalized].sort((a, b) => b.value - a.value);
  const maxVal = Math.max(...sorted.map((d) => d.value), 1);

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(15,23,42,0.92)', border: `1.5px solid ${accentColor}55`, display: 'flex', flexDirection: 'column', gap: 20, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 99, background: `${accentColor}22`, color: accentColor, fontSize: 13, fontWeight: 700 }}>{unit}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sorted.map((d, i) => {
          const isTop = i === 0;
          const barW = Math.max(15, Math.round((d.value / maxVal) * 100 * anim));
          const col = d.color || accentColor;
          return (
            <div key={d.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: isTop ? 700 : 500, color: isTop ? '#FFFFFF' : '#94A3B8' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: 'monospace', fontSize: 11, padding: '2px 6px', borderRadius: 4, background: 'rgba(255,255,255,0.08)', color: '#CBD5E1' }}>#{i + 1}</span>
                  {d.label}
                </span>
                <span style={{ fontFamily: 'monospace', color: isTop ? accentColor : '#FFFFFF', fontWeight: 700 }}>{Math.round(d.value * anim)} {unit}</span>
              </div>
              <div style={{ width: '100%', height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                <div style={{ width: `${barW}%`, height: '100%', borderRadius: 7, background: col, boxShadow: isTop ? `0 0 16px ${col}` : 'none' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
