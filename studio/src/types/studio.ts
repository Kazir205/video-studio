export type StageStyleId =
  | 'dokkholab_grid'
  | 'clean_minimal_light'
  | 'editorial_magazine'
  | 'terminal_matrix'
  | 'swiss_kinetic'
  | 'neon_synth_pulse'
  | 'split_dual_stage'
  | 'full_bleed_cinematic'
  | 'was_pastel_saas'
  | 'was_periwinkle_flow'
  | 'was_emerald_liquid'
  | 'was_editorial_bokeh'
  | 'was_kinetic_spline'
  | 'was_orbital_studio'
  | 'was_midnight_radar'
  | 'was_lavender_orbit'
  | 'was_fintech_lime'
  | 'was_bento_analytics'
  | 'was_indigo_space'
  | 'was_glass_photo'
  | 'ref_crimson_paper'
  | 'ref_midnight_countdown'
  | 'fb_cartoon_sky'
  | 'fb_cinematic_teal_orange'
  | 'fb_dark_waveform'
  | 'ai_cyber_obsidian'
  | 'spatial_glass_prism'
  | 'arcade_chaos_grid'
  | 'cloud_blueprint_grid';

export type WorldChromeId =
  | 'auto'
  | 'pastel_macos'
  | 'editorial_paper'
  | 'terminal_hud'
  | 'neon_cyber'
  | 'midnight_constellation'
  | 'pixar_cartoon'
  | 'cinematic_reel'
  | 'dark_waveform'
  | 'bento_contrast'
  | 'swiss_brutalist'
  | 'arcade_hud'
  | 'system_blueprint';

export type TransitionId =
  | 'auto'
  | 'cross_zoom'
  | 'slide_up'
  | 'slide_left'
  | 'iris_wipe'
  | 'flip_3d'
  | 'flash_cut'
  | 'smooth_dissolve'
  | 'fade'
  | 'smooth_slide'
  | 'glitch_cut'
  | 'whip_pan'
  | 'zoom_in';

export type CameraRigId =
  | 'auto'
  | 'push_in'
  | 'pull_out'
  | 'handheld_drift'
  | 'orbit_tilt'
  | 'punch_beat'
  | 'slow_push'
  | 'parallax'
  | 'kinetic_shake';

export type VoiceEnergyId = 'hook' | 'normal' | 'lesson' | 'question' | 'cta' | 'calm';

export type EffectId =
  | 'orbit'
  | 'chat_takeover'
  | 'frame_escape'
  | 'snap_zoom'
  | 'checklist_pop'
  | 'headline_stack'
  | 'zoom_transition'
  | 'growth_curve'
  | 'studio_reveal'
  | 'broll_overlay'
  | 'paper_cutout'
  | 'dolly_zoom'
  | 'magazine_cover'
  | 'liquid_glass'
  | 'zoom_through'
  | 'background_swap'
  | 'frame_break'
  | 'highlight_zoom'
  | 'phone_mockup'
  | 'kinetic_typography'
  | 'split_versus'
  | 'code_terminal'
  | 'kpi_trio'
  | 'radial_gauge'
  | 'timeline_spine'
  | 'notification_waterfall'
  | 'browser_window'
  | 'glitch_reveal'
  | 'card_fan'
  | 'audio_spectrum'
  | 'pyramid_funnel'
  | 'quote_spotlight'
  | 'matrix_grid'
  | 'countdown_burst'
  | 'was_saas_switcher'
  | 'was_bezier_flow'
  | 'was_liquid_ai_core'
  | 'was_kinetic_spline'
  | 'was_orbital_ribbons'
  | 'was_radar_crm'
  | 'was_pastel_orbit'
  | 'was_fintech_orbit'
  | 'was_bento_analytics'
  | 'was_glass_receipt'
  | 'ref_code_benchmark'
  | 'ref_countdown_constellation'
  | 'fb_cartoon_explainer'
  | 'fb_before_after_grade'
  | 'fb_waveform_promo'
  | 'anatomy_diagram'
  | 'myth_vs_fact'
  | 'news_clipping'
  | 'benchmark_bars'
  | 'pros_cons_scale'
  | 'concept_equation'
  | 'map_global_network'
  | 'document_contract'
  | 'dialogue_debate'
  | 'step_carousel_3d'
  | 'before_after_slider'
  | 'rank_ladder'
  | 'quadrant_matrix'
  | 'layer_stack'
  | 'code_diff'
  | 'feature_scorecard'
  | 'flow_decision_tree'
  | 'metric_sparkline'
  | 'poll_bars'
  | 'receipt_itemizer'
  | 'chapter_banner'
  | 'sticky_note_wall'
  | 'accordion_steps'
  | 'whiteboard_sketch'
  | 'podcast_episode_card'
  | 'ticker_tape'
  | 'magnifying_lens'
  | 'dual_phone_chat'
  | 'big_stat_trend'
  | 'heatmap_calendar'
  | 'donut_breakdown'
  | 'newspaper_column'
  | 'orbital_solar_system'
  | 'social_post_card'
  | 'browser_split_compare'
  | 'countdown_flip_clock'
  | 'ai_3d_neural_brain'
  | 'ai_architecture_flow'
  | 'ai_screen_zoom_spot'
  | 'ai_gpu_stack_3d'
  | 'ai_terminal_trace'
  | 'game_clip_reaction'
  | 'game_clip_breakdown'
  | 'sys_cdn_topology'
  | 'sys_cache_flow'
  | 'bar_chart_animated'
  | 'line_area_chart'
  | 'donut_ring_chart'
  | 'racing_bar_chart'
  | 'comparison_versus'
  | 'funnel_pyramid'
  | 'scatter_bubble_plot'
  | 'kpi_ticker_grid';

