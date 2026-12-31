import React from 'react';
import type { LiveAssetProps } from './catalog';

export const MetricRocket: React.FC<LiveAssetProps> = ({ title = 'Performance Surge', subtitle = '+340% LIFT', accentColor = '#3B82F6', items = [], localFrame = 0 }) => {
  const lift = Math.min(340, Math.floor(localFrame * 6));
  return (
    <div style={{ position: 'relative', width: '100%', padding: 24, borderRadius: 22, background: 'rgba(15,23,42,0.90)', border: `1.5px solid ${accentColor}66`, display: 'flex', flexDirection: 'column', gap: 12, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', color: accentColor, textTransform: 'uppercase' }}>{title}</span>
        <span style={{ fontSize: 22, padding: '4px 10px', borderRadius: 8, background: `${accentColor}22`, color: accentColor, fontWeight: 800 }}>🚀</span>
      </div>
      <div style={{ fontSize: 44, fontWeight: 900, fontFamily: 'monospace', color: '#FFFFFF' }}>+{lift}%</div>
      <svg width="100%" height="45" viewBox="0 0 350 45" fill="none">
        <path d="M 0 35 Q 100 10 200 25 T 350 5" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
      </svg>
      {items[0] && <div style={{ fontSize: 13, color: '#94A3B8' }}>{items[0]}</div>}
    </div>
  );
};
