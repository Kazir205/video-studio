import React from 'react';
import { spring } from 'remotion';
import type { ChartComponentProps } from './BarChartAnimated';

export const KpiTickerGrid: React.FC<ChartComponentProps> = ({
  title = 'Real-Time Studio Telemetry',
  subtitle = 'Key Performance Indicators',
  unit = 'Metrics',
  accentColor = '#F59E0B',
  data = [
    { label: 'Render Framerate', value: 60, color: '#F59E0B' },
    { label: 'Active Memory', value: 94, color: '#10B981' },
    { label: 'TTS Latency', value: 120, color: '#3B82F6' },
    { label: 'Cache Hit Rate', value: 99, color: '#8B5CF6' },
  ],
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 90 } });
  const rawDataContainer = data;
  const rawList = 
    Array.isArray(rawDataContainer) && rawDataContainer.length > 0
      ? rawDataContainer
      : (rawDataContainer as any)?.series ||
        (rawDataContainer as any)?.items ||
        (rawDataContainer as any)?.metrics ||
        (rawDataContainer as any)?.data || [
          { label: 'Metric 1', value: 95 },
          { label: 'Metric 2', value: 88 },
        ];
  const listArray = Array.isArray(rawList) ? rawList : [rawList];
  const normalized = listArray.map((d: any, idx: number) => {
    let val = 75 * (idx + 1);
    if (d !== null && typeof d === 'object') {
      const rawVal = d.value ?? d.val ?? d.metric ?? d.score;
      const num = Number(rawVal);
      if (Number.isFinite(num)) val = num;
    } else if (typeof d === 'number' && Number.isFinite(d)) {
      val = d;
    }
    const label = String(d?.label || d?.name || d?.title || `Metric ${idx + 1}`);
    return { label, value: Number.isFinite(val) ? val : 75 * (idx + 1), color: d?.color };
  });
  const safeNormalized = normalized.length > 0 ? normalized : [{ label: 'Metric 1', value: 75 }];

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(15,23,42,0.92)', border: `1.5px solid ${accentColor}55`, display: 'flex', flexDirection: 'column', gap: 20, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 99, background: `${accentColor}22`, color: accentColor, fontSize: 13, fontWeight: 700 }}>{unit}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 4 }}>
        {normalized.map((d, i) => (
          <div key={d.label} style={{ padding: 18, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 600 }}>{d.label}</span>
            <span style={{ fontFamily: 'monospace', fontSize: 28, fontWeight: 900, color: d.color || accentColor }}>{Math.round(d.value * anim)}</span>
            <span style={{ fontSize: 11, color: '#10B981', fontWeight: 700 }}>+12.4% vs last build</span>
          </div>
        ))}
      </div>
    </div>
  );
};
