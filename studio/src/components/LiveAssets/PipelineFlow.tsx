import React from 'react';
import type { LiveAssetProps } from './catalog';

export const PipelineFlow: React.FC<LiveAssetProps> = ({ title = 'Architecture Pipeline', subtitle = '3-Stage Sync', accentColor = '#06B6D4', items = ['Parse', 'Synthesize', 'Render'], localFrame = 0 }) => {
  const steps = items.length ? items : ['Parse', 'Synthesize', 'Render'];
  const activeStep = Math.floor((localFrame / 30) % steps.length);
  return (
    <div style={{ position: 'relative', width: '100%', padding: 24, borderRadius: 22, background: 'rgba(15,23,42,0.90)', border: `1.5px solid ${accentColor}66`, display: 'flex', flexDirection: 'column', gap: 14, color: '#F8FAFC' }}>
      <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', color: accentColor, textTransform: 'uppercase' }}>{subtitle}</div>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{title}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
        {steps.map((st, i) => {
          const isActive = i === activeStep;
          return (
            <div key={i} style={{ flex: 1, padding: '10px 12px', borderRadius: 12, background: isActive ? `${accentColor}33` : 'rgba(255,255,255,0.05)', border: `1px solid ${isActive ? accentColor : 'rgba(255,255,255,0.1)'}`, textAlign: 'center', fontSize: 13, fontWeight: 700, color: isActive ? accentColor : '#94A3B8' }}>
              0{i + 1} · {st}
            </div>
          );
        })}
      </div>
    </div>
  );
};
