import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  getRemotionEnvironment,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {
  CameraRigId,
  CaptionChunk,
  OverlayBlock,
  ProjectData,
  ScenePopup,
  StageStyleId,
  StylePreset,
  TransitionId,
  WorldChromeId,
} from '../types/studio';
import { EffectRenderer } from './effects/effectsGroupD';
import { ChartRenderer } from '../components/Charts/catalog';
import { LiveAssetRenderer } from '../components/LiveAssets/catalog';
import { CameraRig } from '../components/CameraRig';
import { AssetErrorBoundary } from '../components/AssetErrorBoundary';
import { ShaderBackdrop } from './effects/ShaderBackdrop';
import { ThreeSceneCanvas } from './effects/ThreeSceneCanvas';
import {
  SceneIcon,
  accentGradient,
  cardSurface,
  getBodyFont,
  getDisplayFont,
  getMonoFont,
  glowShadow,
  hasBangla,
  isLightStyle,
  isValidMediaAssetUrl,
  popSpring,
  resolveHeading,
  resolveWorldChrome,
} from './effects/shared';

export interface DokkhoLabVideoProps {
  project: ProjectData;
}

const FONT_STYLE_CSS = `
@font-face {
  font-family: 'PlusJakartaSansLocal';
  font-weight: 400 800;
  src: url('${staticFile('fonts/PlusJakartaSans-Variable.ttf')}') format('truetype');
}
@font-face {
  font-family: 'InterLocal';
  font-weight: 400 800;
  src: url('${staticFile('fonts/Inter-Variable.ttf')}') format('truetype');
}
@font-face {
  font-family: 'JetBrainsMonoLocal';
  font-weight: 400 700;
  src: url('${staticFile('fonts/JetBrainsMono-Variable.ttf')}') format('truetype');
}
@font-face {
  font-family: 'HindSiliguriLocal';
  font-weight: 400;
  src: url('${staticFile('fonts/HindSiliguri-Regular.ttf')}') format('truetype');
}
@font-face {
  font-family: 'HindSiliguriLocal';
  font-weight: 600;
  src: url('${staticFile('fonts/HindSiliguri-SemiBold.ttf')}') format('truetype');
}
@font-face {
  font-family: 'HindSiliguriLocal';
  font-weight: 700;
  src: url('${staticFile('fonts/HindSiliguri-Bold.ttf')}') format('truetype');
}
@font-face {
  font-family: 'NotoSansBengaliLocal';
  font-weight: 400;
  src: url('${staticFile('fonts/NotoSansBengali-Regular.ttf')}') format('truetype');
}
@font-face {
  font-family: 'NotoSansBengaliLocal';
  font-weight: 700;
  src: url('${staticFile('fonts/NotoSansBengali-Bold.ttf')}') format('truetype');
}
`;

type StageGridKind =
  | 'dots'
  | 'grid'
  | 'scanline'
  | 'synth'
  | 'split'
  | 'mesh'
  | 'pastel_orbs'
  | 'periwinkle_flow'
  | 'emerald_liquid'
  | 'editorial_bokeh'
  | 'midnight_radar'
  | 'lavender_blush'
  | 'fintech_lime'
  | 'bento_neutral'
  | 'indigo_space'
  | 'glass_photo'
  | 'crimson_paper'
  | 'midnight_countdown'
  | 'cartoon_sky'
  | 'cinematic_teal'
  | 'dark_waveform'
  | 'ai_cyber_obsidian'
  | 'spatial_glass_prism'
  | 'arcade_chaos'
  | 'cloud_blueprint';

const STAGE_PALETTES: Record<
  StageStyleId,
  Partial<StylePreset> & { light: boolean; gridKind: StageGridKind }
> = {
  dokkholab_grid: {
    bg_color: '#0B0F14',
    card_bg: '#141A21',
    card_border: 'rgba(255,255,255,0.10)',
    text_color: '#F7F5F0',
    muted_color: '#8E98A8',
    accent_color: '#FF6B1A',
    accent_secondary: '#FF8A3D',
    light: false,
    gridKind: 'dots',
  },
  clean_minimal_light: {
    bg_color: '#F8FAFC',
    card_bg: '#FFFFFF',
    card_border: 'rgba(15,23,42,0.10)',
    text_color: '#0F172A',
    muted_color: '#64748B',
    accent_color: '#1677F9',
    accent_secondary: '#3B82F6',
    light: true,
    gridKind: 'grid',
  },
  editorial_magazine: {
    bg_color: '#F3EFE6',
    card_bg: '#FAF8F3',
    card_border: 'rgba(18,21,28,0.14)',
    text_color: '#12151C',
    muted_color: '#5E6573',
    accent_color: '#E84A27',
    accent_secondary: '#FF6B3D',
    light: true,
    gridKind: 'grid',
  },
  terminal_matrix: {
    bg_color: '#050C09',
    card_bg: '#0B1611',
    card_border: 'rgba(16,185,129,0.25)',
    text_color: '#ECFDF5',
    muted_color: '#6EE7B7',
    accent_color: '#10B981',
    accent_secondary: '#34D399',
    light: false,
    gridKind: 'scanline',
  },
  swiss_kinetic: {
    bg_color: '#111215',
    card_bg: '#191B20',
    card_border: 'rgba(255,255,255,0.16)',
    text_color: '#F9FAFB',
    muted_color: '#9CA3AF',
    accent_color: '#FACC15',
    accent_secondary: '#FDE047',
    light: false,
    gridKind: 'grid',
  },
  neon_synth_pulse: {
    bg_color: '#0A0614',
    card_bg: '#130D24',
    card_border: 'rgba(236,72,153,0.28)',
    text_color: '#FAF5FF',
    muted_color: '#A78BFA',
    accent_color: '#EC4899',
    accent_secondary: '#06B6D4',
    light: false,
    gridKind: 'synth',
  },
  split_dual_stage: {
    bg_color: '#0F172A',
    card_bg: '#162035',
    card_border: 'rgba(56,189,248,0.24)',
    text_color: '#F8FAFC',
    muted_color: '#94A3B8',
    accent_color: '#38BDF8',
    accent_secondary: '#818CF8',
    light: false,
    gridKind: 'split',
  },
  full_bleed_cinematic: {
    bg_color: '#07090D',
    card_bg: 'rgba(255,255,255,0.04)',
    card_border: 'rgba(255,255,255,0.12)',
    text_color: '#F8FAFC',
    muted_color: '#94A3B8',
    accent_color: '#F59E0B',
    accent_secondary: '#FBBF24',
    light: false,
    gridKind: 'mesh',
  },
  was_pastel_saas: {
    bg_color: '#F4F5FF',
    card_bg: '#FFFFFF',
    card_border: 'rgba(139,92,246,0.18)',
    text_color: '#0F172A',
    muted_color: '#475569',
    accent_color: '#8B5CF6',
    accent_secondary: '#58C4F6',
    light: true,
    gridKind: 'pastel_orbs',
  },
  was_periwinkle_flow: {
    bg_color: '#E6ECFA',
    card_bg: '#FFFFFF',
    card_border: 'rgba(47,111,237,0.18)',
    text_color: '#0F172A',
    muted_color: '#475569',
    accent_color: '#2F6FED',
    accent_secondary: '#16A34A',
    light: true,
    gridKind: 'periwinkle_flow',
  },
  was_emerald_liquid: {
    bg_color: '#08100B',
    card_bg: '#0E1C14',
    card_border: 'rgba(110,255,142,0.26)',
    text_color: '#ECFDF5',
    muted_color: '#86EFAC',
    accent_color: '#6EFF8E',
    accent_secondary: '#10B981',
    light: false,
    gridKind: 'emerald_liquid',
  },
  was_editorial_bokeh: {
    bg_color: '#F7F9FC',
    card_bg: '#FFFFFF',
    card_border: 'rgba(19,46,122,0.14)',
    text_color: '#0F172A',
    muted_color: '#475569',
    accent_color: '#132E7A',
    accent_secondary: '#E5B869',
    light: true,
    gridKind: 'editorial_bokeh',
  },
  was_kinetic_spline: {
    bg_color: '#0C0F0D',
    card_bg: '#151B17',
    card_border: 'rgba(123,255,158,0.24)',
    text_color: '#F8FAFC',
    muted_color: '#94A3B8',
    accent_color: '#7BFF9E',
    accent_secondary: '#38BDF8',
    light: false,
    gridKind: 'emerald_liquid',
  },
  was_orbital_studio: {
    bg_color: '#F8FAFC',
    card_bg: '#FFFFFF',
    card_border: 'rgba(15,23,42,0.12)',
    text_color: '#0F172A',
    muted_color: '#475569',
    accent_color: '#D96B52',
    accent_secondary: '#2E6FD9',
    light: true,
    gridKind: 'editorial_bokeh',
  },
  was_midnight_radar: {
    bg_color: '#070B19',
    card_bg: '#121622',
    card_border: 'rgba(31,81,255,0.34)',
    text_color: '#F8FAFC',
    muted_color: '#93C5FD',
    accent_color: '#1F51FF',
    accent_secondary: '#60A5FA',
    light: false,
    gridKind: 'midnight_radar',
  },
  was_lavender_orbit: {
    bg_color: '#F2EFFA',
    card_bg: '#FFFFFF',
    card_border: 'rgba(108,92,231,0.20)',
    text_color: '#1E1B4B',
    muted_color: '#5B5482',
    accent_color: '#6C5CE7',
    accent_secondary: '#E15A52',
    light: true,
    gridKind: 'lavender_blush',
  },
  was_fintech_lime: {
    bg_color: '#0C1814',
    card_bg: '#12241E',
    card_border: 'rgba(158,255,77,0.28)',
    text_color: '#F8FAFC',
    muted_color: '#A7F3D0',
    accent_color: '#9EFF4D',
    accent_secondary: '#2DD4BF',
    light: false,
    gridKind: 'fintech_lime',
  },
  was_bento_analytics: {
    bg_color: '#EAECEF',
    card_bg: '#FFFFFF',
    card_border: 'rgba(15,23,42,0.12)',
    text_color: '#0F172A',
    muted_color: '#475569',
    accent_color: '#FB6B54',
    accent_secondary: '#14B8A6',
    light: true,
    gridKind: 'bento_neutral',
  },
  was_indigo_space: {
    bg_color: '#120B38',
    card_bg: '#1B114D',
    card_border: 'rgba(168,85,247,0.34)',
    text_color: '#FAF5FF',
    muted_color: '#C4B5FD',
    accent_color: '#A855F7',
    accent_secondary: '#38BDF8',
    light: false,
    gridKind: 'indigo_space',
  },
  was_glass_photo: {
    bg_color: '#141923',
    card_bg: 'rgba(15,23,42,0.72)',
    card_border: 'rgba(255,255,255,0.24)',
    text_color: '#F8FAFC',
    muted_color: '#CBD5E1',
    accent_color: '#FB6B54',
    accent_secondary: '#38BDF8',
    light: false,
    gridKind: 'glass_photo',
  },
  ref_crimson_paper: {
    bg_color: '#FDF7F7',
    card_bg: '#FFFFFF',
    card_border: 'rgba(225,29,72,0.16)',
    text_color: '#111827',
    muted_color: '#64748B',
    accent_color: '#E11D48',
    accent_secondary: '#FB7185',
    light: true,
    gridKind: 'crimson_paper',
  },
  ref_midnight_countdown: {
    bg_color: '#060916',
    card_bg: '#0D1326',
    card_border: 'rgba(244,63,94,0.32)',
    text_color: '#F8FAFC',
    muted_color: '#94A3B8',
    accent_color: '#F43F5E',
    accent_secondary: '#38BDF8',
    light: false,
    gridKind: 'midnight_countdown',
  },
  fb_cartoon_sky: {
    bg_color: '#102A6B',
    card_bg: 'rgba(15, 36, 84, 0.90)',
    card_border: 'rgba(250, 204, 21, 0.45)',
    text_color: '#FFFFFF',
    muted_color: '#CBD5E1',
    accent_color: '#FACC15',
    accent_secondary: '#38BDF8',
    light: false,
    gridKind: 'cartoon_sky',
  },
  fb_cinematic_teal_orange: {
    bg_color: '#050B0D',
    card_bg: '#09171A',
    card_border: 'rgba(255, 107, 26, 0.42)',
    text_color: '#F8FAFC',
    muted_color: '#94A3B8',
    accent_color: '#FF6B1A',
    accent_secondary: '#2DD4BF',
    light: false,
    gridKind: 'cinematic_teal',
  },
  fb_dark_waveform: {
    bg_color: '#050D10',
    card_bg: 'rgba(15, 23, 42, 0.72)',
    card_border: 'rgba(168, 85, 247, 0.36)',
    text_color: '#F8FAFC',
    muted_color: '#94A3B8',
    accent_color: '#A855F7',
    accent_secondary: '#C084FC',
    light: false,
    gridKind: 'dark_waveform',
  },
  ai_cyber_obsidian: {
    bg_color: '#040711',
    card_bg: 'rgba(8, 14, 28, 0.86)',
    card_border: 'rgba(6, 182, 212, 0.40)',
    text_color: '#F8FAFC',
    muted_color: '#94A3B8',
    accent_color: '#06B6D4',
    accent_secondary: '#8B5CF6',
    light: false,
    gridKind: 'ai_cyber_obsidian',
  },
  spatial_glass_prism: {
    bg_color: '#050B16',
    card_bg: 'rgba(10, 18, 36, 0.82)',
    card_border: 'rgba(34, 211, 238, 0.42)',
    text_color: '#F8FAFC',
    muted_color: '#CBD5E1',
    accent_color: '#22D3EE',
    accent_secondary: '#FF6B1A',
    light: false,
    gridKind: 'spatial_glass_prism',
  },
  arcade_chaos_grid: {
    bg_color: '#070913',
    card_bg: 'rgba(16, 20, 38, 0.94)',
    card_border: 'rgba(250, 204, 21, 0.55)',
    text_color: '#FFFFFF',
    muted_color: '#CBD5E1',
    accent_color: '#FACC15',
    accent_secondary: '#FF3B6B',
    light: false,
    gridKind: 'arcade_chaos',
  },
  cloud_blueprint_grid: {
    bg_color: '#060B16',
    card_bg: 'rgba(10, 17, 32, 0.94)',
    card_border: 'rgba(56, 189, 248, 0.42)',
    text_color: '#F8FAFC',
    muted_color: '#94A3B8',
    accent_color: '#38BDF8',
    accent_secondary: '#22C55E',
    light: false,
    gridKind: 'cloud_blueprint',
  },
};

