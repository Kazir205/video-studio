import React from 'react';
import { spring } from 'remotion';

export interface ChartComponentProps {
  title?: string;
  subtitle?: string;
  unit?: string;
  accentColor?: string;
  data?: Array<{ label: string; value: number; color?: string }> | any[];
  highlightIndex?: number;
  localFrame?: number;
  fps?: number;
  compact?: boolean;
}

export const BarChartAnimated: React.FC<ChartComponentProps> = ({
  title = 'Performance Benchmark',
  subtitle = 'Throughput Comparison',
  unit = 'req/s',
  accentColor = '#FF6B1A',
  data = [
    { label: 'Legacy Core', value: 1200 },
    { label: 'Standard API', value: 3400 },
    { label: 'DokkhoLab 60fps', value: 8900 },
  ],
  highlightIndex = 2,
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 90 } });
  const rawList = Array.isArray(data) && data.length > 0 ? data : [
    { label: 'Metric A', value: 1200 },
    { label: 'Metric B', value: 3400 },
    { label: 'Metric C', value: 8900 },
  ];
  const normalized = rawList.map((d: any, idx: number) => {
    if (typeof d === 'object' && d !== null) {
      return {
        label: String(d.label || d.name || `Item ${idx + 1}`),
        value: Number(d.value ?? d.val ?? 500 * (idx + 1)),
        color: d.color,
      };
    }
    return { label: `Item ${idx + 1}`, value: Number(d) || 500 * (idx + 1) };
  });
  const maxVal = Math.max(...normalized.map((d) => d.value), 1);

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(15,23,42,0.92)', border: `1.5px solid ${accentColor}55`, display: 'flex', flexDirection: 'column', gap: 20, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 99, background: `${accentColor}22`, color: accentColor, fontSize: 13, fontWeight: 700 }}>{unit}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
        {normalized.map((d, i) => {
          const isHigh = i === highlightIndex;
          const barW = Math.max(12, Math.round((d.value / maxVal) * 100 * anim));
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: isHigh ? 700 : 500, color: isHigh ? '#FFFFFF' : '#94A3B8' }}>
                <span>{d.label}</span>
                <span style={{ fontFamily: 'monospace', color: isHigh ? accentColor : '#FFFFFF' }}>{Math.round(d.value * anim).toLocaleString()} {unit}</span>
              </div>
              <div style={{ width: '100%', height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                <div style={{ width: `${barW}%`, height: '100%', borderRadius: 8, background: d.color || (isHigh ? accentColor : 'rgba(255,255,255,0.25)'), boxShadow: isHigh ? `0 0 16px ${accentColor}` : 'none' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