export type LayoutVariantId = 'center' | 'split_left' | 'split_right' | 'top_focus' | 'floating_duo';
export type AnimationPresetId = 'spring_pop' | 'slide_stagger' | 'card_fan_deal' | 'zoom_tunnel' | 'kinetic_snap' | 'levitate_float';

export interface EffectCatalogEntry {
  id: EffectId;
  number: string;
  label: string;
  micro: string;
  desc: string;
}

export interface StageCatalogEntry {
  id: StageStyleId;
  label: string;
  bg: string;
  cardBg: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  light: boolean;
}

export type CaptionStyleId =
  | 'word_pill'
  | 'bold_outline'
  | 'minimal_glow'
  | 'karaoke_box'
  | 'underline_sweep'
  | 'kinetic_bounce';

export type CaptionAnimationId =
  | 'word_pop'
  | 'word_reveal_pop'
  | 'word_type_snap'
  | 'active_slam'
  | 'glide_wipe'
  | 'elastic_bounce'
  | 'focus_blur_snap'
  | 'spring_pop'
  | 'slide_up'
  | 'scale_glow'
  | 'type_snap';

export const CAPTION_STYLE_OPTIONS: Array<{ id: CaptionStyleId; label: string }> = [
  { id: 'word_pill', label: 'Kinetic Word Highlight Pill (Reference)' },
  { id: 'kinetic_bounce', label: 'Kinetic Bounce Pop Word' },
  { id: 'karaoke_box', label: 'High-Contrast Karaoke Box' },
  { id: 'underline_sweep', label: 'Clean Underline Accent Sweep' },
  { id: 'bold_outline', label: 'Transparent Bold Outline' },
  { id: 'minimal_glow', label: 'Neon Accent Word Glow' },
];

export const CAPTION_ANIMATION_OPTIONS: Array<{ id: CaptionAnimationId; label: string }> = [
  { id: 'word_pop', label: 'Fast Word Pop (Modern Shorts)' },
  { id: 'word_reveal_pop', label: 'One-by-One Hormozi Word Reveal' },
  { id: 'word_type_snap', label: 'Live Word-by-Word Rapid Snap' },
  { id: 'active_slam', label: 'Impact Word Slam + Micro Tilt' },
  { id: 'glide_wipe', label: 'Crisp Linear Horizontal Wipe' },
  { id: 'elastic_bounce', label: 'Energetic Stagger Elastic Bounce' },
  { id: 'focus_blur_snap', label: 'Spotlight Active Word Dim-Focus' },
  { id: 'spring_pop', label: 'Snappy Card Spring Pop' },
  { id: 'slide_up', label: 'Fast Stagger Word Slide-Up' },
  { id: 'scale_glow', label: 'Quick Scale Luminance Pulse' },
];

export interface StylePreset {
  id: string;
  label: string;
  stage_id?: StageStyleId;
  bg_color: string;
  card_bg: string;
  card_border: string;
  accent_color: string;
  accent_secondary: string;
  text_color: string;
  muted_color: string;
  display_font: string;
  body_font: string;
  mono_font: string;
  bangla_font: string;
  caption_style: CaptionStyleId;
  caption_animation?: CaptionAnimationId;
  caption_size: number;
  caption_bottom_px: number;
  dot_grid_opacity: number;
  glow_intensity: number;
  show_dot_grid: boolean;
  corner_radius: number;
  world_chrome?: WorldChromeId;
}

export interface ScenePopup {
  id: string;
  text: string;
  subtext?: string;
  icon?: string;
  badge?: string;
  position?: 'upper-left' | 'upper-right' | 'lower-left' | 'lower-right';
  styleKind?: 'stat_chip' | 'proof_badge' | 'warning_tag' | 'source_pin' | 'cursor_hint' | 'insight_bubble';
  delaySec?: number;
  durationSec?: number;
  triggerWord?: string;
}

