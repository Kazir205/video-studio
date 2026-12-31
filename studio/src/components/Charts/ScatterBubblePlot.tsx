import React from 'react';
import { spring } from 'remotion';
import type { ChartComponentProps } from './BarChartAnimated';

export const ScatterBubblePlot: React.FC<ChartComponentProps> = ({
  title = 'AI Model Efficiency Matrix',
  subtitle = 'Speed vs. Intelligence',
  unit = 'Pts',
  accentColor = '#2DD4BF',
  data = [
    { label: 'Model A', value: 45 },
    { label: 'Model B', value: 72 },
    { label: 'Model C', value: 88 },
    { label: 'Dokkho Neural', value: 98 },
  ],
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 85 } });
  const rawList = Array.isArray(data) && data.length > 0 ? data : [
    { label: 'Node 1', value: 50 },
    { label: 'Node 2', value: 80 },
  ];
  const normalized = rawList.map((d: any, idx: number) => {
    if (typeof d === 'object' && d !== null) {
      return {
        label: String(d.label || d.name || `Point ${idx + 1}`),
        value: Number(d.value ?? d.val ?? 60 * (idx + 1)),
      };
    }
    return { label: `Point ${idx + 1}`, value: Number(d) || 60 * (idx + 1) };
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
      <div style={{ position: 'relative', width: '100%', height: 170, background: 'rgba(0,0,0,0.3)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        {normalized.map((d, i) => {
          const cx = 60 + i * 85;
          const cy = 140 - (d.value * 1.1 * anim);
          const r = 12 + (i * 4);
          const isTop = i === normalized.length - 1;
          return (
            <div key={d.label} style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: 99, background: isTop ? accentColor : 'rgba(255,255,255,0.25)', border: `2px solid ${isTop ? '#FFFFFF' : accentColor}`, display: 'grid', placeItems: 'center', boxShadow: isTop ? `0 0 20px ${accentColor}` : 'none', transform: `scale(${anim})` }}>
              <span style={{ fontSize: 9, fontWeight: 800, color: '#0B0F14' }}>{Math.round(d.value * anim)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
