import React from 'react';
import type { LiveAssetProps } from './catalog';

export const ShieldVault: React.FC<LiveAssetProps> = ({ title = 'Secure Vault', subtitle = 'Zero Trust Verified', accentColor = '#8B5CF6', items = [], localFrame = 0 }) => {
  const rot = (localFrame * 2) % 360;
  return (
    <div style={{ position: 'relative', width: '100%', padding: 24, borderRadius: 22, background: 'rgba(15,23,42,0.90)', border: `1.5px solid ${accentColor}66`, display: 'flex', alignItems: 'center', gap: 20, color: '#F8FAFC' }}>
      <div style={{ width: 64, height: 64, borderRadius: 20, background: `${accentColor}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${rot}deg)`, border: `2px dashed ${accentColor}` }}>
        <span style={{ fontSize: 28 }}>🛡️</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</span>
        <span style={{ fontSize: 22, fontWeight: 800 }}>{title}</span>
        {items[0] && <span style={{ fontSize: 13, color: '#94A3B8' }}>{items[0]}</span>}
      </div>
    </div>
  );
};
