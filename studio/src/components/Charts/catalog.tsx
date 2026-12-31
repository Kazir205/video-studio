import React from 'react';
import { BarChartAnimated } from './BarChartAnimated';
import { LineAreaChart } from './LineAreaChart';
import { DonutRingChart } from './DonutRingChart';
import { RacingBarChart } from './RacingBarChart';
import { ComparisonVersus } from './ComparisonVersus';
import { FunnelPyramid } from './FunnelPyramid';
import { ScatterBubblePlot } from './ScatterBubblePlot';
import { KpiTickerGrid } from './KpiTickerGrid';

export interface ChartRendererProps {
  type: string;
  title?: string;
  subtitle?: string;
  unit?: string;
  accentColor?: string;
  data?: Array<{ label: string; value: number; color?: string }>;
  highlightIndex?: number;
  localFrame?: number;
  fps?: number;
  compact?: boolean;
}

export const CHARTS_CATALOG = [
  { id: 'bar_chart_animated', label: 'Animated Bar Chart', description: 'Staggered spring-growing bars with peak highlight' },
  { id: 'line_area_chart', label: 'Line & Area Chart', description: 'Self-drawing SVG path with gradient area reveal' },
  { id: 'donut_ring_chart', label: 'Donut Ring Chart', description: 'Radial progress multi-segment donut with center KPI' },
  { id: 'racing_bar_chart', label: 'Racing Bar Chart', description: 'Live-reordering horizontal bar race across time steps' },
  { id: 'comparison_versus', label: 'Comparison Versus Meter', description: 'Split-screen dual showdown with impact badge' },
  { id: 'funnel_pyramid', label: 'Funnel & Pyramid Flow', description: 'Sequential tier conversion flow with drop-offs' },
  { id: 'scatter_bubble_plot', label: 'Scatter Bubble Plot', description: 'Coordinate grid with spring-animated bubbles' },
  { id: 'kpi_ticker_grid', label: 'KPI Ticker Grid', description: '2x2 metric cards with odometer-style rolling numbers' },
];

export const ChartRenderer: React.FC<ChartRendererProps> = (props) => {
  switch (props.type) {
    case 'line_area_chart':
      return <LineAreaChart {...props} />;
    case 'donut_ring_chart':
      return <DonutRingChart {...props} />;
    case 'racing_bar_chart':
      return <RacingBarChart {...props} />;
    case 'comparison_versus':
      return <ComparisonVersus {...props} />;
    case 'funnel_pyramid':
      return <FunnelPyramid {...props} />;
    case 'scatter_bubble_plot':
      return <ScatterBubblePlot {...props} />;
    case 'kpi_ticker_grid':
      return <KpiTickerGrid {...props} />;
    case 'bar_chart_animated':
    default:
      return <BarChartAnimated {...props} />;
  }
};
