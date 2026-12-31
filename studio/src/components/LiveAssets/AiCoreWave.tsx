import React from 'react';
import type { LiveAssetProps } from './catalog';

export const AiCoreWave: React.FC<LiveAssetProps> = ({ title = 'AI Neural Core', subtitle = 'Synthesizing 60fps', accentColor = '#EC4899', items = [], localFrame = 0 }) => {
  const bars = [0.4, 0.8, 0.6, 1.0, 0.7, 0.9, 0.5, 0.83];
  return (
    <div style={{ position: 'relative', width: '100%', padding: 24, borderRadius: 22, background: 'rgba(15,23,42,0.90)', border: `1.5px solid ${accentColor}66`, display: 'flex', flexDirection: 'column', gap: 14, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</span>
        <span style={{ width: 12, height: 12, borderRadius: 99, background: accentColor, boxShadow: `0 0 16px ${accentColor}` }} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{title}</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 40, padding: '0 4px' }}>
        {bars.map((b, i) => {
          const h = Math.max(8, b * 38 * Math.abs(Math.sin(localFrame * 0.12 + i)));
          return <div key={i} style={{ flex: 1, height: `${h}px`, borderRadius: 4, background: accentColor }} />;
        })}
      </div>
      {items[0] && <div style={{ fontSize: 13, color: '#94A3B8' }}>{items[0]}</div>}
    </div>
  );
};
