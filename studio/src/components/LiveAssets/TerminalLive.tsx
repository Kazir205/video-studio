import React from 'react';
import type { LiveAssetProps } from './catalog';

export const TerminalLive: React.FC<LiveAssetProps> = ({ title = 'Terminal Execution', subtitle = 'bash 60fps', accentColor = '#10B981', items = [], localFrame = 0 }) => {
  const charCount = Math.min(title.length, Math.floor(localFrame * 0.8));
  const showCursor = Math.floor(localFrame / 15) % 2 === 0;
  return (
    <div style={{ position: 'relative', width: '100%', borderRadius: 18, background: '#090D12', border: `1.5px solid ${accentColor}55`, overflow: 'hidden', color: '#F1F5F9', fontFamily: 'monospace' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', background: '#111823', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <span style={{ width: 10, height: 10, borderRadius: 99, background: '#EF4444' }} />
        <span style={{ width: 10, height: 10, borderRadius: 99, background: '#F59E0B' }} />
        <span style={{ width: 10, height: 10, borderRadius: 99, background: '#22C55E' }} />
        <span style={{ marginLeft: 8, fontSize: 12, color: '#64748B' }}>{subtitle || 'shell'}</span>
      </div>
      <div style={{ padding: 18, fontSize: 15, lineHeight: 1.6 }}>
        <div style={{ color: accentColor }}>$ dokkholab run --engine 60fps</div>
        <div style={{ color: '#E2E8F0', marginTop: 6 }}>{title.slice(0, charCount)}{showCursor ? '█' : ''}</div>
        {items[0] && <div style={{ color: '#94A3B8', marginTop: 10, fontSize: 13 }}>→ {items[0]}</div>}
      </div>
    </div>
  );
};
