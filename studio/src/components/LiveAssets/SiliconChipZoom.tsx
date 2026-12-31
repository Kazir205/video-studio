import React from 'react';
import { spring } from 'remotion';
import type { LiveAssetProps } from './catalog';

export const SiliconChipZoom: React.FC<LiveAssetProps> = ({
  title = 'Neural Silicon Die',
  subtitle = '3nm Transistor Matrix',
  accentColor = '#06B6D4',
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 85 } });

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(4,7,17,0.95)', border: `1.5px solid ${accentColor}66`, display: 'flex', flexDirection: 'column', gap: 20, color: '#F8FAFC', boxShadow: `0 0 30px ${accentColor}22` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 99, background: `${accentColor}22`, color: accentColor, fontSize: 13, fontWeight: 700, fontFamily: 'monospace' }}>3nm NPU</span>
      </div>
      <div style={{ position: 'relative', height: 160, borderRadius: 16, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(to right, ${accentColor}22 1px, transparent 1px), linear-gradient(to bottom, ${accentColor}22 1px, transparent 1px)`, backgroundSize: '24px 24px' }} />
        <div style={{ width: 90 * anim, height: 90 * anim, borderRadius: 16, background: `linear-gradient(135deg, ${accentColor}, #3B82F6)`, display: 'grid', placeItems: 'center', boxShadow: `0 0 30px ${accentColor}` }}>
          <span style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 900, color: '#040711' }}>CORE</span>
        </div>
      </div>
    </div>
  );
};