const AUTO_TRANSITIONS: TransitionId[] = ['cross_zoom', 'slide_up', 'slide_left', 'iris_wipe', 'flip_3d', 'smooth_dissolve'];
const AUTO_RIGS: CameraRigId[] = ['push_in', 'handheld_drift', 'orbit_tilt', 'pull_out', 'punch_beat'];

function resolveEffectiveStyle(
  baseStyle: StylePreset,
  activeStageId: StageStyleId,
  worldChromeOverride?: WorldChromeId,
): StylePreset & { light: boolean; gridKind: string } {
  const palette = STAGE_PALETTES[activeStageId] || STAGE_PALETTES.dokkholab_grid;
  const resolvedChrome =
    worldChromeOverride && worldChromeOverride !== 'auto'
      ? worldChromeOverride
      : baseStyle.world_chrome;
  const matchesProjectDefault = (baseStyle.stage_id || 'dokkholab_grid') === activeStageId;
  if (matchesProjectDefault) {
    return {
      ...baseStyle,
      stage_id: activeStageId,
      world_chrome: resolvedChrome,
      light: isLightStyle(baseStyle),
      gridKind: palette.gridKind,
    };
  }
  return {
    ...baseStyle,
    stage_id: activeStageId,
    world_chrome: resolvedChrome,
    bg_color: palette.bg_color || baseStyle.bg_color,
    card_bg: palette.card_bg || baseStyle.card_bg,
    card_border: palette.card_border || baseStyle.card_border,
    text_color: palette.text_color || baseStyle.text_color,
    muted_color: palette.muted_color || baseStyle.muted_color,
    accent_color: palette.accent_color || baseStyle.accent_color,
    accent_secondary: palette.accent_secondary || baseStyle.accent_secondary,
    light: palette.light,
    gridKind: palette.gridKind,
  };
}

function computeCameraTransform(rig: CameraRigId, localFrame: number, durationFrames: number, fps: number, timeSec: number): string {
  const frac = Math.min(1, Math.max(0, localFrame / Math.max(1, durationFrames)));
  switch (rig) {
    case 'push_in':
    case 'slow_push': {
      const s = interpolate(frac, [0, 1], [0.99, rig === 'slow_push' ? 1.04 : 1.055], { easing: Easing.out(Easing.cubic) });
      return `scale(${s.toFixed(4)})`;
    }
    case 'pull_out': {
      const s = interpolate(frac, [0, 1], [1.06, 0.99], { easing: Easing.out(Easing.cubic) });
      return `scale(${s.toFixed(4)})`;
    }
    case 'handheld_drift':
    case 'parallax': {
      const dx = Math.sin(timeSec * (rig === 'parallax' ? 0.9 : 1.35)) * 11 + Math.cos(timeSec * 0.7) * 5;
      const dy = Math.cos(timeSec * 1.1) * 7;
      const rot = Math.sin(timeSec * 0.85) * (rig === 'parallax' ? 0.8 : 0.55);
      return `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(1.015)`;
    }
    case 'orbit_tilt': {
      const ry = Math.sin(frac * Math.PI) * 3.5;
      const rx = Math.cos(frac * Math.PI * 1.2) * 2.2;
      return `perspective(1400px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(1.015)`;
    }
    case 'punch_beat':
    case 'kinetic_shake': {
      const beatFrames = Math.max(1, Math.round(fps * (rig === 'kinetic_shake' ? 0.9 : 1.8)));
      const beatPos = localFrame % beatFrames;
      const pulse = 1 + (rig === 'kinetic_shake' ? 0.032 : 0.024) * Math.exp(-beatPos * 0.25);
      const jx = rig === 'kinetic_shake' ? Math.sin(localFrame * 1.8) * Math.exp(-beatPos * 0.35) * 6 : 0;
      return `translateX(${jx.toFixed(1)}px) scale(${pulse.toFixed(4)})`;
    }
    default:
      return `scale(${(1 + Math.sin(timeSec * 0.9) * 0.01).toFixed(4)})`;
  }
}

function computeTransitionStyle(
  transition: TransitionId,
  localFrame: number,
  durationFrames: number,
  fps: number,
): { containerStyle: React.CSSProperties; flashOpacity: number } {
  const enterRaw = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.85 },
  });
  const enter = Math.max(0.25, enterRaw);
  const exit =
    durationFrames > 20 && localFrame > durationFrames - 8
      ? interpolate(localFrame, [durationFrames - 8, durationFrames], [1, 0.76], { extrapolateRight: 'clamp' })
      : 1;

  let containerStyle: React.CSSProperties = { opacity: Math.min(enter, exit) };
  let flashOpacity = 0;

  switch (transition) {
    case 'cross_zoom':
    case 'zoom_in': {
      const sc = (transition === 'zoom_in' ? 0.82 : 0.88) + (transition === 'zoom_in' ? 0.18 : 0.12) * enter + (exit < 1 ? (1 - exit) * 0.18 : 0);
      containerStyle = {
        opacity: Math.min(enter, exit),
        transform: `scale(${sc.toFixed(4)})`,
      };
      break;
    }
    case 'slide_up':
    case 'smooth_slide': {
      const y = (1 - enter) * (transition === 'smooth_slide' ? 56 : 84) - (1 - exit) * 40;
      containerStyle = {
        opacity: Math.min(enter, exit),
        transform: `translateY(${y.toFixed(1)}px)`,
      };
      break;
    }
    case 'slide_left':
    case 'whip_pan': {
      const span = transition === 'whip_pan' ? 190 : 120;
      const x = (1 - enter) * span - (1 - exit) * 55;
      containerStyle = {
        opacity: Math.min(enter, exit),
        transform: `translateX(${x.toFixed(1)}px)${transition === 'whip_pan' ? ` skewX(${((1 - enter) * -6).toFixed(2)}deg)` : ''}`,
      };
      break;
    }
    case 'iris_wipe': {
      const pct = Math.min(130, 18 + enter * 112);
      containerStyle = {
        opacity: exit,
        clipPath: `circle(${pct.toFixed(1)}% at 50% 50%)`,
      };
      break;
    }
    case 'flip_3d': {
      const deg = (1 - enter) * 24;
      containerStyle = {
        opacity: Math.min(enter, exit),
        transform: `perspective(1200px) rotateY(${deg.toFixed(2)}deg) scale(${(0.92 + 0.08 * enter).toFixed(4)})`,
      };
      break;
    }
    case 'flash_cut':
    case 'glitch_cut': {
      flashOpacity = localFrame < 8 ? interpolate(localFrame, [0, 8], [transition === 'glitch_cut' ? 0.36 : 0.28, 0], { extrapolateRight: 'clamp' }) : 0;
      const jit = transition === 'glitch_cut' && localFrame < 9 ? Math.sin(localFrame * 3.2) * 14 : 0;
      containerStyle = {
        opacity: Math.min(1, 0.4 + enter * 0.6) * exit,
        transform: `translateX(${jit.toFixed(1)}px) scale(${(0.96 + 0.04 * enter).toFixed(4)})`,
      };
      break;
    }
    case 'fade':
    case 'smooth_dissolve':
    default: {
      containerStyle = { opacity: Math.min(enter, exit) };
      break;
    }
  }

  return { containerStyle, flashOpacity };
}

function computeTalkingHeadScale(project: ProjectData, timeSec: number): number {
  const th = project.talkingHead;
  if (!th || !th.cameraMoves?.length) {
    return 1 + Math.sin(timeSec * 0.9) * 0.008;
  }
  const active = th.cameraMoves.find((m) => timeSec >= m.start && timeSec <= m.end);
  if (!active) return 1.02;
  const frac = Math.min(1, Math.max(0, (timeSec - active.start) / Math.max(0.15, active.end - active.start)));
  const eased = active.kind === 'snap_zoom' ? Easing.out(Easing.back(1.6))(Math.min(1, frac * 2.2)) : Easing.inOut(Easing.sin)(frac);
  return interpolate(eased, [0, 1], [active.scaleFrom, active.scaleTo]);
}

