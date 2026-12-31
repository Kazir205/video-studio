import React from 'react';
import { AssetErrorBoundary } from '../../components/AssetErrorBoundary';
import { ChartRenderer } from '../../components/Charts/catalog';
import { Img, interpolate } from 'remotion';
import type { EffectId } from '../../types/studio';
import { ChatTakeoverEffect, ChecklistPopEffect, FrameEscapeEffect, OrbitEffect, SnapZoomEffect } from './effectsGroupA';
import { BRollOverlayEffect, GrowthCurveEffect, HeadlineStackEffect, StudioRevealEffect, ZoomTransitionEffect } from './effectsGroupB';
import { DollyZoomEffect, LiquidGlassEffect, MagazineCoverEffect, PaperCutoutEffect, ZoomThroughEffect } from './effectsGroupC';
import {
  KineticTypographyEffect,
  SplitVersusEffect,
  CodeTerminalEffect,
  KpiTrioEffect,
  RadialGaugeEffect,
} from './effectsGroupE';
import {
  TimelineSpineEffect,
  NotificationWaterfallEffect,
  BrowserWindowEffect,
  GlitchRevealEffect,
  CardFanEffect,
} from './effectsGroupF';
import {
  AudioSpectrumEffect,
  PyramidFunnelEffect,
  QuoteSpotlightEffect,
  MatrixGridEffect,
  CountdownBurstEffect,
} from './effectsGroupG';
import {
  WasSaasSwitcherEffect,
  WasBezierFlowEffect,
  WasLiquidAiCoreEffect,
  WasKineticSplineEffect,
  WasOrbitalRibbonsEffect,
  WasRadarCrmEffect,
  WasPastelOrbitEffect,
  WasFintechOrbitEffect,
  WasBentoAnalyticsEffect,
  WasGlassReceiptEffect,
  RefCodeBenchmarkEffect,
  RefCountdownConstellationEffect,
} from './effectsGroupWAS';
import {
  FbCartoonExplainerEffect,
  FbBeforeAfterGradeEffect,
  FbWaveformPromoEffect,
} from './effectsGroupFB';
import {
  AnatomyDiagramEffect,
  MythVsFactEffect,
  NewsClippingEffect,
  BenchmarkBarsEffect,
  ProsConsScaleEffect,
  ConceptEquationEffect,
} from './effectsGroupH';
import {
  MapGlobalNetworkEffect,
  DocumentContractEffect,
  DialogueDebateEffect,
  StepCarousel3DEffect,
  BeforeAfterSliderEffect,
  RankLadderEffect,
} from './effectsGroupI';
import {
  QuadrantMatrixEffect,
  LayerStackEffect,
  CodeDiffEffect,
  FeatureScorecardEffect,
  FlowDecisionTreeEffect,
  MetricSparklineEffect,
  PollBarsEffect,
  ReceiptItemizerEffect,
} from './effectsGroupJ';
import {
  ChapterBannerEffect,
  StickyNoteWallEffect,
  AccordionStepsEffect,
  WhiteboardSketchEffect,
  PodcastEpisodeCardEffect,
  TickerTapeEffect,
  MagnifyingLensEffect,
  DualPhoneChatEffect,
} from './effectsGroupK';
import {
  BigStatTrendEffect,
  HeatmapCalendarEffect,
  DonutBreakdownEffect,
  NewspaperColumnEffect,
  OrbitalSolarSystemEffect,
  SocialPostCardEffect,
  BrowserSplitCompareEffect,
  CountdownFlipClockEffect,
} from './effectsGroupL';
import {
  Ai3DNeuralBrainEffect,
  AiArchitectureFlowEffect,
  AiScreenZoomSpotEffect,
  AiGpuStack3DEffect,
  AiTerminalTraceEffect,
} from './effectsGroupAI3D';
import {
  GameClipReactionEffect,
  GameClipBreakdownEffect,
} from './effectsGroupGaming';
import {
  SysCdnTopologyEffect,
  SysCacheFlowEffect,
} from './effectsGroupSysDesign';
import {
  type EffectComponentProps,
  SceneIcon,
  accentGradient,
  cardSurface,
  getBodyFont,
  getDisplayFont,
  getMonoFont,
  glowShadow,
  popSpring,
  resolveHeading,
  smoothStep,
  toList,
} from './shared';