export interface SceneDataProps {
  title?: string;
  subtitle?: string;
  number?: string;
  unit?: string;
  textLines?: string[];
  items?: string[];
  chartData?: number[];
  chartLabels?: string[];
  sourceNote?: string;
  mediaSrc?: string;
  imageQuery?: string;
  icon?: string;
  mediaPopupMode?: 'auto' | 'pip' | 'banner' | 'none';
  badge?: string;
  memeEmoji?: string;
  reactionTag?: string;
  sfxCue?: string;
  scoreLabel?: string;
  hpPercent?: number;
  brandTag?: string;
  liveAsset?: {
    type: string;
    title?: string;
    subtitle?: string;
    icon?: string;
    accentColor?: string;
  };
}

export interface StudioScene {
  id: string;
  start: number;
  end: number;
  effect: EffectId;
  stageStyle?: StageStyleId | '';
  worldChrome?: WorldChromeId;
  layoutVariant?: LayoutVariantId;
  animationPreset?: AnimationPresetId;
  transition?: TransitionId;
  cameraRig?: CameraRigId;
  voiceEnergy?: VoiceEnergyId;
  microLabel: string;
  counterLabel?: string;
  text: string;
  sentences?: string[];
  data: SceneDataProps;
  popups?: ScenePopup[];
}

export interface TimedWord {
  start: number;
  end: number;
  text: string;
  isKeyword?: boolean;
}

export interface CaptionChunk {
  start: number;
  end: number;
  text: string;
  lines: TimedWord[][];
}

export interface OverlayBlock {
  id: string;
  origin: 'auto' | 'manual';
  locked: boolean;
  start: number;
  end: number;
  effect: EffectId;
  title: string;
  number?: string;
  textLines?: string[];
  items?: string[];
  mediaSrc?: string;
  imageQuery?: string;
  icon?: string;
  chartData?: number[];
  chartLabels?: string[];
  sourceNote?: string;
  position: 'top-card' | 'upper-right' | 'upper-left' | 'center' | 'lower-card';
  displayMode?: 'floating' | 'split' | 'cutaway';
  transition?: TransitionId;
  keyword?: string;
  showPresenterPip?: boolean;
  accentColor?: string;
  triggerWord?: string;
}

export interface CameraMove {
  id: string;
  start: number;
  end: number;
  kind: 'snap_zoom' | 'drift';
  scaleFrom: number;
  scaleTo: number;
}

export interface TrackedKeywordCue {
  word: string;
  start: number;
  end: number;
  category: string;
  effect: EffectId;
  displayMode: 'floating' | 'split' | 'cutaway';
  transition: TransitionId;
  overlayId?: string;
}

export interface PopUpTextCue {
  id: string;
  start: number;
  end: number;
  text: string;
  subtext?: string;
  icon?: string;
  badge?: string;
  position: 'upper-center' | 'upper-left' | 'upper-right' | 'mid-left' | 'mid-right';
  styleKind: 'kinetic_pill' | 'stat_sticker' | 'highlight_banner' | 'step_badge';
  accentColor?: string;
}

export interface TalkingHeadConfig {
  rawVideoPath: string;
  rawVideoUrl: string;
  processedVideoPath: string;
  processedVideoUrl: string;
  backgroundMode: 'keep' | 'blur' | 'cutout';
  trimSilence: boolean;
  cleanupAudio: boolean;
  languageHint: 'auto' | 'english' | 'bangla';
  format?: '9:16' | '16:9' | '4:5' | '1:1' | 'custom';
  customWidth?: number;
  customHeight?: number;
  animationStyle?: 'smart_mix' | 'popup_text_focus' | 'split_presenter' | 'floating_only' | '3d_floating_hud' | 'screen_zoom_focus';
  presenterPip?: boolean;
  autoPopText?: boolean;
  speakerTag?: string;
  focusKeywords?: string[];
  trackedKeywords?: TrackedKeywordCue[];
  popTexts?: PopUpTextCue[];
  transcriptText: string;
  words: TimedWord[];
  sentences: Array<{ start: number; end: number; text: string }>;
  cameraMoves: CameraMove[];
}

export interface AudioDataPayload {
  caption_chunks: CaptionChunk[];
  words: TimedWord[];
  envelope_60hz?: number[];
  waveform_peaks?: number[];
  sfx_events?: Array<{ time: number; kind: string; label: string }>;
}

export interface ThemeRef {
  theme_id: string;
  theme_name: string;
  theme_version: string;
  source_url: string;
  source_label: string;
  category?: string;
}

