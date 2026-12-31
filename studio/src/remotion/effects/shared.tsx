import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import {
  AlertTriangle,
  AudioWaveform,
  Award,
  Banknote,
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Crosshair,
  Database,
  FileCheck2,
  Filter,
  Flame,
  Gamepad2,
  GitCompare,
  Globe,
  Globe2,
  Headphones,
  Heart,
  HeartPulse,
  Home,
  Landmark,
  Layers,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquare,
  Mic,
  Network,
  Newspaper,
  PieChart,
  Plane,
  Play,
  Rocket,
  Scale,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  SplitSquareHorizontal,
  Stamp,
  Star,
  Target,
  Terminal,
  Train,
  TrendingUp,
  Trophy,
  Video,
  Volume2,
  Wallet,
  Wind,
  Zap,
  GraduationCap,
  type LucideProps,
} from 'lucide-react';
import type { SceneDataProps, StylePreset, WorldChromeId } from '../../types/studio';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  sparkles: Sparkles,
  rocket: Rocket,
  'trending-up': TrendingUp,
  cpu: Cpu,
  bot: Bot,
  'code-2': Code2,
  terminal: Terminal,
  'shield-check': ShieldCheck,
  lock: Lock,
  globe: Globe,
  'graduation-cap': GraduationCap,
  'book-open': BookOpen,
  landmark: Landmark,
  wallet: Wallet,
  banknote: Banknote,
  clock: Clock,
  calendar: Calendar,
  'check-circle-2': CheckCircle2,
  'alert-triangle': AlertTriangle,
  flame: Flame,
  zap: Zap,
  award: Award,
  briefcase: Briefcase,
  'building-2': Building2,
  'file-check-2': FileCheck2,
  plane: Plane,
  train: Train,
  home: Home,
  'heart-pulse': HeartPulse,
  search: Search,
  filter: Filter,
  star: Star,
  'bar-chart-3': BarChart3,
  'pie-chart': PieChart,
  layers: Layers,
  target: Target,
  compass: Compass,
  video: Video,
  mic: Mic,
  headphones: Headphones,
  brain: Brain,
  database: Database,
  cloud: Cloud,
  smartphone: Smartphone,
  wind: Wind,
  heart: Heart,
  sliders: SlidersHorizontal,
  'message-square': MessageSquare,
  'audio-waveform': AudioWaveform,
  play: Play,
  scale: Scale,
  'git-compare': GitCompare,
  newspaper: Newspaper,
  'globe-2': Globe2,
  'map-pin': MapPin,
  stamp: Stamp,
  'message-circle': MessageCircle,
  'split-horizontal': SplitSquareHorizontal,
  trophy: Trophy,
  'check-square': CheckSquare,
  'gamepad-2': Gamepad2,
  crosshair: Crosshair,
  'volume-2': Volume2,
  server: Server,
  network: Network,
};

export const SceneIcon: React.FC<{ name?: string; size?: number; color?: string }> = ({
  name,
  size = 22,
  color = 'currentColor',
}) => {
  if (!name) return null;
  const Comp = ICON_MAP[name.trim().toLowerCase()] || Sparkles;
  return <Comp size={size} color={color} strokeWidth={2.2} />;
};

function normForDedup(val?: string): string {
  return String(val || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\u0980-\u09FF]+/gu, ' ')
    .trim();
}

export function isHeadingDuplicateOfItem(heading?: string, firstItem?: string): boolean {
  const h = normForDedup(heading);
  const f = normForDedup(firstItem);
  if (!h || !f) return false;
  if (h === f) return true;
  const hWords = h.split(/\s+/);
  const fWords = f.split(/\s+/);
  if (hWords.length >= 2 && fWords.length >= hWords.length && hWords.every((w, i) => fWords[i] === w)) {
    return true;
  }
  const fClean = f
    .replace(/^(?:first|second|third|fourth|next|then|finally|meanwhile|step \d+)\s+/, '')
    .split(/\s+/);
  if (hWords.length >= 2 && fClean.length >= hWords.length && hWords.every((w, i) => fClean[i] === w)) {
    return true;
  }
  return false;
}