function getOverlayPositionStyle(pos: OverlayBlock['position'], compact: boolean): React.CSSProperties {
  if (pos === 'upper-right') {
    return { position: 'absolute', top: 146, right: 44, maxWidth: compact ? 430 : 460, zIndex: 24 };
  }
  if (pos === 'upper-left') {
    return { position: 'absolute', top: 146, left: 44, maxWidth: compact ? 430 : 460, zIndex: 24 };
  }
  if (pos === 'lower-card') {
    return { position: 'absolute', bottom: 400, left: '50%', transform: 'translateX(-50%)', zIndex: 24 };
  }
  if (pos === 'center') {
    return { position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 24 };
  }
  return { position: 'absolute', top: 144, left: '50%', transform: 'translateX(-50%)', zIndex: 24 };
}

const FALLBACK_STYLE: StylePreset = {
  id: 'dokkho_dark_fallback',
  label: 'Dokkho Dark',
  stage_id: 'dokkholab_grid',
  bg_color: '#0B0F14',
  card_bg: '#141A21',
  card_border: 'rgba(255,255,255,0.10)',
  accent_color: '#FF6B1A',
  accent_secondary: '#FF8A3D',
  text_color: '#F7F5F0',
  muted_color: '#8E98A8',
  display_font: 'Plus Jakarta Sans',
  body_font: 'Plus Jakarta Sans',
  mono_font: 'JetBrains Mono',
  bangla_font: 'Hind Siliguri',
  caption_style: 'word_pill',
  caption_animation: 'word_pop',
  caption_size: 52,
  caption_bottom_px: 225,
  dot_grid_opacity: 0.24,
  glow_intensity: 0.55,
  show_dot_grid: true,
  corner_radius: 26,
};

function resolveTriggerWordDelaySec(
  triggerWord: string | undefined,
  words: Array<{ start: number; text: string }> | undefined,
  defaultDelaySec: number,
  sceneStartSec: number = 0
): number {
  if (!triggerWord || !words || words.length === 0) {
    return defaultDelaySec;
  }
  const cleanTarget = triggerWord.replace(/[^\w\u0980-\u09FF]/g, '').toLowerCase();
  if (!cleanTarget) return defaultDelaySec;

  const found = words.find((w) => {
    const cleanWord = (w.text || '').replace(/[^\w\u0980-\u09FF]/g, '').toLowerCase();
    return cleanWord === cleanTarget || cleanWord.includes(cleanTarget) || cleanTarget.includes(cleanWord);
  });

  if (found) {
    return Math.max(0, found.start - sceneStartSec);
  }
  return defaultDelaySec;
}

function resolveTriggerWordStartSec(
  triggerWord: string | undefined,
  words: Array<{ start: number; text: string }> | undefined,
  defaultStartSec: number
): number {
  if (!triggerWord || !words || words.length === 0) {
    return defaultStartSec;
  }
  const cleanTarget = triggerWord.replace(/[^\w\u0980-\u09FF]/g, '').toLowerCase();
  if (!cleanTarget) return defaultStartSec;

  const found = words.find((w) => {
    const cleanWord = (w.text || '').replace(/[^\w\u0980-\u09FF]/g, '').toLowerCase();
    return cleanWord === cleanTarget || cleanWord.includes(cleanTarget) || cleanTarget.includes(cleanWord);
  });

  if (found) {
    return found.start;
  }
  return defaultStartSec;
}

const CHART_TYPES = [
  'bar_chart_animated',
  'line_area_chart',
  'donut_ring_chart',
  'racing_bar_chart',
  'comparison_versus',
  'funnel_pyramid',
  'scatter_bubble_plot',
  'kpi_ticker_grid',
];

const LIVE_ASSET_TYPES = [
  'silicon_chip_zoom',
  'server_rack_datacenter',
  'ai_core_wave',
  'global_ping',
  'metric_rocket',
  'network_pulse',
  'pipeline_flow',
  'scanner_card',
  'shield_vault',
  'terminal_live',
];