export interface ThemeStyleRules {
  colors: {
    mode: string;
    background: string;
    card: string;
    text: string;
    muted: string;
    accent: string;
    secondary: string;
  };
  typography: {
    display_font: string;
    body_font: string;
    mono_font: string;
    bangla_font: string;
    headline_style: string;
  };
  layout: {
    format: string;
    stage_id: string;
    stage_label: string;
    corner_radius: number;
    composition: string;
  };
  motion: {
    primary_effect: string;
    primary_effect_label: string;
    effects_used: string[];
    transition: string;
    camera_rig: string;
  };
  captions: {
    style: string;
    animation: string;
    size_px: number;
    bottom_px: number;
    rule: string;
  };
  pacing: {
    avg_beat_sec: number;
    scene_count: number;
    target_wpm: number;
    notes: string;
  };
  voice: {
    default_voice: string;
    language: string;
    speed: number;
    natural_flow: boolean;
    music_preset: string;
    sfx_enabled: boolean;
  };
}

export interface ThemeSlideDesignEntry {
  effect_id: EffectId | string;
  role: string;
  design_name: string;
  visual_description: string;
  when_to_use: string;
  required_data_fields: string[];
}

export interface ThemeWorldSpec {
  world_id: string;
  world_chrome: WorldChromeId;
  visual_identity: string;
  best_for_topics: string[];
  avoid_topics?: string[];
  popup_design_style: string;
  recommended_slide_count_1_2m: string;
  signature_slides_and_designs: ThemeSlideDesignEntry[];
}

export interface ThemeEntry {
  id: string;
  name: string;
  version: string;
  category: string;
  featured: boolean;
  source_url: string;
  source_channel: string;
  source_label: string;
  description: string;
  world_profile?: ThemeWorldSpec;
  extracted_rules: ThemeStyleRules;
  reusable_prompt?: string;
  blueprint_json: ProjectData;
  sample_ready: boolean;
  sample_video_url: string;
  sample_poster_url: string;
  sample_frames: string[];
  sample_duration_sec: number;
  is_favorite: boolean;
  last_used_at: string;
  is_custom: boolean;
}

export interface RecentRenderItem {
  filename: string;
  path: string;
  video_url: string;
  size_mb: number;
  mtime: number;
  frames: string[];
  theme_id?: string;
  theme_name?: string;
  theme_version?: string;
  source_url?: string;
  source_label?: string;
  rendered_at?: string;
  has_recorded_json?: boolean;
}

export interface LocalCloneVoiceSpec {
  provider: 'local_clone' | 'edge_tts';
  profile_id?: string;
  fallback_voice?: string;
}

export function resolveVoiceSelectValue(voice: ProjectData['voice'] | undefined): string {
  if (!voice) return 'en-US-AndrewMultilingualNeural';
  if (typeof voice === 'string') return voice;
  if (voice.provider === 'local_clone') {
    return voice.profile_id ? `local_clone:${voice.profile_id}` : 'local_clone';
  }
  return voice.fallback_voice || 'en-US-AndrewMultilingualNeural';
}

export interface VoiceQualityReport {
  usable: boolean;
  quality_tier: 'excellent' | 'good' | 'usable_with_warnings' | 'poor';
  duration_sec: number;
  sample_rate_hz: number;
  rms_db: number;
  noise_floor_db: number;
  snr_db: number;
  peak_amplitude: number;
  clipping_ratio: number;
  silence_ratio: number;
  warnings: string[];
  errors: string[];
}

export interface VoiceCloneProfile {
  profile_id: string;
  name: string;
  owner: string;
  is_test_sample?: boolean;
  is_default: boolean;
  consent_confirmed: boolean;
  consent_statement: string;
  attribution: string;
  sample_url: string;
  sample_ready: boolean;
  model_engine: string;
  created_at: string;
  quality: VoiceQualityReport;
}

export interface VoiceCloneStatus {
  local_model_available: boolean;
  detail: string;
  fallback_en: string;
  fallback_bn: string;
  attribution_label: string;
  consent_statement: string;
}

export interface ProjectData {
  id: string;
  mode: 'script' | 'talking_head';
  title: string;
  brandTag: string;
  language: 'english' | 'bangla';
  output_name: string;
  format: '9:16' | '16:9' | '4:5' | '1:1' | 'custom';
  customWidth?: number;
  customHeight?: number;
  fps: number;
  showTopInfoBar?: boolean;
  render_profile?: 'turbo_720p' | 'fast_30fps' | 'master_60fps';
  duration: number;
  voice: string | LocalCloneVoiceSpec;
  voice_profile_id?: string;
  voice_attribution?: string;
  voice_speed: number;
  consistent_voice?: boolean;
  natural_flow?: boolean;
  voice_mastering: boolean;
  custom_voice_path?: string;
  custom_voice_name?: string;
  music_enabled: boolean;
  music_preset?: string;
  sfx_enabled: boolean;
  auto_sync_scenes: boolean;
  stageStyle?: StageStyleId;
  worldChrome?: WorldChromeId;
  themeRef?: ThemeRef | null;
  blueprintMeta?: {
    blueprintId?: string;
    blueprintName?: string;
    targetMinutes?: number;
    llmTopic?: string;
  };
  style: StylePreset;
  script: string;
  scenes: StudioScene[];
  overlays: OverlayBlock[];
  talkingHead: TalkingHeadConfig | null;
  audio_data?: AudioDataPayload;
}

