import React from 'react';
import { NetworkPulse } from './NetworkPulse';
import { TerminalLive } from './TerminalLive';
import { MetricRocket } from './MetricRocket';
import { ShieldVault } from './ShieldVault';
import { AiCoreWave } from './AiCoreWave';
import { PipelineFlow } from './PipelineFlow';
import { ScannerCard } from './ScannerCard';
import { GlobalPing } from './GlobalPing';
import { SiliconChipZoom } from './SiliconChipZoom';
import { ServerRackDatacenter } from './ServerRackDatacenter';

export interface LiveAssetProps {
  type: string;
  title?: string;
  subtitle?: string;
  icon?: string;
  accentColor?: string;
  items?: string[];
  triggerWord?: string;
  audioData?: any;
  style?: any;
  localFrame?: number;
  fps?: number;
  compact?: boolean;
}

export const LIVE_ASSETS_CATALOG = [
  { id: 'network_pulse', label: 'Network Pulse Node Mesh', description: 'Glowing node mesh with animated traveling data packets' },
  { id: 'terminal_live', label: 'Terminal Live Code Window', description: 'Live typing command window with blinking cursor and highlights' },
  { id: 'metric_rocket', label: 'Metric Rocket & Trend Line', description: 'Animated KPI counter + trend sparkline' },
  { id: 'shield_vault', label: 'Shield Vault Security Lock', description: 'Cybersecurity lock with rotating radar rings and verified pulse' },
  { id: 'ai_core_wave', label: 'AI Core Equalizer Wave', description: 'Pulsing neural orb + audio-reactive equalizer bars' },
  { id: 'neural_network_3d', label: 'Neural Network 3D Core', description: '3D neural constellation and signal core' },
  { id: 'pipeline_flow', label: 'Architecture Pipeline Flow', description: '3-to-5 stage animated architecture chain' },
  { id: 'scanner_card', label: 'Laser Scanner Document Card', description: 'Document card with smooth vertical laser scan beam' },
  { id: 'global_ping', label: 'Global Radar Ping Grid', description: 'Vector grid globe with expanding radar ping rings' },
  { id: 'silicon_chip_zoom', label: 'Neural Silicon Die', description: '3nm transistor matrix with active NPU core' },
  { id: 'server_rack_datacenter', label: 'Global Datacenter Cluster', description: 'Edge node rack cluster with live status pings' },
];

export const LiveAssetRenderer: React.FC<LiveAssetProps> = (props) => {
  switch (props.type) {
    case 'network_pulse':
      return <NetworkPulse {...props} />;
    case 'terminal_live':
      return <TerminalLive {...props} />;
    case 'metric_rocket':
      return <MetricRocket {...props} />;
    case 'shield_vault':
      return <ShieldVault {...props} />;
    case 'ai_core_wave':
    case 'neural_network_3d':
      return <AiCoreWave {...props} />;
    case 'pipeline_flow':
      return <PipelineFlow {...props} />;
    case 'scanner_card':
      return <ScannerCard {...props} />;
    case 'silicon_chip_zoom':
      return <SiliconChipZoom {...props} />;
    case 'server_rack_datacenter':
      return <ServerRackDatacenter {...props} />;
    case 'global_ping':
    default:
      return <GlobalPing {...props} />;
  }
};
