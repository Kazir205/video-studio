import React from 'react';
import type { LiveAssetProps } from './catalog';

export const GlobalPing: React.FC<LiveAssetProps> = ({ title = 'Global CDN Ping', subtitle = 'Worldwide Node Sync', accentColor = '#3B82F6', items = [], localFrame = 0 }) => {
  const ringScale = 1 + ((localFrame * 0.05) % 1.5);
  const ringOpacity = Math.max(0, 1 - ((localFrame * 0.05) % 1.5) / 1.5);
  return (
    <div style={{ position: 'relative', width: '100%', padding: 24, borderRadius: 22, background: 'rgba(15,23,42,0.90)', border: `1.5px solid ${accentColor}66`, display: 'flex', flexDirection: 'column', gap: 14, color: '#F8FAFC' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</span>
        <div style={{ position: 'relative', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', width: 12, height: 12, borderRadius: 99, background: accentColor, transform: `scale(${ringScale})`, opacity: ringOpacity }} />
          <div style={{ width: 8, height: 8, borderRadius: 99, background: '#FFFFFF' }} />
        </div>
      </div>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{title}</div>
      {items[0] && <div style={{ fontSize: 13, color: '#94A3B8' }}>{items[0]}</div>}
    </div>
  );
};