export interface PlatformPresetSpec {
  id: string;
  label: string;
  platform: 'YouTube' | 'Instagram' | 'Facebook';
  format: '9:16' | '16:9' | '4:5' | '1:1';
  suffix: string;
  caption_bottom_px: number;
}

export const SIZE_PRESETS: Array<{
  id: '9:16' | '16:9' | '4:5' | '1:1';
  shortLabel: string;
  label: string;
  platformHint: string;
  w: number;
  h: number;
  captionBottomPx: number;
}> = [
  { id: '9:16', shortLabel: 'Mobile 9:16', label: 'Mobile / Reels / Shorts (9:16)', platformHint: '1080×1920', w: 1080, h: 1920, captionBottomPx: 235 },
  { id: '16:9', shortLabel: 'YouTube 16:9', label: 'YouTube Widescreen (16:9)', platformHint: '1920×1080', w: 1920, h: 1080, captionBottomPx: 72 },
  { id: '4:5', shortLabel: 'Instagram 4:5', label: 'Instagram / FB Feed (4:5)', platformHint: '1080×1350', w: 1080, h: 1350, captionBottomPx: 140 },
  { id: '1:1', shortLabel: 'Square 1:1', label: 'Square Feed (1:1)', platformHint: '1080×1080', w: 1080, h: 1080, captionBottomPx: 120 },
];

export function resolveProjectDimensions(p?: {
  format?: string;
  customWidth?: number;
  customHeight?: number;
} | null): { w: number; h: number } {
  const fmt = p?.format || '9:16';
  const cw = Number(p?.customWidth || 0);
  const ch = Number(p?.customHeight || 0);
  if ((fmt === 'custom' || (cw > 0 && ch > 0)) && cw > 0 && ch > 0) {
    const clampEven = (n: number) => Math.max(320, Math.min(3840, Math.floor(Math.round(n) / 2) * 2));
    return { w: clampEven(cw), h: clampEven(ch) };
  }
  const found = SIZE_PRESETS.find((s) => s.id === fmt);
  return found ? { w: found.w, h: found.h } : { w: 1080, h: 1920 };
}

export function buildExternalAiPrompt(project: ProjectData): string {
  const dims = resolveProjectDimensions(project);
  const slimSkeleton = {
    schema: 'dokkholab_llm_v2',
    title: project.title || 'My Explanatory Video',
    brandTag: project.brandTag || 'DOKKHOLAB STUDIO',
    showTopInfoBar: project.showTopInfoBar ?? false,
    language: project.language || 'english',
    output_name: project.output_name || 'ai-generated-video.mp4',
    format: project.format || '16:9',
    ...(project.format === 'custom' && dims ? { customWidth: dims.w, customHeight: dims.h } : {}),
    voice: project.voice || (project.language === 'bangla' ? 'bn-BD-PradeepNeural' : 'en-US-AndrewMultilingualNeural'),
    music_preset: project.music_preset || 'saas_pop',
    stageStyle: project.stageStyle || project.style?.stage_id || 'dokkholab_grid',
    themeRef: project.themeRef || undefined,
    style: project.style,
    scenes: (project.scenes || []).slice(0, 3).map((s, idx) => ({
      id: `scene_${idx + 1}`,
      effect: s.effect,
      stageStyle: s.stageStyle || project.stageStyle || project.style?.stage_id,
      text: s.text,
      data: {
        ...(s.data || {}),
        liveAsset: s.data?.liveAsset || { type: 'metric_rocket', title: 'Key Growth Metric', subtitle: 'Live Analytics', accentColor: project.style?.accent_color || '#FF6B1A' },
      },
    })),
  };
  return [
    'You are generating a complete dokkholab_llm_v2 JSON video blueprint for DokkhoLab Studio.',
    `Target Format: ${project.format} (${dims.w}x${dims.h}). Language: ${project.language === 'bangla' ? 'Pure natural Bangladeshi Bangla (bn-BD, conversational আপনি/আপনার/আপনাদের)' : 'Crisp spoken English'}.`,
    'Available Animated Charts (`scene.effect`): bar_chart_animated, line_area_chart, donut_ring_chart, racing_bar_chart, comparison_versus, funnel_pyramid, scatter_bubble_plot, kpi_ticker_grid.',
    'Available Live Animated Assets (`scene.effect` or `data.liveAsset.type`): silicon_chip_zoom, server_rack_datacenter, network_pulse, terminal_live, metric_rocket, shield_vault, ai_core_wave, pipeline_flow, scanner_card, global_ping.',
    'Trigger Words (`triggerWord` on popups/overlays): match spoken words from audio_data.words for speech-synced reveals.',
    'Output ONLY valid JSON (matching the structure, style, colors, effects, and schema below).',
    '',
    JSON.stringify(slimSkeleton, null, 2),
  ].join('\n');
}