/** 16. BACKGROUND SWAP — Subject UI stays locked center while stage backdrop morphs cleanly behind it */
export const BackgroundSwapEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const tLines = toList(textLines);
  const enter = popSpring(localFrame, fps, 0, 14, 160);
  const wipePct = smoothStep(localFrame, 18, 48, 0, 100);

  return (
    <div style={{ position: 'relative', width: compact ? 390 : 880, height: compact ? 230 : 520, borderRadius: style.corner_radius, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Backdrop A: Blueprint Code Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#0F151D',
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '34px 34px',
        }}
      />

      {/* Backdrop B: Warm Radial Studio Field Wiping Across */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: `inset(0 ${100 - wipePct}% 0 0)`,
          background: `radial-gradient(circle at 50% 45%, ${style.accent_color}38 0%, #0B0F14 72%)`,
        }}
      />

      {/* Anchored Foreground Subject Card */}
      <div
        style={{
          ...cardSurface(style),
          position: 'relative',
          zIndex: 5,
          width: compact ? 300 : 660,
          padding: compact ? '18px 22px' : '42px 44px',
          textAlign: 'center',
          transform: `scale(${0.92 + 0.08 * enter})`,
          border: `1.5px solid ${wipePct > 50 ? style.accent_color : 'rgba(255,255,255,0.16)'}`,
          boxShadow: glowShadow(style, wipePct > 50 ? 0.8 : 0.35),
        }}
      >
        {heading ? (
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 22 : 52, fontWeight: 800, color: style.text_color, marginTop: 8 }}>
            {heading}
          </div>
        ) : null}
        {tLines[0] ? (
          <div style={{ fontFamily: getBodyFont(style, tLines[0]), fontSize: compact ? 12 : 24, color: style.muted_color, marginTop: 8 }}>
            {number ? `${number} · ${tLines[0]}` : tLines[0]}
          </div>
        ) : number ? (
          <div style={{ fontFamily: getBodyFont(style, number), fontSize: compact ? 12 : 24, color: style.muted_color, marginTop: 8 }}>
            {number}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** 17. FRAME BREAK — Metric card ruptures past outer frame boundary with diagonal kinetic energy bar */
export const FrameBreakEffect: React.FC<EffectComponentProps> = ({
  title = '',
  number = '',
  unit = '',
  textLines = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, undefined, textLines);
  const tLines = toList(textLines);
  const breakSpring = popSpring(localFrame, fps, 12, 10, 210);
  const scale = interpolate(breakSpring, [0, 1], [0.85, 1.15]);
  const shiftY = interpolate(breakSpring, [0, 1], [0, compact ? -14 : -32]);

  return (
    <div style={{ position: 'relative', width: compact ? 380 : 840, height: compact ? 225 : 490, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Constrained Outer Bezel */}
      <div
        style={{
          position: 'absolute',
          inset: compact ? '22px 26px' : '46px 56px',
          borderRadius: 24,
          border: '2px solid rgba(255,255,255,0.16)',
          background: '#11161D',
        }}
      />
      {/* Diagonal Accent Kinetic Strip */}
      <div
        style={{
          position: 'absolute',
          width: compact ? 360 : 820,
          height: compact ? 24 : 52,
          background: accentGradient(style),
          transform: `rotate(-5deg) scaleX(${breakSpring})`,
          opacity: 0.9,
          borderRadius: 12,
          boxShadow: glowShadow(style, 0.95),
        }}
      />
      {/* Foreground Shattering Metric Card */}
      <div
        style={{
          ...cardSurface(style),
          position: 'relative',
          zIndex: 8,
          width: compact ? 310 : 690,
          padding: compact ? '18px 22px' : '44px 48px',
          border: `2px solid ${style.accent_color}`,
          transform: `translateY(${shiftY}px) scale(${scale}) rotate(-1deg)`,
          boxShadow: '0 36px 90px rgba(0,0,0,0.85)',
        }}
      >
        {unit ? (
          <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, color: style.accent_secondary, letterSpacing: '0.18em' }}>
            {unit}
          </div>
        ) : null}
        {number ? (
          <div style={{ fontFamily: getDisplayFont(style, number), fontSize: compact ? 44 : 118, fontWeight: 800, color: style.text_color, lineHeight: 0.96, margin: '8px 0' }}>
            {number}
          </div>
        ) : null}
        {heading ? (
          <div style={{ fontFamily: getDisplayFont(style, heading), fontSize: compact ? 18 : 38, fontWeight: 700, color: style.accent_secondary }}>
            {heading}
          </div>
        ) : null}
        {tLines[0] ? (
          <div style={{ fontFamily: getBodyFont(style, tLines[0]), fontSize: compact ? 12 : 22, color: style.muted_color, marginTop: 6 }}>
            {tLines[0]}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** 18. HIGHLIGHT ZOOM — Spotlight focuses & enlarges critical line while dimming surroundings */
export const HighlightZoomEffect: React.FC<EffectComponentProps> = ({
  title = '',
  textLines = [],
  items = [],
  microLabel,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items, textLines);
  const tArr = toList(textLines);
  const iArr = toList(items);
  const lines = (tArr.length ? tArr : iArr).slice(0, 4);
  const focusIdx = lines.length >= 2 ? 1 : 0;
  const zoomP = popSpring(localFrame, fps, 14, 13, 155);

  return (
    <div style={{ ...cardSurface(style), width: compact ? 390 : 880, padding: compact ? 18 : 44, boxShadow: glowShadow(style, 0.45) }}>
      {heading ? (
        <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 10 : 18, letterSpacing: '0.18em', color: style.accent_secondary, marginBottom: compact ? 10 : 24 }}>
          {heading}
        </div>
      ) : null}
      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 8 : 18 }}>
        {lines.map((ln, idx) => {
          const isFocus = idx === focusIdx;
          const dimOpacity = isFocus ? 1.0 : interpolate(zoomP, [0, 1], [0.85, 0.25]);
          const scale = isFocus ? interpolate(zoomP, [0, 1], [1.0, 1.05]) : 1.0;

          return (
            <div
              key={`${ln}-${idx}`}
              style={{
                padding: compact ? '10px 14px' : '22px 28px',
                borderRadius: compact ? 12 : 20,
                background: isFocus ? `rgba(255, 107, 26, ${0.14 * zoomP})` : 'rgba(255,255,255,0.03)',
                border: `1.5px solid ${isFocus ? style.accent_color : 'rgba(255,255,255,0.06)'}`,
                boxShadow: isFocus ? glowShadow(style, 0.65 * zoomP) : 'none',
                transform: `scale(${scale})`,
                opacity: dimOpacity,
                fontFamily: getBodyFont(style, ln),
                fontSize: compact ? (isFocus ? 14 : 12.5) : (isFocus ? 32 : 26),
                fontWeight: isFocus ? 700 : 500,
                color: style.text_color,
                lineHeight: 1.32,
              }}
            >
              {ln}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 19. PHONE MOCKUP — Tilted floating smartphone screen showcasing app/website CTA + orange aura */
export const PhoneMockupEffect: React.FC<EffectComponentProps> = ({
  title = '',
  subtitle = '',
  number = '',
  items = [],
  microLabel,
  brandTag,
  icon,
  mediaSrc,
  style,
  localFrame,
  fps,
  compact,
}) => {
  const heading = resolveHeading(title, microLabel, items);
  const iArr = toList(items);
  const displayBrand = brandTag || microLabel || subtitle || '';
  const displayTitle = title || heading || '';
  const displayIcon = icon || 'smartphone';

  const enter = popSpring(localFrame, fps, 0, 13, 155);
  const floatY = Math.sin(localFrame * 0.08) * (compact ? 6 : 14);
  const tiltY = Math.sin(localFrame * 0.05) * 6;
  const tapBounce = localFrame > 26 ? Math.sin(Math.min(Math.PI, (localFrame - 26) * 0.25)) * -0.06 : 0;

  const phoneW = compact ? 210 : 520;
  const phoneH = compact ? 375 : 980;

  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', perspective: 1200 }}>
      {/* Ambient Phone Aura (GPU-instant gradient, zero CPU blur) */}
      <div
        style={{
          position: 'absolute',
          width: phoneW * 1.45,
          height: phoneH * 1.1,
          borderRadius: 999,
          background: `radial-gradient(circle, ${style.accent_color}55 0%, transparent 66%)`,
          opacity: 0.85 * enter,
        }}
      />

      {/* Smartphone Chassis */}
      <div
        style={{
          width: phoneW,
          height: phoneH,
          borderRadius: compact ? 34 : 62,
          padding: compact ? 8 : 16,
          background: 'linear-gradient(145deg, #2A3441 0%, #10151C 100%)',
          border: `2px solid rgba(255,255,255,0.22)`,
          boxShadow: `0 40px 100px rgba(0,0,0,0.85), ${glowShadow(style, 0.55)}`,
          transform: `translateY(${floatY}px) scale(${enter * (1 + tapBounce)}) rotateY(${tiltY}deg) rotateX(4deg)`,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Inner OLED Screen */}
        <div
          style={{
            flex: 1,
            borderRadius: compact ? 26 : 48,
            background: '#0B0F14',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: compact ? 14 : 34,
            position: 'relative',
          }}
        >
          {/* Dynamic Island Pill */}
          <div style={{ width: compact ? 58 : 140, height: compact ? 14 : 30, borderRadius: 99, background: '#040608', margin: '0 auto', border: '1px solid rgba(255,255,255,0.08)' }} />

          {mediaSrc ? (
            <Img
              src={mediaSrc}
              style={{ width: '100%', flex: 1, objectFit: 'cover', borderRadius: compact ? 14 : 26, margin: compact ? '10px 0' : '22px 0' }}
            />
          ) : (
            <div style={{ textAlign: 'center', margin: 'auto 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: compact ? 8 : 20 }}>
              <div
                style={{
                  width: compact ? 42 : 96,
                  height: compact ? 42 : 96,
                  borderRadius: compact ? 14 : 26,
                  background: accentGradient(style),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: getMonoFont(style),
                  fontWeight: 800,
                  fontSize: compact ? 16 : 38,
                  color: '#0B0F14',
                  boxShadow: glowShadow(style, 0.8),
                }}
              >
                <SceneIcon name={displayIcon} size={compact ? 22 : 44} color="#0B0F14" />
              </div>
              {displayBrand ? (
                <div style={{ fontFamily: getMonoFont(style), fontSize: compact ? 9 : 16, letterSpacing: '0.18em', color: style.accent_secondary, textTransform: 'uppercase' }}>
                  {displayBrand}
                </div>
              ) : null}
              {displayTitle ? (
                <div style={{ fontFamily: getDisplayFont(style, displayTitle), fontSize: compact ? 18 : 42, fontWeight: 800, color: '#F7F5F0', lineHeight: 1.08 }}>
                  {displayTitle}
                </div>
              ) : null}
              {iArr[0] && (
                <div style={{ fontFamily: getBodyFont(style, iArr[0]), fontSize: compact ? 10 : 21, color: '#94A3B8' }}>
                  {iArr[0]}
                </div>
              )}
            </div>
          )}

          {/* Action / Follow CTA Pill */}
          {number ? (
            <div
              style={{
                background: accentGradient(style),
                color: '#0B0F14',
                borderRadius: 999,
                padding: compact ? '8px 14px' : '18px 28px',
                textAlign: 'center',
                fontFamily: getDisplayFont(style, number),
                fontSize: compact ? 12 : 26,
                fontWeight: 800,
                letterSpacing: '0.06em',
                boxShadow: glowShadow(style, 0.85),
              }}
            >
              {number}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const normalizeChartSeries = (rawProps: Record<string, unknown>) => {
const rawData = rawProps.data;
if (Array.isArray(rawData) && rawData.length > 0) {
return rawData.map((pt, idx) => {
  const item = (pt && typeof pt === 'object' ? pt : {}) as Record<string, unknown>;
  const val = Number(item.value);
  return {
    label: String(item.label ?? `P`),
    value: Number.isFinite(val) ? val : 0,
    color: typeof item.color === 'string' ? item.color : undefined,
  };
});
}
const seriesArr = Array.isArray(rawProps.series) ? rawProps.series : [];
const labelsArr = Array.isArray(rawProps.labels) ? rawProps.labels : [];
const firstSeries = (seriesArr[0] && typeof seriesArr[0] === 'object' ? seriesArr[0] : {}) as Record<string, unknown>;
const valuesArr = Array.isArray(firstSeries.values) ? firstSeries.values : [];
if (valuesArr.length > 0) {
return valuesArr.map((v, idx) => {
  const num = Number(v);
  return { label: String(labelsArr[idx] ?? `M`), value: Number.isFinite(num) ? num : 0 };
});
}
return [
{ label: 'Jan', value: 12 }, { label: 'Mar', value: 19 }, { label: 'May', value: 27 },
{ label: 'Jul', value: 34 }, { label: 'Sep', value: 48 }, { label: 'Nov', value: 62 },
];
};

export const EffectRenderer: React.FC<EffectComponentProps & { effect: EffectId }> = ({ effect, ...props }) => {
  switch (effect) {
    case 'orbit':
      return <OrbitEffect {...props} />;
    case 'chat_takeover':
      return <ChatTakeoverEffect {...props} />;
    case 'frame_escape':
      return <FrameEscapeEffect {...props} />;
    case 'snap_zoom':
      return <SnapZoomEffect {...props} />;
    case 'checklist_pop':
      return <ChecklistPopEffect {...props} />;
    case 'headline_stack':
      return <HeadlineStackEffect {...props} />;
    case 'zoom_transition':
      return <ZoomTransitionEffect {...props} />;
    case 'growth_curve':
      return <GrowthCurveEffect {...props} />;
    case 'studio_reveal':
      return <StudioRevealEffect {...props} />;
    case 'broll_overlay':
      return <BRollOverlayEffect {...props} />;
    case 'paper_cutout':
      return <PaperCutoutEffect {...props} />;
    case 'dolly_zoom':
      return <DollyZoomEffect {...props} />;
    case 'magazine_cover':
      return <MagazineCoverEffect {...props} />;
    case 'liquid_glass':
      return <LiquidGlassEffect {...props} />;
    case 'zoom_through':
      return <ZoomThroughEffect {...props} />;
    case 'background_swap':
      return <BackgroundSwapEffect {...props} />;
    case 'frame_break':
      return <FrameBreakEffect {...props} />;
    case 'highlight_zoom':
      return <HighlightZoomEffect {...props} />;
    case 'kinetic_typography':
      return <KineticTypographyEffect {...props} />;
    case 'split_versus':
      return <SplitVersusEffect {...props} />;
    case 'code_terminal':
      return <CodeTerminalEffect {...props} />;
    case 'kpi_trio':
      return <KpiTrioEffect {...props} />;
    case 'radial_gauge':
      return <RadialGaugeEffect {...props} />;
    case 'timeline_spine':
      return <TimelineSpineEffect {...props} />;
    case 'notification_waterfall':
      return <NotificationWaterfallEffect {...props} />;
    case 'browser_window':
      return <BrowserWindowEffect {...props} />;
    case 'glitch_reveal':
      return <GlitchRevealEffect {...props} />;
    case 'card_fan':
      return <CardFanEffect {...props} />;
    case 'audio_spectrum':
      return <AudioSpectrumEffect {...props} />;
    case 'pyramid_funnel':
      return <PyramidFunnelEffect {...props} />;
    case 'quote_spotlight':
      return <QuoteSpotlightEffect {...props} />;
    case 'matrix_grid':
      return <MatrixGridEffect {...props} />;
    case 'countdown_burst':
      return <CountdownBurstEffect {...props} />;
    case 'was_saas_switcher':
      return <WasSaasSwitcherEffect {...props} />;
    case 'was_bezier_flow':
      return <WasBezierFlowEffect {...props} />;
    case 'was_liquid_ai_core':
      return <WasLiquidAiCoreEffect {...props} />;
    case 'was_kinetic_spline':
      return <WasKineticSplineEffect {...props} />;
    case 'was_orbital_ribbons':
      return <WasOrbitalRibbonsEffect {...props} />;
    case 'was_radar_crm':
      return <WasRadarCrmEffect {...props} />;
    case 'was_pastel_orbit':
      return <WasPastelOrbitEffect {...props} />;
    case 'was_fintech_orbit':
      return <WasFintechOrbitEffect {...props} />;
    case 'was_bento_analytics':
      return <WasBentoAnalyticsEffect {...props} />;
    case 'was_glass_receipt':
      return <WasGlassReceiptEffect {...props} />;
case 'line_area_chart' as EffectId: {
  const p = props as Record<string, unknown>;
  const styleObj = (p.style && typeof p.style === 'object' ? p.style : {}) as Record<string, unknown>;
  const accent = typeof p.accentColor === 'string' ? p.accentColor : typeof styleObj.accent_color === 'string' ? styleObj.accent_color : '#FF6B2B';
  return (
    <AssetErrorBoundary label="line_area_chart">
      <div style={{ width: '100%', maxWidth: 920, margin: '0 auto' }}>
        <ChartRenderer
          type="line_area_chart"
          title={typeof p.title === 'string' ? p.title : 'Trend'}
          subtitle={typeof p.subtitle === 'string' ? p.subtitle : undefined}
          unit={typeof p.unit === 'string' ? p.unit : undefined}
          accentColor={accent}
          data={normalizeChartSeries(p)}
          localFrame={typeof p.localFrame === 'number' ? p.localFrame : 0}
          fps={typeof p.fps === 'number' ? p.fps : 30}
        />
      </div>
    </AssetErrorBoundary>
  );
}
case 'ref_code_benchmark':
      return <RefCodeBenchmarkEffect {...props} />;
    case 'ref_countdown_constellation':
      return <RefCountdownConstellationEffect {...props} />;
    case 'fb_cartoon_explainer':
      return <FbCartoonExplainerEffect {...props} />;
    case 'fb_before_after_grade':
      return <FbBeforeAfterGradeEffect {...props} />;
    case 'fb_waveform_promo':
      return <FbWaveformPromoEffect {...props} />;
    case 'anatomy_diagram':
      return <AnatomyDiagramEffect {...props} />;
    case 'myth_vs_fact':
      return <MythVsFactEffect {...props} />;
    case 'news_clipping':
      return <NewsClippingEffect {...props} />;
    case 'benchmark_bars':
      return <BenchmarkBarsEffect {...props} />;
    case 'pros_cons_scale':
      return <ProsConsScaleEffect {...props} />;
    case 'concept_equation':
      return <ConceptEquationEffect {...props} />;
    case 'map_global_network':
      return <MapGlobalNetworkEffect {...props} />;
    case 'document_contract':
      return <DocumentContractEffect {...props} />;
    case 'dialogue_debate':
      return <DialogueDebateEffect {...props} />;
    case 'step_carousel_3d':
      return <StepCarousel3DEffect {...props} />;
    case 'before_after_slider':
      return <BeforeAfterSliderEffect {...props} />;
    case 'rank_ladder':
      return <RankLadderEffect {...props} />;
    case 'quadrant_matrix':
      return <QuadrantMatrixEffect {...props} />;
    case 'layer_stack':
      return <LayerStackEffect {...props} />;
    case 'code_diff':
      return <CodeDiffEffect {...props} />;
    case 'feature_scorecard':
      return <FeatureScorecardEffect {...props} />;
    case 'flow_decision_tree':
      return <FlowDecisionTreeEffect {...props} />;
    case 'metric_sparkline':
      return <MetricSparklineEffect {...props} />;
    case 'poll_bars':
      return <PollBarsEffect {...props} />;
    case 'receipt_itemizer':
      return <ReceiptItemizerEffect {...props} />;
    case 'chapter_banner':
      return <ChapterBannerEffect {...props} />;
    case 'sticky_note_wall':
      return <StickyNoteWallEffect {...props} />;
    case 'accordion_steps':
      return <AccordionStepsEffect {...props} />;
    case 'whiteboard_sketch':
      return <WhiteboardSketchEffect {...props} />;
    case 'podcast_episode_card':
      return <PodcastEpisodeCardEffect {...props} />;
    case 'ticker_tape':
      return <TickerTapeEffect {...props} />;
    case 'magnifying_lens':
      return <MagnifyingLensEffect {...props} />;
    case 'dual_phone_chat':
      return <DualPhoneChatEffect {...props} />;
    case 'big_stat_trend':
      return <BigStatTrendEffect {...props} />;
    case 'heatmap_calendar':
      return <HeatmapCalendarEffect {...props} />;
    case 'donut_breakdown':
      return <DonutBreakdownEffect {...props} />;
    case 'newspaper_column':
      return <NewspaperColumnEffect {...props} />;
    case 'orbital_solar_system':
      return <OrbitalSolarSystemEffect {...props} />;
    case 'social_post_card':
      return <SocialPostCardEffect {...props} />;
    case 'browser_split_compare':
      return <BrowserSplitCompareEffect {...props} />;
    case 'countdown_flip_clock':
      return <CountdownFlipClockEffect {...props} />;
    case 'ai_3d_neural_brain':
      return <Ai3DNeuralBrainEffect {...props} />;
    case 'ai_architecture_flow':
      return <AiArchitectureFlowEffect {...props} />;
    case 'ai_screen_zoom_spot':
      return <AiScreenZoomSpotEffect {...props} />;
    case 'ai_gpu_stack_3d':
      return <AiGpuStack3DEffect {...props} />;
    case 'ai_terminal_trace':
      return <AiTerminalTraceEffect {...props} />;
    case 'game_clip_reaction':
      return <GameClipReactionEffect {...props} />;
    case 'game_clip_breakdown':
      return <GameClipBreakdownEffect {...props} />;
    case 'sys_cdn_topology':
      return <SysCdnTopologyEffect {...props} />;
    case 'sys_cache_flow':
      return <SysCacheFlowEffect {...props} />;
    case 'phone_mockup':
    default:
      return <PhoneMockupEffect {...props} />;
  }
};
