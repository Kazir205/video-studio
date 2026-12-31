import React from 'react';
import { Composition } from 'remotion';
import { resolveProjectDimensions, type ProjectData } from '../types/studio';
import { DokkhoLabVideo } from './DokkhoLabVideo';

export const DEFAULT_PROJECT: ProjectData = {
  id: 'default_demo',
  mode: 'script',
  title: 'DokkhoLab Multi-Slide Engine',
  brandTag: 'DOKKHOLAB STUDIO · 85 SLIDES',
  language: 'english',
  output_name: 'dokkholab-showcase.mp4',
  format: '16:9',
  fps: 30,
  showTopInfoBar: false,
  duration: 24,
  voice: 'en-US-AndrewMultilingualNeural',
  voice_speed: 1.0,
  consistent_voice: true,
  voice_mastering: true,
  music_enabled: true,
  sfx_enabled: true,
  auto_sync_scenes: true,
  stageStyle: 'dokkholab_grid',
  worldChrome: 'neon_cyber',
  script:
    'Every great explainer opens with clarity. Inside the engine, complex steps connect visually. Compare old myths against real benchmarks. Track measurable gains step by step. Combine ideas cleanly and publish for any platform.',
  scenes: [
    {
      id: 'scene_1',
      start: 0,
      end: 3,
      effect: 'snap_zoom',
      worldChrome: 'neon_cyber',
      microLabel: '01 · HOOK',
      counterLabel: '01 / 06',
      text: 'Every great explainer opens with clarity.',
      data: {
        title: '85 UNIQUE SLIDE DESIGNS',
        number: '18 WORLDS',
        unit: 'ZERO REPEATS',
        items: ['Tailored World Chrome', 'Unique Layouts & Animations'],
        icon: 'zap',
      },
      popups: [{ id: 'dp1', badge: 'LIVE', text: 'Zero Slide Repeat', position: 'upper-right', styleKind: 'stat_chip', delaySec: 0.4 }],
    },
    {
      id: 'scene_2',
      start: 3,
      end: 7,
      effect: 'anatomy_diagram',
      worldChrome: 'neon_cyber',
      microLabel: '02 · ANATOMY',
      counterLabel: '02 / 06',
      text: 'Inside the engine, complex steps connect visually.',
      data: {
        title: 'Engine Anatomy',
        number: '4 LAYERS',
        items: ['Script Beat Router', 'World Chrome Engine', '85 Visual Archetypes', 'Auto Timing & Popups'],
        icon: 'cpu',
      },
    },
    {
      id: 'scene_3',
      start: 7,
      end: 11,
      effect: 'myth_vs_fact',
      worldChrome: 'neon_cyber',
      microLabel: '03 · CONTRAST',
      counterLabel: '03 / 06',
      text: 'Compare old myths against real benchmarks.',
      data: {
        title: 'Old Loops vs Visual Worlds',
        number: '4X WATCH TIME',
        items: ['Old: 2 templates repeated everywhere', 'New: Dedicated slide archetypes every beat'],
        icon: 'git-compare',
      },
    },
    {
      id: 'scene_4',
      start: 11,
      end: 15.5,
      effect: 'benchmark_bars',
      worldChrome: 'neon_cyber',
      microLabel: '04 · BENCHMARK',
      counterLabel: '04 / 06',
      text: 'Track measurable gains step by step.',
      data: {
        title: 'Retention Across Formats',
        number: '88%',
        unit: 'COMPLETION',
        chartData: [26, 52, 88],
        chartLabels: ['Text Only', '3-Card Loop', '18 Worlds'],
        icon: 'bar-chart-3',
      },
    },
    {
      id: 'scene_5',
      start: 15.5,
      end: 19.8,
      effect: 'quadrant_matrix',
      worldChrome: 'neon_cyber',
      microLabel: '05 · QUADRANT',
      counterLabel: '05 / 06',
      text: 'Combine ideas cleanly across speed and clarity.',
      data: {
        title: 'Clarity vs Effort Matrix',
        number: 'TOP RIGHT',
        items: ['Manual Clips', 'Static Slides', 'Single Template', 'DokkhoLab Worlds'],
        chartLabels: ['SPEED →', 'CLARITY ↑'],
        icon: 'target',
      },
    },
    {
      id: 'scene_6',
      start: 19.8,
      end: 24,
      effect: 'donut_breakdown',
      worldChrome: 'neon_cyber',
      microLabel: '06 · SUMMARY',
      counterLabel: '06 / 06',
      text: 'And publish for any platform.',
      data: {
        title: 'World Composition Mix',
        number: '100%',
        chartData: [45, 35, 20],
        chartLabels: ['Diagrams & Data', 'Narrative Proof', 'Smart Pop-Ups'],
        icon: 'pie-chart',
      },
    },
  ],
  overlays: [],
  talkingHead: null,
  style: {
    id: 'dokkholab_orange',
    label: 'DokkhoLab Dark Orange (Reference)',
    stage_id: 'dokkholab_grid',
    world_chrome: 'neon_cyber',
    bg_color: '#0B0F14',
    card_bg: '#141A21',
    card_border: 'rgba(255,255,255,0.10)',
    accent_color: '#FF6B1A',
    accent_secondary: '#FF8A3D',
    text_color: '#F7F5F0',
    muted_color: '#8E98A8',
    display_font: 'PlusJakartaSansLocal',
    body_font: 'InterLocal',
    mono_font: 'JetBrainsMonoLocal',
    bangla_font: 'HindSiliguriLocal',
    caption_style: 'word_pill',
    caption_animation: 'word_pop',
    caption_size: 46,
    caption_bottom_px: 72,
    dot_grid_opacity: 0.24,
    glow_intensity: 0.55,
    show_dot_grid: true,
    corner_radius: 28,
  },
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DokkhoLabVideo"
      component={DokkhoLabVideo as unknown as React.ComponentType<Record<string, unknown>>}
      durationInFrames={600}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ project: DEFAULT_PROJECT }}
      calculateMetadata={({ props }) => {
        const p = props as unknown as {
          project?: ProjectData;
          width?: number;
          height?: number;
          fps?: number;
          durationInFrames?: number;
        };
        const fps = Number(p.fps || p.project?.fps || 30);
        const resolved = resolveProjectDimensions(p.project);
        const w = Number(p.width || resolved.w);
        const h = Number(p.height || resolved.h);
        const frames = Number(p.durationInFrames || Math.max(60, Math.round((p.project?.duration || 10) * fps)));
        return {
          fps,
          width: w,
          height: h,
          durationInFrames: frames,
        };
      }}
    />
  );
};