export interface AllStylesMatcherOptions {
  themes: ThemeEntry[];
  effects?: EffectCatalogEntry[];
  stages?: StageCatalogEntry[];
  icons?: string[];
  musicPresets?: Array<{ id: string; label: string; mood: string }>;
  voices?: Array<{ id: string; label: string; lang: string }>;
  topic?: string;
  format?: ProjectData['format'];
  language?: 'english' | 'bangla' | 'auto';
}

function buildWorldsCatalogObject(opts: AllStylesMatcherOptions) {
  return {
    schema: 'dokkholab_worlds_directory_v2',
    topic_or_script: opts.topic?.trim() || '[ENTER YOUR VIDEO TOPIC OR SCRIPT HERE]',
    requested_format: opts.format || 'auto (pick best 16:9 / 9:16 / 4:5 / 1:1 for the topic)',
    requested_language: opts.language || 'auto',
    instructions_for_ai: [
      'Compare all worlds in `video_worlds[]` using `best_for_topics`, `avoid_topics`, `visual_identity`, `world_chrome`, `popup_design_style`, and `signature_slides_and_designs`.',
      'Pick the SINGLE best-matching world for `topic_or_script`, set `"target_theme_id"`, explain why in `"match_reason"`, and list 2 backups in `"runner_up_themes"`.',
      'CRITICAL CREATIVITY RULE: Never repeat the same slide design anywhere in a 1 to 5 minute video (16 to 55 scenes). Rotate across all 85+ `effect` components PLUS vary `layoutVariant` (`center` | `split_left` | `split_right` | `top_focus` | `floating_duo`) and `animationPreset` (`spring_pop` | `slide_stagger` | `card_fan_deal` | `zoom_tunnel` | `kinetic_snap` | `levitate_float`).',
      'Include structured `data` (`title`, `number`, `unit`, `items[]`, `chartData[]`, `chartLabels[]`, `sourceNote`, `icon`, `imageQuery`) AND world-styled timed `popups[]` (with `text`, `subtext`, `badge`, `icon`, `position`, `styleKind`, `delaySec`, `durationSec`) tailored to the chosen world chrome.',
      'For Bangla videos, use pure natural Bangladeshi Bangla (bn-BD, conversational আপনি/আপনার/আপনাদের, say পার্সেন্ট not শতাংশ) with voice `bn-BD-PradeepNeural` or `bn-BD-NabanitaNeural`.',
      'Output ONLY valid JSON matching `output_json_template` so it can be pasted straight into DokkhoLab Studio ("Paste AI JSON").',
    ],
    video_worlds: (opts.themes || []).map((t) => ({
      theme_id: t.id,
      name: t.name,
      category: t.category,
      source_channel: t.source_channel,
      source_label: t.source_label,
      stage_style: t.blueprint_json?.stageStyle || t.blueprint_json?.style?.stage_id,
      world_chrome: t.world_profile?.world_chrome || t.blueprint_json?.worldChrome || t.blueprint_json?.style?.world_chrome || 'auto',
      visual_identity: t.world_profile?.visual_identity || t.description,
      best_for_topics: t.world_profile?.best_for_topics || [t.category],
      avoid_topics: t.world_profile?.avoid_topics || [],
      popup_design_style: t.world_profile?.popup_design_style || 'World-matched kinetic badges and proof pins',
      recommended_slide_count_1_2m: t.world_profile?.recommended_slide_count_1_2m || '15-24 unique slides (0 consecutive repeats)',
      default_format: t.blueprint_json?.format || '16:9',
      default_language: t.blueprint_json?.language || 'english',
      music_preset: t.blueprint_json?.music_preset || 'orbital_hans',
      signature_slides_and_designs:
        t.world_profile?.signature_slides_and_designs?.length
          ? t.world_profile.signature_slides_and_designs
          : (t.extracted_rules?.motion?.effects_used || []).map((effId, idx) => ({
              effect_id: effId,
              role: `beat_${idx + 1}`,
              design_name: effId,
            })),
      colors: t.extracted_rules?.colors,
      typography: t.extracted_rules?.typography,
      layout: t.extracted_rules?.layout,
      captions: t.extracted_rules?.captions,
      pacing: t.extracted_rules?.pacing,
      voice: t.extracted_rules?.voice,
    })),
    all_61_slide_designs: (opts.effects || []).map((e) => ({
      id: e.id,
      label: e.label,
      micro: e.micro,
      desc: e.desc,
    })),
    available_stages: (opts.stages || []).map((s) => s.id),
    available_icons: opts.icons || [],
    available_music_presets: (opts.musicPresets || []).map((m) => ({ id: m.id, label: m.label })),
    available_voices: (opts.voices || []).map((v) => ({ id: v.id, label: v.label })),
    output_json_template: {
      schema: 'dokkholab_llm_v2',
      target_theme_id: 'PICK_BEST_theme_id_FROM_video_worlds',
      runner_up_themes: ['OPTIONAL_SECOND_BEST_theme_id', 'OPTIONAL_THIRD_BEST_theme_id'],
      match_reason: 'Explain clearly why this world chrome, visual identity, and slide suite fit the topic.',
      worldChrome: 'auto (or world_chrome of target theme)',
      title: 'Punchy Video Title',
      brandTag: 'DOKKHOLAB STUDIO',
      language: 'english or bangla',
      format: '16:9 | 9:16 | 4:5 | 1:1',
      voice: 'Pick 1 voice id from available_voices (Bangla: bn-BD-PradeepNeural / bn-BD-NabanitaNeural)',
      music_preset: 'Pick 1 id from available_music_presets',
      scenes: [
        {
          id: 'scene_1',
          effect: 'Pick distinct effect from signature_slides_and_designs or all_61_slide_designs (never repeat in 1-5m video)',
          layoutVariant: 'center | split_left | split_right | top_focus | floating_duo',
          animationPreset: 'spring_pop | slide_stagger | card_fan_deal | zoom_tunnel | kinetic_snap | levitate_float',
          microLabel: 'HOOK',
          voiceEnergy: 'hook',
          text: 'Spoken narration sentence for this beat (2.5-4.5s natural speech).',
          data: {
            title: 'Short Visual Headline',
            number: '3.2x',
            unit: '% / ms / x',
            items: ['Concise visual line 1', 'Concise visual line 2', 'Concise visual line 3'],
            chartData: [28, 64, 92],
            chartLabels: ['Before', 'Phase 2', 'After'],
            sourceNote: 'Optional citation or benchmark source',
            icon: 'pick from available_icons',
            imageQuery: 'concrete English visual/photo keywords for automatic media fetch',
          },
          popups: [
            {
              id: 'pop_1',
              badge: 'VERIFIED',
              text: 'Key Pop-Up Callout',
              subtext: 'Short supporting proof',
              icon: 'Sparkles',
              position: 'upper-right',
              styleKind: 'proof_badge',
              delaySec: 0.45,
              durationSec: 2.2,
            },
          ],
        },
      ],
    },
  };
}

