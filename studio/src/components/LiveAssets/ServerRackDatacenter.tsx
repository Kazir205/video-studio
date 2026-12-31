import React from 'react';
import { spring } from 'remotion';
import type { LiveAssetProps } from './catalog';

export const ServerRackDatacenter: React.FC<LiveAssetProps> = ({
  title = 'Global Datacenter Cluster',
  subtitle = 'Edge Node Sync',
  accentColor = '#10B981',
  localFrame = 0,
  fps = 30,
}) => {
  const anim = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 85 } });

  return (
    <div style={{ position: 'relative', width: '100%', padding: 32, borderRadius: 24, background: 'rgba(8,16,11,0.95)', border: `1.5px solid ${accentColor}66`, display: 'flex', flexDirection: 'column', gap: 20, color: '#F8FAFC', boxShadow: `0 0 30px ${accentColor}22` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{title}</div>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 99, background: `${accentColor}22`, color: accentColor, fontSize: 13, fontWeight: 700, fontFamily: 'monospace' }}>99.99%</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[1, 2, 3].map((rack) => (
          <div key={rack} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', transform: `scaleX(${anim})` }}>
            <span style={{ fontFamily: 'monospace', fontSize: 12, color: accentColor, fontWeight: 700 }}>RACK-0{rack} ACTIVE</span>
            <span style={{ width: 8, height: 8, borderRadius: 99, background: accentColor, boxShadow: `0 0 10px ${accentColor}` }} />
          </div>
        ))}
      </div>
    </div>
  );
};
