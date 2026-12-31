import React from 'react';
import type { LiveAssetProps } from './catalog';

export const NetworkPulse: React.FC<LiveAssetProps> = ({ title = 'Network Pulse', subtitle = 'Nodes & Packets', accentColor = '#FF6B1A', items = [], localFrame = 0 }) => {
  const pulse = Math.sin(localFrame * 0.1) * 0.3 + 0.7;
  return (
    <div style={{ position: 'relative', width: '100%', padding: 24, borderRadius: 20, background: 'rgba(15,23,42,0.85)', border: `1.5px solid ${accentColor}55`, display: 'flex', flexDirection: 'column', gap: 14, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.1em', color: accentColor, textTransform: 'uppercase' }}>{subtitle || 'MESH STATUS'}</span>
        <span style={{ width: 10, height: 10, borderRadius: 99, background: accentColor, boxShadow: `0 0 12px ${accentColor}`, opacity: pulse }} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 800 }}>{title}</div>
      <svg width="100%" height="90" viewBox="0 0 400 90" fill="none">
        <path d="M 50 45 Q 200 10 350 45" stroke={accentColor} strokeWidth="2.5" strokeDasharray="6 6" opacity="0.6" />
        <circle cx="50" cy="45" r="8" fill={accentColor} />
        <circle cx="200" cy="27" r="6" fill="#38BDF8" />
        <circle cx="350" cy="45" r="8" fill={accentColor} />
        <circle cx={50 + (localFrame * 4) % 300} cy={45 + Math.sin(localFrame * 0.15) * 15} r="5" fill="#FFFFFF" filter="drop-shadow(0 0 8px #FFFFFF)" />
      </svg>
      {items[0] && <div style={{ fontSize: 13, color: '#94A3B8' }}>{items[0]}</div>}
    </div>
  );
};