export function buildPureWorldsCatalogJson(opts: AllStylesMatcherOptions): string {
  return JSON.stringify(buildWorldsCatalogObject(opts), null, 2);
}

export function buildAllStylesMatcherPrompt(opts: AllStylesMatcherOptions): string {
  const catalogPayload = buildWorldsCatalogObject(opts);

  return [
    'You are the DokkhoLab Studio Creative Director & Motion Blueprint Architect.',
    'TASK:',
    '1. Read `topic_or_script` (or my topic below) and carefully compare EVERY world in `video_worlds[]` (`best_for_topics`, `avoid_topics`, `visual_identity`, `world_chrome`, `popup_design_style`, and its `signature_slides_and_designs`).',
    '2. Choose the SINGLE best-matching world and set `"target_theme_id"` to its exact `theme_id`, explain why in `"match_reason"`, and list 2 backups in `"runner_up_themes"`.',
    '3. Build the full `scenes[]` array (15 to 30 unique slides for a 1–2+ minute explainer!). Rotate diverse slide types (`anatomy_diagram`, `myth_vs_fact`, `benchmark_bars`, `pros_cons_scale`, `concept_equation`, `news_clipping`, `map_global_network`, `document_contract`, `dialogue_debate`, `step_carousel_3d`, `before_after_slider`, `rank_ladder`, `kpi_trio`, `timeline_spine`, `code_terminal`, etc.) — NEVER repeat the same slide back-to-back.',
    '4. Give each scene crisp visual data (`title`, `number`, `items`, `chartData`, `chartLabels`, `icon`, `imageQuery`) PLUS timed world-matched `popups[]`.',
    '5. For Bangla videos, use pure natural Bangladeshi Bangla (bn-BD, conversational আপনি/আপনার/আপনাদের, say পার্সেন্ট not শতাংশ, and pair with `bn-BD-PradeepNeural` or `bn-BD-NabanitaNeural`).',
    '6. Output ONLY valid JSON matching `output_json_template` — ready to paste directly into DokkhoLab Studio ("Paste AI JSON"). Do NOT wrap in extra prose outside the JSON.',
    '',
    JSON.stringify(catalogPayload, null, 2),
  ].join('\n');
}