export function resolveHeading(
  title?: string,
  microLabel?: string,
  items?: string[] | string,
  textLines?: string[] | string
): string {
  const firstBody = toList(items)[0] || toList(textLines)[0] || '';
  const explicit = (title || '').trim();
  if (explicit && !isHeadingDuplicateOfItem(explicit, firstBody)) {
    return explicit;
  }
  const micro = (microLabel || '').trim();
  const isGenericSceneCounter = /^SCENE\s+\d+$/i.test(micro);
  if (micro && !(firstBody && isGenericSceneCounter) && !isHeadingDuplicateOfItem(micro, firstBody)) {
    return micro;
  }
  return '';
}

export function toList(val?: string[] | string): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v || '').trim()).filter(Boolean);
  if (typeof val === 'string' && val.trim()) return [val.trim()];
  return [];
}

export function isValidMediaAssetUrl(raw?: string): boolean {
  const s = String(raw || '').trim();
  if (!s) return false;
  // Never render legacy synthetic placeholder cards (`mcache_*.png`) or raw text search queries
  if (/\/?mcache_[a-f0-9]+\.png(?:[?#].*)?$/i.test(s)) return false;
  return (
    /^(?:https?:\/\/|\/media\/|\/assets\/|\/uploads\/|blob:|data:image\/)/i.test(s) ||
    /^(?!.*\s)[^\s]+\.(?:jpe?g|png|webp|gif|svg|mp4|webm)(?:[?#].*)?$/i.test(s)
  );
}

export interface EffectComponentProps extends SceneDataProps {
  style: StylePreset;
  localFrame: number;
  durationFrames: number;
  fps: number;
  compact?: boolean;
  microLabel?: string;
}

export function hasBangla(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text || '');
}

export function getDisplayFont(style: StylePreset, sample = ''): string {
  const base = style.display_font || 'PlusJakartaSansLocal';
  const bn = style.bangla_font || 'HindSiliguriLocal';
  return hasBangla(sample)
    ? `'${bn}', 'NotoSansBengaliLocal', '${base}', sans-serif`
    : `'${base}', 'InterLocal', '${bn}', 'NotoSansBengaliLocal', sans-serif`;
}

export function getBodyFont(style: StylePreset, sample = ''): string {
  const base = style.body_font || 'InterLocal';
  const bn = style.bangla_font || 'HindSiliguriLocal';
  return hasBangla(sample)
    ? `'${bn}', 'NotoSansBengaliLocal', '${base}', sans-serif`
    : `'${base}', '${bn}', 'NotoSansBengaliLocal', sans-serif`;
}

export function getMonoFont(style: StylePreset): string {
  return `'${style.mono_font || 'JetBrainsMonoLocal'}', monospace`;
}

export function popSpring(
  frame: number,
  fps: number,
  delay = 0,
  damping = 13,
  stiffness = 175
): number {
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping, stiffness, mass: 0.85 },
  });
}

export function smoothStep(frame: number, startFrame: number, endFrame: number, outMin = 0, outMax = 1): number {
  return interpolate(frame, [startFrame, Math.max(startFrame + 1, endFrame)], [outMin, outMax], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
}

export function parseNumericMetric(raw?: string): { prefix: string; value: number; decimals: number; suffix: string } | null {
  if (!raw) return null;
  const m = /^([$€£৳+-]?)(\d+(?:\.\d+)?)(.*)$/.exec(raw.trim());
  if (!m) return null;
  const dec = m[2].includes('.') ? m[2].split('.')[1].length : 0;
  return {
    prefix: m[1] || '',
    value: parseFloat(m[2]),
    decimals: dec,
    suffix: m[3] || '',
  };
}

export function isLightStyle(style: StylePreset): boolean {
  const hex = (style.bg_color || '#0B0F14').replace('#', '');
  if (hex.length === 6) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150;
  }
  return false;
}

export function resolveWorldChrome(style: StylePreset): Exclude<WorldChromeId, 'auto'> {
  const explicit = style.world_chrome;
  if (explicit && explicit !== 'auto') return explicit;
  const st = String(style.stage_id || '').toLowerCase();
  if (st === 'cloud_blueprint_grid') return 'system_blueprint';
  if (st === 'arcade_chaos_grid') return 'arcade_hud';
  if (st === 'fb_cartoon_sky') return 'pixar_cartoon';
  if (st === 'fb_cinematic_teal_orange') return 'cinematic_reel';
  if (st === 'fb_dark_waveform') return 'dark_waveform';
  if (st === 'ref_crimson_paper' || st === 'editorial_magazine') return 'editorial_paper';
  if (st === 'ref_midnight_countdown' || st === 'was_midnight_radar' || st === 'was_indigo_space') return 'midnight_constellation';
  if (st === 'terminal_matrix') return 'terminal_hud';
  if (st === 'swiss_kinetic' || st === 'split_dual_stage') return 'swiss_brutalist';
  if (st === 'neon_synth_pulse' || st === 'was_emerald_liquid' || st === 'was_fintech_lime' || st === 'was_kinetic_spline') return 'neon_cyber';
  if (st === 'was_bento_analytics' || st === 'clean_minimal_light') return 'bento_contrast';
  if (st.startsWith('was_pastel') || st.startsWith('was_periwinkle') || st.startsWith('was_lavender') || st.startsWith('was_editorial') || st.startsWith('was_orbital')) {
    return 'pastel_macos';
  }
  return isLightStyle(style) ? 'bento_contrast' : 'neon_cyber';
}

export function cardSurface(style: StylePreset, extra?: React.CSSProperties): React.CSSProperties {
  const light = isLightStyle(style);
  const chrome = resolveWorldChrome(style);

  let chromeCss: React.CSSProperties = {
    background: style.card_bg || (light ? '#FFFFFF' : '#141A21'),
    border: `1.5px solid ${style.card_border || (light ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.10)')}`,
    borderRadius: style.corner_radius ?? 28,
    boxShadow: light
      ? '0 20px 55px rgba(15,23,42,0.08), inset 0 1px 0 rgba(255,255,255,0.9)'
      : '0 24px 68px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.06)',
  };

  if (chrome === 'pastel_macos') {
    chromeCss = {
      background: light ? 'rgba(255,255,255,0.96)' : style.card_bg,
      border: `1.5px solid ${style.accent_color}30`,
      borderRadius: Math.max(24, style.corner_radius ?? 28),
      boxShadow: light
        ? `0 24px 62px ${style.accent_color}22, 0 8px 20px rgba(15,23,42,0.06), inset 0 2px 0 rgba(255,255,255,0.95)`
        : `0 24px 64px ${style.accent_color}26`,
    };
  } else if (chrome === 'editorial_paper') {
    chromeCss = {
      background: style.card_bg || '#FFFFFF',
      border: `2px solid ${style.accent_color}38`,
      borderTop: `6px solid ${style.accent_color}`,
      borderRadius: Math.min(18, style.corner_radius ?? 16),
      boxShadow: `10px 10px 0px ${style.accent_color}22, 0 18px 42px rgba(15,23,42,0.08)`,
    };
  } else if (chrome === 'terminal_hud') {
    chromeCss = {
      background: style.card_bg || '#07110D',
      border: `1.5px solid ${style.accent_color}66`,
      borderRadius: 12,
      boxShadow: `0 0 32px ${style.accent_color}26, inset 0 0 28px ${style.accent_color}0D`,
    };
  } else if (chrome === 'pixar_cartoon') {
    chromeCss = {
      background: 'linear-gradient(150deg, rgba(20,48,112,0.94) 0%, rgba(28,74,168,0.92) 100%)',
      border: `3px solid ${style.accent_color || '#FACC15'}`,
      borderRadius: 30,
      boxShadow: `0 10px 0 ${style.accent_color}55, 0 26px 65px rgba(8,18,52,0.65), inset 0 2px 0 rgba(255,255,255,0.28)`,
    };
  } else if (chrome === 'cinematic_reel') {
    chromeCss = {
      background: 'linear-gradient(160deg, rgba(10,22,26,0.95) 0%, rgba(5,10,12,0.96) 100%)',
      border: `1.5px solid ${style.accent_color}66`,
      borderBottom: `4px solid ${style.accent_secondary || '#14B8A6'}`,
      borderRadius: 20,
      boxShadow: `0 28px 72px rgba(0,0,0,0.82), 0 0 36px ${style.accent_color}22`,
    };
  } else if (chrome === 'midnight_constellation') {
    chromeCss = {
      background: 'rgba(13, 19, 38, 0.90)',
      border: `1.5px solid ${style.accent_secondary || '#38BDF8'}52`,
      borderTop: `3px solid ${style.accent_color || '#F43F5E'}`,
      borderRadius: 22,
      boxShadow: `0 0 46px ${style.accent_color}28, 0 24px 60px rgba(2,6,23,0.72)`,
    };
  } else if (chrome === 'dark_waveform') {
    chromeCss = {
      background: 'rgba(10, 21, 27, 0.86)',
      border: `1.5px solid ${style.accent_color}55`,
      borderRadius: 28,
      boxShadow: `0 0 50px ${style.accent_color}28, inset 0 1px 0 rgba(255,255,255,0.12)`,
    };
  } else if (chrome === 'swiss_brutalist') {
    chromeCss = {
      background: style.card_bg || '#191B20',
      border: `2.5px solid ${style.accent_color}`,
      borderRadius: 10,
      boxShadow: `8px 8px 0px ${style.accent_color}AA, 0 18px 40px rgba(0,0,0,0.55)`,
    };
  } else if (chrome === 'system_blueprint') {
    chromeCss = {
      background: 'rgba(10, 17, 32, 0.94)',
      border: `1.5px solid ${style.accent_color || '#38BDF8'}55`,
      borderTop: `3px solid ${style.accent_color || '#38BDF8'}`,
      borderRadius: 18,
      boxShadow: `0 22px 60px rgba(2,6,23,0.72), 0 0 38px ${style.accent_color || '#38BDF8'}22`,
    };
  } else if (chrome === 'arcade_hud') {
    chromeCss = {
      background: 'linear-gradient(155deg, rgba(13,17,34,0.95) 0%, rgba(21,16,41,0.95) 100%)',
      border: `2.5px solid ${style.accent_color || '#FACC15'}`,
      borderRadius: 20,
      boxShadow: `6px 6px 0px ${style.accent_secondary || '#FF3B6B'}88, 0 24px 58px rgba(0,0,0,0.68)`,
    };
  } else if (chrome === 'bento_contrast') {
    chromeCss = {
      background: light ? '#FFFFFF' : '#111827',
      border: `1.5px solid ${light ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.14)'}`,
      borderLeft: `6px solid ${style.accent_color}`,
      borderRadius: 22,
      boxShadow: light ? '0 18px 46px rgba(15,23,42,0.08)' : '0 22px 54px rgba(0,0,0,0.55)',
    };
  }

  return {
    ...chromeCss,
    ...extra,
  };
}

export function accentGradient(style: StylePreset): string {
  return `linear-gradient(135deg, ${style.accent_color || '#FF6B1A'} 0%, ${style.accent_secondary || '#FF8A3D'} 100%)`;
}

export function glowShadow(style: StylePreset, strength = 1): string {
  const c = style.accent_color || '#FF6B1A';
  const alpha = Math.round(Math.min(0.65, 0.34 * strength) * 255)
    .toString(16)
    .padStart(2, '0');
  return `0 0 42px ${c}${alpha}, 0 16px 40px rgba(0,0,0,0.5)`;
}
