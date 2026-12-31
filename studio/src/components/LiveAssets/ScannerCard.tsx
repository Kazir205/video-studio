import React from 'react';
import type { LiveAssetProps } from './catalog';

export const ScannerCard: React.FC<LiveAssetProps> = ({ title = 'Laser Scan Inspection', subtitle = 'AI Vision Audit', accentColor = '#F59E0B', items = [], localFrame = 0 }) => {
  const scanY = Math.sin(localFrame * 0.1) * 40 + 50;
  return (
    <div style={{ position: 'relative', width: '100%', padding: 24, borderRadius: 22, background: 'rgba(15,23,42,0.90)', border: `1.5px solid ${accentColor}66`, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 12, color: '#F8FAFC' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: `${scanY}%`, height: 3, background: accentColor, boxShadow: `0 0 15px ${accentColor}`, pointerEvents: 'none' }} />
      <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{title}</div>
      {items[0] && <div style={{ fontSize: 14, color: '#CBD5E1' }}>{items[0]}</div>}
    </div>
  );
};