export const PLATFORM_EXPORT_OPTIONS: PlatformPresetSpec[] = [
  { id: 'youtube_landscape', label: 'YouTube 16:9', platform: 'YouTube', format: '16:9', suffix: 'youtube-16x9', caption_bottom_px: 72 },
  { id: 'youtube_shorts', label: 'YT Shorts 9:16', platform: 'YouTube', format: '9:16', suffix: 'youtube-shorts-9x16', caption_bottom_px: 235 },
  { id: 'instagram_reels', label: 'IG Reels 9:16', platform: 'Instagram', format: '9:16', suffix: 'instagram-reels-9x16', caption_bottom_px: 265 },
  { id: 'facebook_feed', label: 'FB & IG 4:5', platform: 'Facebook', format: '4:5', suffix: 'facebook-feed-4x5', caption_bottom_px: 140 },
  { id: 'facebook_reels', label: 'FB Reels 9:16', platform: 'Facebook', format: '9:16', suffix: 'facebook-reels-9x16', caption_bottom_px: 250 },
  { id: 'square_1x1', label: 'Square 1:1', platform: 'Facebook', format: '1:1', suffix: 'square-1x1', caption_bottom_px: 120 },
];

export const DEFAULT_PLATFORM_PACK = ['youtube_landscape', 'instagram_reels', 'facebook_feed'];

export interface VerificationResult {
  verified: boolean;
  file: string;
  filename?: string;
  size_bytes: number;
  size_mb: number;
  duration: number;
  width: number;
  height: number;
  fps: string | null;
  video_codec: string | null;
  audio_codec: string | null;
  audio_present: boolean;
  tts_used?: boolean;
  tts_error?: string | null;
  fallback_used?: boolean;
  fallback_reason?: string | null;
  voice_provider?: string;
  voice_attribution?: string;
  captions_count?: number;
  words_count?: number;
  sync_max_drift_s?: number;
  frames?: string[];
  video_url?: string;
  platform?: string;
  platform_label?: string;
  format?: string;
  platforms?: VerificationResult[];
  theme_ref?: ThemeRef;
  rendered_at?: string;
  has_recorded_json?: boolean;
  project_json?: ProjectData;
}

export interface BilingualBeatRow {
  id: string;
  index: number;
  start: number;
  end: number;
  duration: number;
  microLabel: string;
  effect: string;
  stageStyle: string;
  voiceEnergy: string;
  cue: string;
  en: { text: string; words: number; targetWords: number; fit: string };
  bn: { text: string; words: number; targetWords: number; fit: string };
}

export interface BilingualScriptResponse {
  summary: {
    scene_count: number;
    total_duration: number;
    speed: number;
    en_total_words: number;
    bn_total_words: number;
    recommended_en_wpm: number;
    recommended_bn_wpm: number;
  };
  full_script_en: string;
  full_script_bn: string;
  scenes: BilingualBeatRow[];
}

export interface BlueprintCatalogItem {
  id: string;
  index: number;
  name: string;
  stageStyle: StageStyleId;
  stageLabel: string;
  archetype: string;
  archetypeLabel: string;
  paletteLabel: string;
  light: boolean;
  avgBeatSec: number;
  effects: EffectId[];
  transitions: TransitionId[];
  rigs: CameraRigId[];
  desc: string;
  style: StylePreset;
}

export interface BlueprintExportBundle {
  blueprint: BlueprintCatalogItem;
  skeleton_json: ProjectData;
  llm_prompt: string;
  stats: {
    scene_count: number;
    duration_sec: number;
    estimated_words: number;
    icon_choices: number;
    effect_choices: number;
  };
}

export interface BlueprintImportReport {
  scene_count: number;
  unique_effects?: number;
  popups_count?: number;
  duration_sec: number;
  language: string;
  format: string;
  media_resolved: number;
  icons_attached: number;
  matched_theme_id?: string;
  matched_theme_name?: string;
  match_reason?: string;
  runner_up_themes?: string[];
  repairs: string[];
}

export interface InstantLinkAnalyzeResult {
  analysis: {
    source_url: string;
    video_id: string;
    title: string;
    channel: string;
    thumbnail_url?: string;
    detected_format: string;
    detected_language: string;
    matched_world_id: string;
    matched_world_name: string;
    world_chrome: WorldChromeId | string;
    match_reason: string;
    colors_source: string;
    signals: string[];
    scene_count: number;
    unique_slides: number;
    popup_design_style: string;
    signature_slides: string[];
  };
  blueprint_json: ProjectData;
  ai_modify_prompt: string;
  suggested_theme: {
    name: string;
    version: string;
    category: string;
    base_theme_id: string;
    format: string;
    description: string;
  };
}