export const DokkhoLabVideo: React.FC<DokkhoLabVideoProps> = ({ project }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const env = getRemotionEnvironment();
  const timeSec = frame / Math.max(1, fps);
  const baseStyle: StylePreset = { ...FALLBACK_STYLE, ...(project.style || {}) };
  const scenes = project.scenes || [];

  const totalSec = Math.max(1, durationInFrames / Math.max(1, fps));
  const activeIdx = scenes.findIndex((s) => timeSec >= s.start && timeSec < s.end);
  const safeIdx = scenes.length
    ? activeIdx >= 0
      ? activeIdx
      : timeSec >= scenes[scenes.length - 1].start
        ? scenes.length - 1
        : 0
    : 0;
  const activeScene = scenes[safeIdx];

  const isTalkingHead = project.mode === 'talking_head' && Boolean(project.talkingHead?.processedVideoUrl);
  const stageId: StageStyleId = (activeScene?.stageStyle || project.stageStyle || baseStyle?.stage_id || 'dokkholab_grid') as StageStyleId;
  const activeWorldChrome = (activeScene?.worldChrome || project.worldChrome || baseStyle?.world_chrome) as WorldChromeId | undefined;
  const style = resolveEffectiveStyle(baseStyle, stageId, activeWorldChrome);
  const chromeId = resolveWorldChrome(style);
  const isLandscape = width > height;
  const isCompactHeight = height <= 1350;
  const baseRefW = isLandscape ? 1920 : 1080;
  const baseRefH = isLandscape ? 1080 : height / Math.max(1, width) <= 1.05 ? 1080 : height / Math.max(1, width) <= 1.38 ? 1350 : 1920;
  const resScale = Math.min(width / baseRefW, height / baseRefH);
  const customFitScale = Math.abs(resScale - 1) > 0.03 ? Math.max(0.52, Math.min(1.6, resScale)) : 1;

  const sceneStartFrame = activeScene ? Math.round(activeScene.start * fps) : 0;
  const sceneEndFrame = activeScene ? Math.round(activeScene.end * fps) : durationInFrames;
  const localFrame = Math.max(0, frame - sceneStartFrame);
  const durFrames = Math.max(18, sceneEndFrame - sceneStartFrame);

  const resolvedTransition: TransitionId =
    !activeScene?.transition || activeScene.transition === 'auto'
      ? AUTO_TRANSITIONS[safeIdx % AUTO_TRANSITIONS.length]
      : activeScene.transition;
  const resolvedRig: CameraRigId =
    !activeScene?.cameraRig || activeScene.cameraRig === 'auto'
      ? AUTO_RIGS[safeIdx % AUTO_RIGS.length]
      : activeScene.cameraRig;

  const { containerStyle, flashOpacity } = computeTransitionStyle(resolvedTransition, localFrame, durFrames, fps);
  const cameraTransform = computeCameraTransform(resolvedRig, localFrame, durFrames, fps, timeSec);

  const glowPulse = 0.78 + 0.22 * Math.sin(timeSec * 1.8);
  const dotShiftY = (timeSec * 14) % 38;

  const chunks: CaptionChunk[] = project.audio_data?.caption_chunks || [];
  const activeChunk = chunks.find((c) => timeSec >= c.start - 0.04 && timeSec <= c.end + 0.06);

  const rawMicro = isTalkingHead ? project.brandTag : activeScene?.microLabel;
  const microLabel = rawMicro != null && String(rawMicro).trim() !== '' ? String(rawMicro).trim().toUpperCase() : '';

  const rawSceneData = activeScene?.data || {};
  const sceneHeadline = (rawSceneData as any).title || (rawSceneData as any).headline || (rawSceneData as any).heading || (activeScene as any).headline || (activeScene as any).heading || '';
  const sceneBodyList = (rawSceneData as any).items || (rawSceneData as any).body || (rawSceneData as any).visuals || (activeScene as any).body || (activeScene as any).visuals || [];

  const sceneItems = activeScene
    ? Array.isArray(sceneBodyList)
      ? sceneBodyList.filter(Boolean)
      : sceneBodyList
        ? [String(sceneBodyList)]
        : Array.isArray(activeScene.sentences)
          ? activeScene.sentences.filter(Boolean)
          : activeScene.text || (activeScene as any).narration
            ? [activeScene.text || (activeScene as any).narration]
            : []
    : [];
  const sceneTextLines = activeScene
    ? Array.isArray(rawSceneData.textLines)
      ? rawSceneData.textLines.filter(Boolean)
      : rawSceneData.textLines
        ? [String(rawSceneData.textLines)]
        : Array.isArray(activeScene.sentences)
          ? activeScene.sentences.filter(Boolean)
          : activeScene.text || (activeScene as any).narration
            ? [activeScene.text || (activeScene as any).narration]
            : []
    : [];
  const isFocalHeadingOnlyEffect = Boolean(
    activeScene && ['radial_gauge', 'glitch_reveal', 'audio_spectrum', 'countdown_burst'].includes(activeScene.effect)
  );
  const resolvedTitle = activeScene
    ? resolveHeading(
        sceneHeadline,
        activeScene.microLabel,
        isFocalHeadingOnlyEffect ? undefined : sceneItems,
        isFocalHeadingOnlyEffect ? undefined : sceneTextLines
      )
    : '';

  const rawCounter = isTalkingHead
    ? `${String(Math.floor(timeSec / 60)).padStart(2, '0')}:${String(Math.floor(timeSec % 60)).padStart(2, '0')}`
    : activeScene?.counterLabel;
  const counterLabel = rawCounter != null && String(rawCounter).trim() !== '' ? String(rawCounter).trim() : '';

  const hasMicro = Boolean(microLabel);
  const hasVoice = Boolean(project.voice_attribution && project.voice_attribution.trim());
  const hasCounter = Boolean(counterLabel);
  const showInfoBar = Boolean(project.showTopInfoBar);
  const hasHeader = showInfoBar && (hasMicro || hasVoice || hasCounter);

  const hudBg = style.light ? 'rgba(255, 255, 255, 0.88)' : 'rgba(20, 26, 33, 0.82)';
  const hudBorder = style.light ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.12)';
  const captionBg = style.light ? 'rgba(255, 255, 255, 0.92)' : 'rgba(11, 15, 20, 0.80)';
  const captionBorder = style.light ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.12)';

  const topMargin = Math.round((isLandscape ? 32 : isCompactHeight ? 42 : 60) * customFitScale);
  const sideMargin = Math.round((isLandscape ? 64 : 52) * customFitScale);
  const bottomBarOffset = Math.round((isLandscape ? 28 : isCompactHeight ? 42 : 68) * customFitScale);
  const captionBottom = Math.round(
    (isLandscape
      ? 68
      : isCompactHeight
        ? Math.min(baseStyle.caption_bottom_px || 175, 130)
        : baseStyle.caption_bottom_px || 225) * customFitScale
  );
  const captionFontSize = Math.round(
    (isLandscape ? Math.min(40, baseStyle.caption_size || 40) : isCompactHeight ? Math.min(44, baseStyle.caption_size || 44) : baseStyle.caption_size || 52) *
      customFitScale
  );
  const validSceneMediaSrc = isValidMediaAssetUrl(activeScene?.data?.mediaSrc)
    ? String(activeScene?.data?.mediaSrc).trim()
    : '';
  const sceneHasExternalMedia = Boolean(
    !isTalkingHead &&
      validSceneMediaSrc &&
      activeScene?.data?.mediaPopupMode !== 'none' &&
      (![
        'phone_mockup',
        'broll_overlay',
        'zoom_transition',
        'paper_cutout',
        'was_saas_switcher',
        'was_orbital_ribbons',
        'was_glass_receipt',
      ].includes(activeScene.effect) ||
        activeScene?.data?.mediaPopupMode === 'pip')
  );
  const isProAiScene = Boolean(
    activeScene?.effect?.startsWith('ai_') ||
      activeScene?.effect?.startsWith('sys_') ||
      style.stage_id === 'cloud_blueprint_grid',
  );
  const effectScale =
    (isLandscape
      ? sceneHasExternalMedia
        ? 0.62
        : isProAiScene
          ? 0.88
          : 0.72
      : isCompactHeight
        ? sceneHasExternalMedia
          ? 0.72
          : 0.86
        : sceneHasExternalMedia
          ? 0.82
          : 1) * customFitScale;
  const mediaEnter = popSpring(localFrame, fps, 4, 13, 175);
  const mediaFloat = Math.sin(timeSec * 2.1) * 5;

  return (
    <AbsoluteFill
      style={{
        width,
        height,
        backgroundColor: style.bg_color || '#0B0F14',
        overflow: 'hidden',
        color: style.text_color || '#F7F5F0',
        fontFamily: getBodyFont(style),
      }}
    >
      {/* Embed fonts in headless renderer only; interactive preview uses CSS registered fonts */}
      {env.isRendering && <style>{FONT_STYLE_CSS}</style>}

      {/* Layer 1: Multi-Stage Animated Environment & Mode B Presenter Layer */}
      {isTalkingHead && project.talkingHead?.processedVideoUrl ? (() => {
        const activeOv = (project.overlays || []).find((ov) => timeSec >= ov.start && timeSec <= ov.end);
        const activeDispMode = activeOv?.displayMode || (project.talkingHead?.animationStyle === 'split_presenter' ? 'split' : 'floating');
        const isCutaway = activeDispMode === 'cutaway' && Boolean(activeOv);
        const isSplit = activeDispMode === 'split' && Boolean(activeOv);
        const showPip = Boolean(isCutaway && activeOv?.showPresenterPip !== false && project.talkingHead?.presenterPip !== false);

        const videoFrameStyle: React.CSSProperties = isCutaway
          ? showPip
            ? {
                position: 'absolute',
                width: isLandscape ? 198 : 216,
                height: isLandscape ? 198 : 216,
                right: isLandscape ? 48 : 36,
                bottom: isLandscape ? 120 : captionBottom + 132,
                borderRadius: 999,
                overflow: 'hidden',
                border: `4px solid ${style.accent_color}`,
                boxShadow: glowShadow(style, 0.7),
                zIndex: 27,
              }
            : { position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none' }
          : isSplit
            ? isLandscape
              ? {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '45%',
                  height: '100%',
                  overflow: 'hidden',
                  borderRight: `2px solid ${style.accent_color}66`,
                  zIndex: 12,
                }
              : {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '46%',
                  overflow: 'hidden',
                  borderBottom: `2px solid ${style.accent_color}66`,
                  zIndex: 12,
                }
            : {
                position: 'absolute',
                inset: 0,
                transform: `scale(${computeTalkingHeadScale(project, timeSec)})`,
                transformOrigin: '50% 42%',
              };

        return (
          <>
            {(isCutaway || isSplit || project.talkingHead.backgroundMode === 'cutout' || project.talkingHead.animationStyle === '3d_floating_hud') && (
              <AbsoluteFill style={{ pointerEvents: 'none', backgroundColor: style.bg_color || '#040711' }}>
                <ShaderBackdrop
                  variant={style.gridKind === 'spatial_glass_prism' ? 'spatial_glass_prism' : 'ai_cyber_obsidian'}
                  timeSec={timeSec}
                  width={width}
                  height={height}
                  accentColor={style.accent_color || '#06B6D4'}
                  secondaryColor={style.accent_secondary || '#8B5CF6'}
                />
                {project.talkingHead.animationStyle === '3d_floating_hud' && !isCutaway && (
                  <div style={{ position: 'absolute', inset: 0, opacity: 0.45 }}>
                    <ThreeSceneCanvas
                      variant="spatial_grid"
                      timeSec={timeSec}
                      width={width}
                      height={height}
                      accentColor={style.accent_color || '#06B6D4'}
                      secondaryColor={style.accent_secondary || '#8B5CF6'}
                    />
                  </div>
                )}
              </AbsoluteFill>
            )}
            <div style={videoFrameStyle}>
              <OffthreadVideo src={project.talkingHead.processedVideoUrl} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {!isCutaway && !isSplit && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(11,15,20,0.68) 0%, rgba(11,15,20,0.0) 22%, rgba(11,15,20,0.0) 58%, rgba(11,15,20,0.88) 100%)',
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>
          </>
        );
      })() : (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          {/* Ambient glow field matched to current stage (compositor-only opacity pulse) */}
          <div
            style={{
              position: 'absolute',
              inset: -120,
              opacity: glowPulse,
              background: `radial-gradient(circle at 50% 44%, ${style.accent_color}${Math.round(
                (style.light ? 0.14 : (baseStyle.glow_intensity ?? 0.55) * 0.28) * 255
              )
                .toString(16)
                .padStart(2, '0')} 0%, transparent 64%)`,
            }}
          />

          {/* Stage-specific Texture Geometry */}
          {style.gridKind === 'dots' && baseStyle.show_dot_grid !== false && (
            <div
              style={{
                position: 'absolute',
                inset: -40,
                backgroundImage: `radial-gradient(rgba(255,255,255,${baseStyle.dot_grid_opacity ?? 0.24}) 1.6px, transparent 1.6px)`,
                backgroundSize: '38px 38px',
                transform: `translateY(${dotShiftY}px)`,
              }}
            />
          )}

          {style.gridKind === 'grid' && (
            <div
              style={{
                position: 'absolute',
                inset: -40,
                backgroundImage: style.light
                  ? 'linear-gradient(to right, rgba(15,23,42,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.055) 1px, transparent 1px)'
                  : 'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
                backgroundSize: '56px 56px',
                transform: `translateY(${(dotShiftY * 0.65).toFixed(1)}px)`,
              }}
            />
          )}

          {style.gridKind === 'scanline' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(16,185,129,0.07) 0px, rgba(16,185,129,0.07) 1px, transparent 1px, transparent 6px)',
                transform: `translateY(${((timeSec * 22) % 12).toFixed(1)}px)`,
              }}
            />
          )}

          {style.gridKind === 'synth' && (
            <div
              style={{
                position: 'absolute',
                left: '-20%',
                right: '-20%',
                bottom: -120,
                height: '58%',
                backgroundImage: `linear-gradient(to right, ${style.accent_color}33 1.5px, transparent 1.5px), linear-gradient(to bottom, ${style.accent_secondary}28 1.5px, transparent 1.5px)`,
                backgroundSize: '64px 64px',
                transform: `perspective(600px) rotateX(62deg) translateY(${((timeSec * 48) % 64).toFixed(1)}px)`,
                maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
                WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
              }}
            />
          )}

          {style.gridKind === 'split' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: isLandscape
                    ? `linear-gradient(102deg, #0B1120 0%, #0B1120 49.5%, #16233B 50.5%, #1E293B 100%)`
                    : `linear-gradient(168deg, #0B1120 0%, #0B1120 49.5%, #16233B 50.5%, #1E293B 100%)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: isLandscape ? 0 : '49%',
                  left: isLandscape ? '50%' : 0,
                  width: isLandscape ? 2 : '100%',
                  height: isLandscape ? '100%' : 2,
                  background: accentGradient(style),
                  opacity: 0.45,
                }}
              />
            </>
          )}

          {style.gridKind === 'mesh' && (
            <div
              style={{
                position: 'absolute',
                inset: -80,
                background: `radial-gradient(circle at ${50 + Math.sin(timeSec * 0.6) * 18}% 28%, ${style.accent_color}26 0%, transparent 52%), radial-gradient(circle at ${50 - Math.cos(timeSec * 0.5) * 16}% 76%, ${style.accent_secondary}1F 0%, transparent 48%)`,
              }}
            />
          )}

          {(style.gridKind === 'pastel_orbs' || style.gridKind === 'lavender_blush') && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -90,
                  background:
                    style.gridKind === 'lavender_blush'
                      ? `radial-gradient(circle at ${22 + Math.sin(timeSec * 0.5) * 6}% 20%, rgba(225,90,82,0.22) 0%, transparent 46%), radial-gradient(circle at ${80 - Math.cos(timeSec * 0.5) * 6}% 78%, rgba(108,92,231,0.22) 0%, transparent 48%)`
                      : `radial-gradient(circle at ${24 + Math.sin(timeSec * 0.5) * 7}% 22%, rgba(88,196,246,0.32) 0%, transparent 46%), radial-gradient(circle at ${78 - Math.cos(timeSec * 0.5) * 7}% 74%, rgba(217,70,239,0.24) 0%, transparent 48%)`,
                }}
              />
              <svg viewBox="0 0 1000 1000" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.45 }}>
                <circle cx={500} cy={500} r={410} fill="none" stroke="#FFFFFF" strokeWidth={3} />
                <circle cx={500} cy={500} r={285} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeDasharray="10 10" />
              </svg>
            </>
          )}

          {style.gridKind === 'periwinkle_flow' && (
            <div
              style={{
                position: 'absolute',
                inset: -60,
                background: `radial-gradient(circle at 18% 18%, rgba(47,111,237,0.22) 0%, transparent 48%), radial-gradient(circle at 82% 82%, rgba(126,212,130,0.26) 0%, transparent 52%)`,
              }}
            />
          )}

          {(style.gridKind === 'emerald_liquid' || style.gridKind === 'fintech_lime') && (
            <div
              style={{
                position: 'absolute',
                inset: -80,
                background:
                  style.gridKind === 'fintech_lime'
                    ? `radial-gradient(circle at ${50 + Math.sin(timeSec * 0.55) * 14}% 38%, rgba(158,255,77,0.20) 0%, transparent 46%), radial-gradient(circle at 75% 80%, rgba(45,212,191,0.16) 0%, transparent 48%)`
                    : `radial-gradient(circle at ${50 + Math.sin(timeSec * 0.6) * 14}% 42%, rgba(110,255,142,0.20) 0%, transparent 48%), radial-gradient(circle at 20% 80%, rgba(16,185,129,0.18) 0%, transparent 45%)`,
              }}
            />
          )}

          {style.gridKind === 'editorial_bokeh' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -40,
                  background: `radial-gradient(circle at 16% 24%, rgba(59,130,246,0.16) 0%, transparent 32%), radial-gradient(circle at 86% 70%, rgba(243,214,164,0.34) 0%, transparent 36%)`,
                }}
              />
              <svg viewBox="0 0 1000 1000" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.32 }}>
                <path d="M -50 760 Q 420 500 1060 220" fill="none" stroke={style.accent_color} strokeWidth={2.5} />
              </svg>
            </>
          )}

          {(style.gridKind === 'midnight_radar' || style.gridKind === 'indigo_space') && (
            <svg viewBox="0 0 1000 1000" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.36 }}>
              {[180, 290, 410, 540].map((r, idx) => (
                <circle
                  key={r}
                  cx={500}
                  cy={480}
                  r={r}
                  fill="none"
                  stroke={style.gridKind === 'indigo_space' ? '#A855F7' : '#1F51FF'}
                  strokeWidth={1.8}
                  strokeDasharray={idx % 2 === 1 ? '10 12' : undefined}
                />
              ))}
            </svg>
          )}

          {(style.gridKind === 'bento_neutral' || style.gridKind === 'glass_photo') && (
            <div
              style={{
                position: 'absolute',
                inset: -40,
                backgroundImage: style.light
                  ? 'linear-gradient(to right, rgba(15,23,42,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.05) 1px, transparent 1px)'
                  : `radial-gradient(circle at 30% 30%, ${style.accent_color}2A 0%, transparent 50%), radial-gradient(circle at 75% 75%, ${style.accent_secondary}28 0%, transparent 48%)`,
                backgroundSize: style.light ? '48px 48px' : '100% 100%',
              }}
            />
          )}

          {style.gridKind === 'crimson_paper' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -40,
                  background: `radial-gradient(circle at 18% 18%, rgba(225,29,72,0.09) 0%, transparent 45%), radial-gradient(circle at 86% 78%, rgba(251,113,133,0.11) 0%, transparent 48%)`,
                }}
              />
              <svg viewBox="0 0 1200 700" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.42 }}>
                <path d="M -80 560 C 260 440, 420 180, 1280 90" fill="none" stroke="rgba(225,29,72,0.14)" strokeWidth={42} />
                <path d="M 160 720 C 480 510, 740 310, 1260 390" fill="none" stroke="rgba(251,113,133,0.14)" strokeWidth={28} />
              </svg>
            </>
          )}

          {style.gridKind === 'midnight_countdown' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -60,
                  background: `radial-gradient(circle at 50% 25%, rgba(244,63,94,0.18) 0%, transparent 52%), radial-gradient(circle at 80% 78%, rgba(56,189,248,0.18) 0%, transparent 48%)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: -40,
                  backgroundImage: 'linear-gradient(to right, rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.06) 1px, transparent 1px)',
                  backgroundSize: '58px 58px',
                  transform: `translateY(${(dotShiftY * 0.5).toFixed(1)}px)`,
                }}
              />
            </>
          )}

          {style.gridKind === 'cartoon_sky' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -60,
                  background: `radial-gradient(circle at 50% 18%, rgba(56,189,248,0.38) 0%, transparent 54%), radial-gradient(circle at 82% 82%, rgba(250,204,21,0.22) 0%, transparent 48%), linear-gradient(180deg, #1E40AF 0%, #0F2454 68%, #091432 100%)`,
                }}
              />
              <svg viewBox="0 0 1200 700" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.25 }}>
                <ellipse cx={220} cy={130} rx={120} ry={44} fill="#FFFFFF" />
                <ellipse cx={960} cy={160} rx={145} ry={48} fill="#FFFFFF" />
              </svg>
            </>
          )}

          {style.gridKind === 'cinematic_teal' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -40,
                  background: `radial-gradient(circle at 50% 42%, rgba(255,107,26,0.16) 0%, transparent 44%), radial-gradient(circle at 50% 50%, rgba(13,148,136,0.16) 0%, #030709 78%)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'radial-gradient(circle at 50% 48%, transparent 38%, rgba(0,0,0,0.84) 100%)',
                }}
              />
            </>
          )}

          {style.gridKind === 'dark_waveform' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -50,
                  background: `radial-gradient(circle at 50% 46%, rgba(168,85,247,0.20) 0%, rgba(10,36,42,0.45) 45%, #030609 86%)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: -40,
                  backgroundImage: 'radial-gradient(rgba(216,180,254,0.22) 1.4px, transparent 1.4px)',
                  backgroundSize: '46px 46px',
                  transform: `translateY(${(-dotShiftY * 0.45).toFixed(1)}px)`,
                }}
              />
            </>
          )}

          {(style.gridKind === 'ai_cyber_obsidian' || style.gridKind === 'spatial_glass_prism') && (
            <>
              <ShaderBackdrop
                variant={style.gridKind === 'spatial_glass_prism' ? 'spatial_glass_prism' : 'ai_cyber_obsidian'}
                timeSec={timeSec}
                width={width}
                height={height}
                accentColor={style.accent_color || '#06B6D4'}
                secondaryColor={style.accent_secondary || '#8B5CF6'}
              />
              {style.gridKind === 'spatial_glass_prism' && (
                <div style={{ position: 'absolute', inset: 0, opacity: 0.42 }}>
                  <ThreeSceneCanvas
                    variant="spatial_grid"
                    timeSec={timeSec}
                    width={width}
                    height={height}
                    accentColor={style.accent_color || '#22D3EE'}
                    secondaryColor={style.accent_secondary || '#FF6B1A'}
                  />
                </div>
              )}
            </>
          )}

          {style.gridKind === 'arcade_chaos' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -50,
                  background: `radial-gradient(circle at 50% 44%, rgba(250,204,21,0.16) 0%, rgba(255,59,107,0.14) 36%, #070913 82%)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: -40,
                  backgroundImage: `linear-gradient(to right, rgba(250,204,21,0.065) 1.5px, transparent 1.5px), linear-gradient(to bottom, rgba(255,59,107,0.055) 1.5px, transparent 1.5px)`,
                  backgroundSize: '60px 60px',
                  transform: `translateY(${(dotShiftY * 0.9).toFixed(1)}px)`,
                }}
              />
            </>
          )}
          {style.gridKind === 'cloud_blueprint' && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: -50,
                  background: `radial-gradient(circle at 28% 36%, rgba(56,189,248,0.16) 0%, transparent 48%), radial-gradient(circle at 78% 72%, rgba(34,197,94,0.12) 0%, #060B16 80%)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: -40,
                  backgroundImage: `linear-gradient(to right, rgba(56,189,248,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.065) 1px, transparent 1px)`,
                  backgroundSize: '48px 48px',
                  transform: `translateY(${(dotShiftY * 0.55).toFixed(1)}px)`,
                }}
              />
            </>
          )}
        </AbsoluteFill>
      )}

      {/* Layer 1C: World-Unique Perimeter Architecture Chrome */}
      {chromeId === 'editorial_paper' && (
        <div
          style={{
            position: 'absolute',
            left: Math.round(sideMargin * 0.45),
            top: topMargin + 52,
            bottom: bottomBarOffset + 42,
            width: 3,
            background: `${style.accent_color}38`,
            pointerEvents: 'none',
            zIndex: 8,
          }}
        />
      )}
      {(chromeId === 'terminal_hud' || chromeId === 'arcade_hud' || chromeId === 'system_blueprint') && (
        <div style={{ position: 'absolute', inset: Math.round(sideMargin * 0.35), pointerEvents: 'none', zIndex: 8 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 28, height: 28, borderLeft: `2.5px solid ${style.accent_color}99`, borderTop: `2.5px solid ${style.accent_color}99` }} />
          <div style={{ position: 'absolute', right: 0, top: 0, width: 28, height: 28, borderRight: `2.5px solid ${style.accent_color}99`, borderTop: `2.5px solid ${style.accent_color}99` }} />
          <div style={{ position: 'absolute', left: 0, bottom: 0, width: 28, height: 28, borderLeft: `2.5px solid ${style.accent_color}99`, borderBottom: `2.5px solid ${style.accent_color}99` }} />
          <div style={{ position: 'absolute', right: 0, bottom: 0, width: 28, height: 28, borderRight: `2.5px solid ${style.accent_color}99`, borderBottom: `2.5px solid ${style.accent_color}99` }} />
        </div>
      )}
      {chromeId === 'pastel_macos' && (
        <div
          style={{
            position: 'absolute',
            top: Math.round(topMargin * 0.55),
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 12px',
            borderRadius: 99,
            background: hudBg,
            border: `1px solid ${hudBorder}`,
            pointerEvents: 'none',
            zIndex: 8,
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: 9, background: '#FF5F56' }} />
          <span style={{ width: 8, height: 8, borderRadius: 9, background: '#FFBD2E' }} />
          <span style={{ width: 8, height: 8, borderRadius: 9, background: '#27C93F' }} />
        </div>
      )}

      {/* Layer 2: Top Micro-Label & Counter HUD */}
      {hasHeader && (
        <div
          style={{
            position: 'absolute',
            top: topMargin,
            left: sideMargin,
            right: sideMargin,
            display: 'flex',
            alignItems: 'center',
            justifyContent: hasMicro ? (hasCounter || hasVoice ? 'space-between' : 'flex-start') : 'flex-end',
            zIndex: 30,
            pointerEvents: 'none',
          }}
        >
          {hasMicro ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: isLandscape ? '8px 18px' : '10px 20px',
                borderRadius: 999,
                background: hudBg,
                border: `1px solid ${hudBorder}`,
              }}
            >
              {activeScene?.data?.icon ? (
                <SceneIcon name={activeScene.data.icon} size={isLandscape ? 18 : 21} color={style.accent_color} />
              ) : (
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 99,
                    background: style.accent_color,
                    boxShadow: `0 0 12px ${style.accent_color}`,
                  }}
                />
              )}
              <span
                style={{
                  fontFamily: getMonoFont(style),
                  fontSize: isLandscape ? 16 : 19,
                  fontWeight: 700,
                  letterSpacing: '0.20em',
                  color: style.text_color,
                  textTransform: 'uppercase',
                }}
              >
                {microLabel}
              </span>
            </div>
          ) : <div />}

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {hasVoice && (
              <div
                style={{
                  padding: isLandscape ? '7px 14px' : '8px 15px',
                  borderRadius: 999,
                  background: hudBg,
                  border: `1px solid ${style.accent_color}88`,
                  fontFamily: getMonoFont(style),
                  fontSize: isLandscape ? 12 : 14,
                  fontWeight: 700,
                  color: style.text_color,
                }}
              >
                {project.voice_attribution}
              </div>
            )}
            {hasCounter && (
              <div
                style={{
                  padding: isLandscape ? '8px 18px' : '10px 20px',
                  borderRadius: 999,
                  background: hudBg,
                  border: `1px solid ${hudBorder}`,
                  fontFamily: getMonoFont(style),
                  fontSize: isLandscape ? 16 : 19,
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: style.accent_color,
                }}
              >
                {counterLabel}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Layer 3A: Mode A Central UI Effect Stage with Dynamic Transitions & Camera Rigs */}
      {!isTalkingHead && activeScene && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isLandscape
              ? `${Math.round(90 * customFitScale)}px ${Math.round(80 * customFitScale)}px ${Math.round(190 * customFitScale)}px ${Math.round(80 * customFitScale)}px`
              : isCompactHeight
                ? `${Math.round(120 * customFitScale)}px ${Math.round(54 * customFitScale)}px ${Math.round(250 * customFitScale)}px ${Math.round(54 * customFitScale)}px`
                : `${Math.round(150 * customFitScale)}px ${Math.round(60 * customFitScale)}px ${Math.round(350 * customFitScale)}px ${Math.round(60 * customFitScale)}px`,
            zIndex: 15,
          }}
        >
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: isLandscape && sceneHasExternalMedia ? 'row' : 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: isLandscape ? 28 : 18,
              transform: cameraTransform,
            }}
          >
            {sceneHasExternalMedia && validSceneMediaSrc && (
              <div
                style={{
                  ...cardSurface(style, {
                    width: isLandscape ? 430 : isCompactHeight ? 400 : 620,
                    padding: isLandscape ? 10 : 12,
                    border: `2px solid ${style.accent_color}88`,
                    boxShadow: glowShadow(style, 0.75),
                    transform: `translateY(${mediaFloat.toFixed(1)}px) scale(${(0.84 + 0.16 * mediaEnter).toFixed(4)}) rotate(${isLandscape ? 1.2 : -1}deg)`,
                    opacity: mediaEnter,
                    flexShrink: 0,
                  }),
                }}
              >
                <div style={{ position: 'relative', width: '100%', aspectRatio: isLandscape ? '16 / 10' : '16 / 9', borderRadius: 16, overflow: 'hidden', background: '#0B0F14' }}>
                  <Img src={validSceneMediaSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {activeScene.data?.badge ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: 12,
                        top: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 12px',
                        borderRadius: 99,
                        background: 'rgba(11,15,20,0.82)',
                        border: '1px solid rgba(255,255,255,0.16)',
                        color: '#F7F5F0',
                        fontFamily: getMonoFont(style),
                        fontSize: isLandscape ? 12 : 14,
                        fontWeight: 700,
                      }}
                    >
                      <SceneIcon name={activeScene.data.icon || 'sparkles'} size={15} color={style.accent_color} />
                      <span>{String(activeScene.data.badge).slice(0, 28).toUpperCase()}</span>
                    </div>
                  ) : null}
                </div>
              </div>
            )}

            {(() => {
              const animPreset = activeScene.animationPreset || 'spring_pop';
              const animIn = popSpring(localFrame, fps, 0, 13, 185);
              let animExtraTransform = '';
              if (animPreset === 'zoom_tunnel') {
                animExtraTransform = `scale(${(0.84 + 0.16 * animIn).toFixed(4)})`;
              } else if (animPreset === 'card_fan_deal') {
                const rot = (1 - animIn) * (safeIdx % 2 === 0 ? -3.2 : 3.2);
                animExtraTransform = `rotate(${rot.toFixed(2)}deg) scale(${(0.92 + 0.08 * animIn).toFixed(4)})`;
              } else if (animPreset === 'levitate_float') {
                animExtraTransform = `translateY(${(Math.sin(localFrame * 0.09) * 5).toFixed(1)}px)`;
              } else if (animPreset === 'kinetic_snap') {
                const snapScale = localFrame < 8 ? interpolate(localFrame, [0, 8], [1.07, 1], { extrapolateRight: 'clamp' }) : 1;
                animExtraTransform = `scale(${snapScale.toFixed(4)})`;
              }
              const lVar = activeScene.layoutVariant || 'center';
              const layoutPadCss: React.CSSProperties =
                lVar === 'split_left'
                  ? { justifyContent: 'flex-start', paddingLeft: isLandscape ? 54 : 16 }
                  : lVar === 'split_right'
                    ? { justifyContent: 'flex-end', paddingRight: isLandscape ? 54 : 16 }
                    : lVar === 'top_focus'
                      ? { alignItems: 'flex-start', paddingTop: 18 }
                      : {};
              const baseTrans = [containerStyle.transform, animExtraTransform].filter(Boolean).join(' ');
              return (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    width: '100%',
                    transform: `scale(${effectScale})`,
                    ...layoutPadCss,
                    ...containerStyle,
                    ...(baseTrans ? { transform: `scale(${effectScale}) ${baseTrans}` } : {}),
                  }}
                >
                  <CameraRig
                    cameraPreset={(() => {
                      const rm: Record<string, 'static' | 'zoom_in_deep' | 'zoom_out_reveal' | 'pan_left' | 'pan_right' | 'ken_burns' | 'focus_target'> = {
                        zoom_in_deep: 'zoom_in_deep',
                        zoom_out_reveal: 'zoom_out_reveal',
                        pan_left: 'pan_left',
                        pan_right: 'pan_right',
                        focus_target: 'focus_target',
                        static: 'static',
                        ken_burns: 'ken_burns',
                        push_in: 'zoom_in_deep',
                        pull_out: 'zoom_out_reveal',
                        slow_push: 'ken_burns',
                        handheld_drift: 'ken_burns',
                        parallax: 'pan_left',
                        orbit_tilt: 'pan_right',
                        punch_beat: 'zoom_in_deep',
                        kinetic_shake: 'ken_burns',
                      };
                      return rm[activeScene.cameraRig || 'ken_burns'] || 'ken_burns';
                    })()}
                    localFrame={localFrame}
                    durationFrames={durFrames}
                    fps={fps}
                  >
                    <AssetErrorBoundary assetId={activeScene?.id || activeScene?.effect || 'scene_asset'} fallbackTitle={resolvedTitle || activeScene?.microLabel || 'Scene Asset'}>
                      {CHART_TYPES.includes(activeScene.effect) ? (
                        <ChartRenderer
                          type={activeScene.effect}
                          title={resolvedTitle}
                          subtitle={activeScene.microLabel}
                          unit={activeScene.data?.unit || ''}
                          accentColor={style.accent_color}
                          data={
                            activeScene.data?.chartData && activeScene.data.chartData.length > 0
                              ? activeScene.data.chartData.map((v: any, i: number) => ({
                                  label: activeScene.data.chartLabels?.[i] || `Item ${i + 1}`,
                                  value: Number(v) || 50 * (i + 1),
                                  color: style.accent_color,
                                }))
                              : sceneItems.length > 0
                                ? sceneItems.map((item, i) => ({
                                    label: String(item),
                                    value: (i + 1) * 35,
                                    color: style.accent_color,
                                  }))
                                : undefined
                          }
                          highlightIndex={0}
                          localFrame={localFrame}
                          fps={fps}
                          compact={!isLandscape}
                        />
                      ) : LIVE_ASSET_TYPES.includes(activeScene.effect) || activeScene.data?.liveAsset ? (
                        <LiveAssetRenderer
                          type={LIVE_ASSET_TYPES.includes(activeScene.effect) ? activeScene.effect : activeScene.data?.liveAsset?.type || 'metric_rocket'}
                          title={activeScene.data?.liveAsset?.title || resolvedTitle || activeScene.microLabel}
                          subtitle={activeScene.data?.liveAsset?.subtitle || activeScene.microLabel}
                          icon={activeScene.data?.liveAsset?.icon || activeScene.data?.icon}
                          accentColor={activeScene.data?.liveAsset?.accentColor || style.accent_color}
                          items={sceneItems.length > 0 ? sceneItems : [resolvedTitle || activeScene.text || 'Live Metric']}
                          localFrame={localFrame}
                          fps={fps}
                          style={style}
                          compact={!isLandscape}
                        />
                      ) : (
                        <EffectRenderer
                          effect={activeScene.effect}
                          {...(activeScene.data || {})}
                          mediaSrc={validSceneMediaSrc || undefined}
                          title={resolvedTitle}
                          items={sceneItems}
                          textLines={sceneTextLines}
                          microLabel={activeScene.microLabel || ''}
                          brandTag={activeScene.data?.brandTag || project.brandTag}
                          style={style}
                          localFrame={localFrame}
                          durationFrames={durFrames}
                          fps={fps}
                        />
                      )}
                    </AssetErrorBoundary>
                  </CameraRig>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Optional Flash Cut Beat Overlay */}
      {flashOpacity > 0 && (
        <div style={{ position: 'absolute', inset: 0, background: style.light ? style.accent_color : '#FFFFFF', opacity: flashOpacity, pointerEvents: 'none', zIndex: 28 }} />
      )}

      {/* Layer 3D: Mode A World-Styled Timed Kinetic Pop-Up Callouts & Stickers */}
      {!isTalkingHead &&
        activeScene &&
        ((activeScene.popups || []) as ScenePopup[]).map((pu, idx) => {
          const baseDelay = Math.max(0, Number(pu.delaySec ?? 0.3 + idx * 0.65));
          const triggerDelay = resolveTriggerWordDelaySec(pu.triggerWord, project.audio_data?.words, baseDelay, activeScene.start || 0);
          const delaySec = Math.max(0, triggerDelay);
          const spanSec = Number(pu.durationSec ?? 99);
          const sceneLocalSec = localFrame / Math.max(1, fps);
          if (sceneLocalSec < delaySec || sceneLocalSec > delaySec + spanSec) return null;
          const puLocalF = Math.max(0, Math.round((sceneLocalSec - delaySec) * fps));
          const puPop = popSpring(puLocalF, fps, 0, 12, 260);
          const pos = pu.position || (idx % 2 === 0 ? 'upper-right' : 'lower-left');
          const topOff = Math.round((isLandscape ? 88 : isCompactHeight ? 112 : 138) * customFitScale);
          const botOff = captionBottom + Math.round((isLandscape ? 92 : 112) * customFitScale);
          const sideOff = Math.round((isLandscape ? 46 : 34) * customFitScale);

          const posCss: React.CSSProperties =
            pos === 'upper-left'
              ? { top: topOff, left: sideOff, transform: `translateX(${((1 - puPop) * -22).toFixed(1)}px) scale(${(0.8 + 0.2 * puPop).toFixed(4)})` }
              : pos === 'lower-left'
                ? { bottom: botOff, left: sideOff, transform: `translateY(${((1 - puPop) * 20).toFixed(1)}px) scale(${(0.8 + 0.2 * puPop).toFixed(4)})` }
                : pos === 'lower-right'
                  ? { bottom: botOff, right: sideOff, transform: `translateY(${((1 - puPop) * 20).toFixed(1)}px) scale(${(0.8 + 0.2 * puPop).toFixed(4)})` }
                  : { top: topOff, right: sideOff, transform: `translateX(${((1 - puPop) * 22).toFixed(1)}px) scale(${(0.8 + 0.2 * puPop).toFixed(4)})` };

          const isWarning = pu.styleKind === 'warning_tag';
          const chipAccent = isWarning ? '#F87171' : style.accent_color;
          const chipRadius =
            chromeId === 'terminal_hud' || chromeId === 'swiss_brutalist'
              ? 8
              : chromeId === 'arcade_hud'
                ? 12
                : chromeId === 'editorial_paper'
                  ? 10
                  : 999;

          return (
            <div
              key={pu.id || `pu_${idx}`}
              style={{
                position: 'absolute',
                zIndex: 29,
                pointerEvents: 'none',
                opacity: Math.min(1, puPop * 1.8),
                maxWidth: Math.round((isLandscape ? 390 : 440) * customFitScale),
                ...posCss,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: Math.round(10 * customFitScale),
                  padding: `${Math.round(9 * customFitScale)}px ${Math.round(16 * customFitScale)}px`,
                  borderRadius: chipRadius,
                  background:
                    chromeId === 'pixar_cartoon'
                      ? 'linear-gradient(135deg, #1E3A8A, #0F2454)'
                      : chromeId === 'editorial_paper'
                        ? '#FFFDF9'
                        : style.light
                          ? 'rgba(255,255,255,0.94)'
                          : 'rgba(11,15,22,0.90)',
                  border:
                    chromeId === 'pixar_cartoon'
                      ? `2.5px solid #FACC15`
                      : `2px solid ${chipAccent}`,
                  boxShadow:
                    chromeId === 'editorial_paper'
                      ? `4px 4px 0px ${chipAccent}44`
                      : `0 12px 30px rgba(0,0,0,0.34), 0 0 20px ${chipAccent}33`,
                  color: chromeId === 'editorial_paper' ? '#111827' : style.text_color,
                }}
              >
                <div
                  style={{
                    width: Math.round(28 * customFitScale),
                    height: Math.round(28 * customFitScale),
                    borderRadius: chipRadius === 8 || chipRadius === 12 ? 6 : 999,
                    background: `${chipAccent}24`,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <SceneIcon name={pu.icon || (isWarning ? 'alert-triangle' : 'zap')} size={Math.round(15 * customFitScale)} color={chipAccent} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {pu.badge && (
                    <span
                      style={{
                        fontFamily: getMonoFont(style),
                        fontSize: Math.round(10 * customFitScale),
                        fontWeight: 800,
                        letterSpacing: '0.1em',
                        color: chipAccent,
                      }}
                    >
                      {pu.badge.toUpperCase()}
                    </span>
                  )}
                  <span
                    style={{
                      fontFamily: getDisplayFont(style, pu.text),
                      fontSize: Math.round((isLandscape ? 16 : 19) * customFitScale),
                      fontWeight: 800,
                      lineHeight: 1.2,
                    }}
                  >
                    {pu.text}
                  </span>
                  {pu.subtext && (
                    <span
                      style={{
                        fontFamily: getBodyFont(style, pu.subtext),
                        fontSize: Math.round(12 * customFitScale),
                        color: style.muted_color,
                        fontWeight: 600,
                      }}
                    >
                      {pu.subtext}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

      {/* Layer 3B: Mode B Automated Keyword Cutaways, Split-Screens & Floating Overlay Cards */}
      {isTalkingHead &&
        (project.overlays || []).map((ov) => {
          if (timeSec < ov.start || timeSec > ov.end) return null;
          const startF = Math.round(ov.start * fps);
          const endF = Math.round(ov.end * fps);
          const localF = Math.max(0, frame - startF);
          const durF = Math.max(15, endF - startF);
          const dispMode = ov.displayMode || (project.talkingHead?.animationStyle === 'split_presenter' ? 'split' : 'floating');
          const { containerStyle: ovTransStyle } = computeTransitionStyle(ov.transition || 'cross_zoom', localF, durF, fps);
          const ovStyle: StylePreset = ov.accentColor ? { ...style, accent_color: ov.accentColor, accent_secondary: ov.accentColor } : style;

          if (dispMode === 'cutaway') {
            return (
              <div
                key={ov.id}
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: isLandscape ? '86px 76px 175px 76px' : '135px 52px 320px 52px',
                  zIndex: 20,
                  pointerEvents: 'none',
                  ...ovTransStyle,
                }}
              >
                <div style={{ transform: `scale(${isLandscape ? 0.72 : 0.88})` }}>
                  <EffectRenderer
                    effect={ov.effect}
                    title={ov.title}
                    number={ov.number}
                    textLines={ov.textLines}
                    items={ov.items}
                    mediaSrc={isValidMediaAssetUrl(ov.mediaSrc) ? ov.mediaSrc : undefined}
                    icon={ov.icon}
                    chartData={ov.chartData}
                    chartLabels={ov.chartLabels}
                    sourceNote={ov.sourceNote}
                    microLabel={ov.keyword ? `KEYWORD: ${ov.keyword.toUpperCase()}` : undefined}
                    style={ovStyle}
                    localFrame={localF}
                    durationFrames={durF}
                    fps={fps}
                  />
                </div>
              </div>
            );
          }

          if (dispMode === 'split') {
            return (
              <div
                key={ov.id}
                style={{
                  position: 'absolute',
                  top: isLandscape ? 82 : '48%',
                  left: isLandscape ? '47%' : 36,
                  right: isLandscape ? 42 : 36,
                  bottom: isLandscape ? 140 : captionBottom + 115,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 22,
                  pointerEvents: 'none',
                  ...ovTransStyle,
                }}
              >
                <div style={{ transform: `scale(${isLandscape ? 0.64 : 0.78})` }}>
                  <EffectRenderer
                    effect={ov.effect}
                    title={ov.title}
                    number={ov.number}
                    textLines={ov.textLines}
                    items={ov.items}
                    mediaSrc={isValidMediaAssetUrl(ov.mediaSrc) ? ov.mediaSrc : undefined}
                    icon={ov.icon}
                    chartData={ov.chartData}
                    chartLabels={ov.chartLabels}
                    sourceNote={ov.sourceNote}
                    microLabel={ov.keyword ? ov.keyword.toUpperCase() : undefined}
                    style={ovStyle}
                    localFrame={localF}
                    durationFrames={durF}
                    fps={fps}
                    compact
                  />
                </div>
              </div>
            );
          }

          const posStyle = getOverlayPositionStyle(ov.position, true);
          return (
            <div
              key={ov.id}
              style={{
                ...posStyle,
                ...ovTransStyle,
                transform: `${posStyle.transform || ''} ${ovTransStyle.transform || ''}`.trim(),
                pointerEvents: 'none',
              }}
            >
              <EffectRenderer
                effect={ov.effect}
                title={ov.title}
                number={ov.number}
                textLines={ov.textLines}
                items={ov.items}
                mediaSrc={isValidMediaAssetUrl(ov.mediaSrc) ? ov.mediaSrc : undefined}
                icon={ov.icon}
                chartData={ov.chartData}
                chartLabels={ov.chartLabels}
                sourceNote={ov.sourceNote}
                microLabel={ov.keyword ? ov.keyword.toUpperCase() : undefined}
                style={ovStyle}
                localFrame={localF}
                durationFrames={durF}
                fps={fps}
                compact
              />
            </div>
          );
        })}

      {/* Layer 3C: Mode B Automatic Kinetic Pop-Up Text & Callout Badges */}
      {isTalkingHead &&
        (project.talkingHead?.popTexts || []).map((pt) => {
          if (timeSec < pt.start || timeSec > pt.end) return null;
          const startF = Math.round(pt.start * fps);
          const endF = Math.round(pt.end * fps);
          const localF = Math.max(0, frame - startF);
          const durF = Math.max(12, endF - startF);
          const popIn = popSpring(localF, fps, 0, 11, 290);
          const fadeOut = localF > durF - 8 ? Math.max(0, (durF - localF) / 8) : 1;
          const ptAccent = pt.accentColor || style.accent_color || '#FF6B1A';

          const posMap: Record<string, React.CSSProperties> = {
            'upper-center': { top: isLandscape ? 92 : 138, left: '50%', transform: `translate(-50%, ${(1 - popIn) * -18}px) scale(${0.75 + 0.25 * popIn})` },
            'upper-left': { top: isLandscape ? 105 : 156, left: isLandscape ? 54 : 36, transform: `translateY(${(1 - popIn) * -16}px) scale(${0.75 + 0.25 * popIn})` },
            'upper-right': { top: isLandscape ? 105 : 156, right: isLandscape ? 54 : 36, transform: `translateY(${(1 - popIn) * -16}px) scale(${0.75 + 0.25 * popIn})` },
            'mid-left': { top: isLandscape ? '38%' : '29%', left: isLandscape ? 48 : 32, transform: `translateX(${(1 - popIn) * -28}px) scale(${0.78 + 0.22 * popIn})` },
            'mid-right': { top: isLandscape ? '38%' : '29%', right: isLandscape ? 48 : 32, transform: `translateX(${(1 - popIn) * 28}px) scale(${0.78 + 0.22 * popIn})` },
          };
          const boxPos = posMap[pt.position] || posMap['upper-right'];
          const isStat = pt.styleKind === 'stat_sticker';
          const isBanner = pt.styleKind === 'highlight_banner';

          return (
            <div
              key={pt.id}
              style={{
                position: 'absolute',
                zIndex: 29,
                pointerEvents: 'none',
                opacity: Math.min(1, popIn * 2) * fadeOut,
                maxWidth: isLandscape ? 420 : 480,
                ...boxPos,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: isStat ? '14px 20px' : isBanner ? '12px 22px' : '10px 18px',
                  borderRadius: isStat ? 20 : 999,
                  background: isBanner
                    ? `linear-gradient(135deg, ${ptAccent}, ${style.accent_secondary || ptAccent})`
                    : 'rgba(11, 15, 22, 0.88)',
                  border: isBanner ? 'none' : `2px solid ${ptAccent}`,
                  boxShadow: `0 16px 38px rgba(0,0,0,0.45), 0 0 24px ${ptAccent}44`,
                  color: isBanner ? '#0B0F14' : '#F8FAFC',
                }}
              >
                {pt.icon && (
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 999,
                      background: isBanner ? 'rgba(11,15,22,0.16)' : `${ptAccent}26`,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <SceneIcon name={pt.icon} size={18} color={isBanner ? '#0B0F14' : ptAccent} />
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {pt.badge && (
                    <span style={{ fontFamily: getMonoFont(style), fontSize: 10.5, fontWeight: 800, letterSpacing: '0.12em', color: isBanner ? '#0B0F14' : ptAccent, opacity: 0.9 }}>
                      {pt.badge}
                    </span>
                  )}
                  <span
                    style={{
                      fontFamily: getDisplayFont(style, pt.text),
                      fontSize: isStat ? (isLandscape ? 28 : 34) : isLandscape ? 22 : 26,
                      fontWeight: 900,
                      lineHeight: hasBangla(pt.text) ? 1.3 : 1.12,
                      letterSpacing: hasBangla(pt.text) ? '0em' : '-0.01em',
                    }}
                  >
                    {pt.text}
                  </span>
                  {pt.subtext && (
                    <span style={{ fontFamily: getBodyFont(style, pt.subtext), fontSize: 13, fontWeight: 600, opacity: 0.85 }}>
                      {pt.subtext}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

      {/* Layer 4: Snappy Kinetic Burned-in Captions with 10 Modern Word & Block Animations */}
      {activeChunk && (() => {
        const chunkLocalF = Math.max(0, Math.round((timeSec - activeChunk.start) * fps));
        const animType = baseStyle.caption_animation || 'word_pop';
        // Crisp 100-140ms springs (stiffness 360) instead of slow sluggish fades
        const cEnter = popSpring(chunkLocalF, fps, 0, 11, 360);
        const wipePct = Math.min(1, Math.max(0, chunkLocalF / Math.max(3, Math.round(fps * 0.16))));
        const isProgressiveReveal =
          animType === 'word_reveal_pop' || animType === 'word_type_snap' || animType === 'type_snap';
        const isPerWordAnim = isProgressiveReveal || [
          'word_pop',
          'active_slam',
          'elastic_bounce',
          'focus_blur_snap',
        ].includes(animType);

        const boxTransform =
          animType === 'slide_up'
            ? `translateY(${((1 - cEnter) * 14).toFixed(1)}px)`
            : animType === 'scale_glow'
              ? `scale(${(0.92 + 0.08 * cEnter).toFixed(4)})`
              : animType === 'glide_wipe'
                ? `translateY(${((1 - wipePct) * 8).toFixed(1)}px)`
                : isPerWordAnim
                  ? 'none'
                  : `translateY(${((1 - cEnter) * 8).toFixed(1)}px) scale(${(0.94 + 0.06 * cEnter).toFixed(4)})`;

        return (
          <div
            key={`chunk-${activeChunk.start}-${activeChunk.text}`}
            style={{
              position: 'absolute',
              left: sideMargin,
              right: sideMargin,
              bottom: captionBottom,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              zIndex: 35,
              pointerEvents: 'none',
              transform: boxTransform,
              clipPath: animType === 'glide_wipe' ? `inset(0 ${((1 - wipePct) * 100).toFixed(1)}% 0 0)` : undefined,
              opacity: isPerWordAnim || animType === 'glide_wipe' ? 1 : Math.min(1, cEnter * 2.2),
            }}
          >
            {activeChunk.lines.map((line, lIdx) => (
              <div
                key={lIdx}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: isLandscape ? '8px 20px' : '10px 18px',
                  padding:
                    isProgressiveReveal || baseStyle.caption_style === 'bold_outline' || baseStyle.caption_style === 'underline_sweep'
                      ? '4px 12px'
                      : isLandscape
                        ? '8px 20px'
                        : '10px 24px',
                  borderRadius: baseStyle.caption_style === 'karaoke_box' ? 10 : 16,
                  background:
                    isProgressiveReveal || baseStyle.caption_style === 'bold_outline' || baseStyle.caption_style === 'underline_sweep'
                      ? 'transparent'
                      : baseStyle.caption_style === 'karaoke_box'
                        ? style.light ? 'rgba(15, 23, 42, 0.90)' : 'rgba(5, 8, 12, 0.92)'
                        : captionBg,
                  border:
                    isProgressiveReveal || baseStyle.caption_style === 'bold_outline' || baseStyle.caption_style === 'underline_sweep'
                      ? 'none'
                      : baseStyle.caption_style === 'karaoke_box'
                        ? `1.5px solid ${style.accent_color}55`
                        : `1px solid ${captionBorder}`,
                  boxShadow:
                    isProgressiveReveal || baseStyle.caption_style === 'bold_outline' || baseStyle.caption_style === 'underline_sweep'
                      ? 'none'
                      : '0 10px 28px rgba(0,0,0,0.22)',
                }}
              >
                {line.map((w, wIdx) => {
                  const isActive = timeSec >= w.start - 0.025 && timeSec <= w.end + 0.07;
                  const isPast = timeSec > w.end + 0.07;
                  const wordStarted = timeSec >= w.start - 0.025;
                  const wordLocalF = Math.max(0, Math.round((timeSec - w.start) * fps));
                  const wordPop = wordStarted ? popSpring(wordLocalF, fps, 0, 12, 340) : 0;
                  const wStart = Number(w.start || 0);
                  const wEnd = Math.max(wStart + 0.06, Number(w.end || wStart + 0.06));
                  const t0 = wStart - 0.05;
                  const t1 = wStart + 0.02;
                  const t2 = Math.max(t1 + 0.01, wEnd - 0.01);
                  const t3 = Math.max(t2 + 0.02, wEnd + 0.10);
                  const wordEase = interpolate(
                    timeSec,
                    [t0, t1, t2, t3],
                    [0, 1, 1, 0],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }
                  );
                  const stagDelay = (lIdx * 3 + wIdx) * Math.max(1, Math.round(fps * 0.016));
                  const wordStagger = popSpring(chunkLocalF, fps, stagDelay, 12, 380);
                  const wordHasBn = hasBangla(w.text);
                  const isKw = Boolean(w.isKeyword);

                  const fontFamily = wordHasBn
                    ? `'${style.bangla_font || 'HindSiliguriLocal'}', 'NotoSansBengaliLocal', sans-serif`
                    : getDisplayFont(style, w.text);

                  // Continuous 60fps per-word motion geometry (clean 2D transform avoids headless 3D tile bugs)
                  let wordOpacity = 1;
                  let wordTx = 0;
                  let wordTy = 0;
                  let wordRot = 0;
                  let wordScale = 1;

                  if (animType === 'word_reveal_pop') {
                    wordOpacity = wordStarted || isPast ? Math.min(1, wordPop * 2.5) : 0;
                    wordScale = wordStarted ? 1.0 + 0.08 * wordEase : 0.72;
                    wordTy = wordStarted ? (1 - wordPop) * 8 : 8;
                  } else if (animType === 'word_type_snap' || animType === 'type_snap') {
                    wordOpacity = wordStarted || isPast ? 1 : 0;
                    wordScale = 1.0 + 0.07 * wordEase;
                  } else if (animType === 'active_slam') {
                    wordScale = 1.0 + (0.16 - 0.09 * Math.min(1, wordPop)) * wordEase + 0.03 * wordEase;
                    wordTy = -3.5 * wordEase;
                    wordRot = wordEase * (wIdx % 2 === 0 ? -1.4 : 1.4) * (1 - Math.min(1, wordPop));
                  } else if (animType === 'elastic_bounce') {
                    wordOpacity = 0.85 + 0.15 * wordStagger;
                    wordTy = (1 - wordStagger) * 10 - 4 * wordEase;
                    wordScale = 0.90 + 0.10 * wordStagger + 0.08 * wordEase;
                  } else if (animType === 'slide_up') {
                    wordOpacity = 0.85 + 0.15 * wordStagger;
                    wordTy = (1 - wordStagger) * 10 - 2.5 * wordEase;
                    wordScale = 1.0 + 0.07 * wordEase;
                  } else if (animType === 'focus_blur_snap') {
                    wordOpacity = 0.55 + 0.45 * Math.max(wordEase, isPast ? 0.65 : 0);
                    wordScale = 0.95 + 0.13 * wordEase;
                  } else if (animType === 'glide_wipe') {
                    wordScale = 1.0 + 0.06 * wordEase;
                    wordTy = -2 * wordEase;
                  } else if (animType === 'scale_glow') {
                    wordScale = 1.0 + 0.09 * wordEase;
                  } else {
                    // `word_pop` / `spring_pop`: instant legible chunk reveal + silky active wave
                    wordOpacity = 0.88 + 0.12 * wordStagger;
                    wordTy = (1 - wordStagger) * 5 - 3 * wordEase;
                    wordScale = 0.94 + 0.06 * wordStagger + 0.07 * wordEase;
                  }

                  const hasConstantPillPad = ['word_pill', 'kinetic_bounce', 'karaoke_box'].includes(baseStyle.caption_style);
                  const isAtRest =
                    Math.abs(wordTx) < 0.05 &&
                    Math.abs(wordTy) < 0.05 &&
                    Math.abs(wordScale - 1) < 0.002 &&
                    Math.abs(wordRot) < 0.05;
                  const composedTransform = isAtRest
                    ? 'none'
                    : `translateY(${wordTy.toFixed(1)}px) scale(${wordScale.toFixed(4)})${wordRot ? ` rotate(${wordRot.toFixed(2)}deg)` : ''}`;

                  const activeVisualMap: Record<string, React.CSSProperties> = {
                    word_pill: {
                      background: accentGradient(style),
                      color: style.light ? '#FFFFFF' : '#0B0F14',
                      borderRadius: 10,
                      boxShadow: `0 0 18px ${style.accent_color}55`,
                    },
                    karaoke_box: {
                      background: style.accent_color,
                      color: '#0B0F14',
                      borderRadius: 6,
                    },
                    underline_sweep: {
                      color: style.accent_color,
                      borderBottom: `4px solid ${style.accent_color}`,
                      paddingBottom: 2,
                      textShadow: style.light ? '0 2px 8px rgba(255,255,255,0.9)' : '0 4px 14px rgba(0,0,0,0.95)',
                    },
                    kinetic_bounce: {
                      background: accentGradient(style),
                      color: style.light ? '#FFFFFF' : '#0B0F14',
                      borderRadius: 10,
                      boxShadow: `0 6px 20px ${style.accent_color}66`,
                    },
                  };

                  const wordVisual: React.CSSProperties =
                    isActive && activeVisualMap[baseStyle.caption_style]
                      ? {
                          padding: hasConstantPillPad ? '3px 11px' : undefined,
                          ...activeVisualMap[baseStyle.caption_style],
                        }
                      : {
                          padding: hasConstantPillPad ? '3px 11px' : undefined,
                          borderRadius: hasConstantPillPad ? 10 : undefined,
                          color: isActive
                            ? style.accent_color
                            : isKw
                              ? baseStyle.caption_style === 'bold_outline'
                                ? style.accent_color
                                : style.accent_secondary
                              : isPast
                                ? baseStyle.caption_style === 'karaoke_box' || baseStyle.caption_style === 'bold_outline'
                                  ? '#FFFFFF'
                                  : style.text_color
                                : baseStyle.caption_style === 'karaoke_box'
                                  ? 'rgba(255,255,255,0.72)'
                                  : baseStyle.caption_style === 'bold_outline'
                                    ? 'rgba(255,255,255,0.96)'
                                    : style.light
                                      ? 'rgba(15, 23, 42, 0.72)'
                                      : 'rgba(247, 245, 240, 0.76)',
                          background:
                            isProgressiveReveal &&
                            isPast &&
                            hasConstantPillPad
                              ? captionBg
                              : isKw && !isActive && hasConstantPillPad
                                ? `${style.accent_secondary}22`
                                : 'transparent',
                          WebkitTextStroke:
                            baseStyle.caption_style === 'bold_outline'
                              ? '3px rgba(6, 9, 14, 0.94)'
                              : undefined,
                          paintOrder:
                            baseStyle.caption_style === 'bold_outline'
                              ? 'stroke fill'
                              : undefined,
                          textShadow:
                            baseStyle.caption_style === 'bold_outline'
                              ? '0 4px 12px rgba(0,0,0,0.96), 0 0 6px #06090E'
                              : isProgressiveReveal || baseStyle.caption_style === 'underline_sweep'
                                ? style.light
                                  ? '0 2px 10px rgba(255,255,255,0.95)'
                                  : '0 4px 16px rgba(0,0,0,0.95), 0 0 4px #0B0F14'
                                : (isActive || isKw) && (baseStyle.caption_style === 'minimal_glow' || animType === 'scale_glow' || animType === 'active_slam')
                                  ? `0 0 22px ${style.accent_color}`
                                  : 'none',
                        };

                  return (
                    <span
                      key={`${activeChunk.start}-${lIdx}-${wIdx}`}
                      style={{
                        fontFamily,
                        fontSize: captionFontSize,
                        fontWeight: wordHasBn ? 700 : 800,
                        lineHeight: wordHasBn ? 1.40 : 1.24,
                        display: 'inline-block',
                        opacity: wordOpacity,
                        transform: composedTransform,
                        ...wordVisual,
                      }}
                    >
                      {w.text}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })()}

      {/* Layer 5: Segmented Story-Style Progress Bar */}
      <div
        style={{
          position: 'absolute',
          left: sideMargin,
          right: sideMargin,
          bottom: bottomBarOffset,
          display: 'flex',
          alignItems: 'center',
          gap: scenes.length > 26 ? 3 : scenes.length > 14 ? 6 : 10,
          zIndex: 40,
          pointerEvents: 'none',
        }}
      >
        {(isTalkingHead || !scenes.length ? [{ id: 'track_0', start: 0, end: totalSec }] : scenes).map((seg, idx) => {
          const span = Math.max(0.1, seg.end - seg.start);
          const pct = Math.min(1, Math.max(0, (timeSec - seg.start) / span));
          const isCurrent = timeSec >= seg.start && timeSec <= seg.end;
          return (
            <div
              key={seg.id || idx}
              style={{
                flex: span,
                height: isCurrent ? 8 : 6,
                borderRadius: 99,
                background: style.light ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.18)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${pct * 100}%`,
                  height: '100%',
                  background: accentGradient(style),
                  boxShadow: isCurrent ? `0 0 12px ${style.accent_color}` : 'none',
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
