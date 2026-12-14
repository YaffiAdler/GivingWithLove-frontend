import { Provider } from '@angular/core';
import { ChartOptions } from 'chart.js';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

/** The one palette for every chart; datasets with more values than colors repeat it. */
export const CHART_PALETTE: readonly string[] = [
  '#00e5ff',
  '#00bcd4',
  '#26c6da',
  '#4dd0e1',
  '#80deea',
  '#0097a7',
  '#4fc3f7',
];

/** Same font stack as the global styles, so Hebrew labels look like the rest of the app. */
export const CHART_FONT_FAMILY = 'Arial, sans-serif';

/** Text and grid colors that suit the background a chart is drawn on. */
export interface ChartTheme {
  text: string;
  grid: string;
}

/** The dark dialog and card backgrounds: light text and grid lines. */
export const DARK_CHART_THEME: ChartTheme = {
  text: '#e0f7fa',
  grid: 'rgba(0, 229, 255, 0.15)',
};

/** The light analytics pages: dark text, the color of the page titles. */
export const LIGHT_CHART_THEME: ChartTheme = {
  text: '#1f3b57',
  grid: 'rgba(31, 59, 87, 0.12)',
};

/** Separates pie slices against the dark background. */
const CHART_BORDER_COLOR = '#071a22';

/**
 * Registers Chart.js for `BaseChartDirective`. Provide it in the component that shows charts,
 * not in app.config, so Chart.js stays in the lazy chunks instead of the initial bundle.
 */
export function provideAppCharts(theme: ChartTheme = DARK_CHART_THEME): Provider {
  return provideCharts(withDefaultRegisterables(), {
    defaults: { font: { family: CHART_FONT_FAMILY }, color: theme.text },
  });
}

/** One color per value, taken from the palette in order. */
export function paletteColors(count: number): string[] {
  return Array.from({ length: count }, (_, index) => CHART_PALETTE[index % CHART_PALETTE.length]);
}

export const PIE_SLICE_BORDER = { borderColor: CHART_BORDER_COLOR, borderWidth: 2, hoverOffset: 12 };

function rtlPlugins(theme: ChartTheme) {
  return {
    legend: {
      position: 'top',
      rtl: true,
      textDirection: 'rtl',
      labels: { color: theme.text },
    },
    tooltip: { rtl: true, textDirection: 'rtl' },
  } as const;
}

/** Responsive doughnut chart with a right-to-left legend. The container sets the height. */
export function doughnutChartOptions(theme: ChartTheme = DARK_CHART_THEME): ChartOptions<'doughnut'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: rtlPlugins(theme),
  };
}

/** Responsive bar chart with a right-to-left legend and whole-number counts on the value axis. */
export function barChartOptions(theme: ChartTheme = DARK_CHART_THEME): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: rtlPlugins(theme),
    scales: {
      x: { ticks: { color: theme.text }, grid: { color: theme.grid } },
      y: {
        beginAtZero: true,
        ticks: { color: theme.text, precision: 0 },
        grid: { color: theme.grid },
      },
    },
  };
}

/** Horizontal bars (long category names on the vertical axis) with whole-number counts. */
export function horizontalBarChartOptions(
  theme: ChartTheme = DARK_CHART_THEME,
): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: rtlPlugins(theme),
    scales: {
      x: {
        beginAtZero: true,
        ticks: { color: theme.text, precision: 0 },
        grid: { color: theme.grid },
      },
      y: { ticks: { color: theme.text }, grid: { color: theme.grid } },
    },
  };
}

/** Axis id of the hours series in the monthly line chart; counts use the default `y` axis. */
export const HOURS_AXIS_ID = 'hours';

/** Series names, also used as the axis titles so a series and its axis always read the same. */
export const COUNT_SERIES_LABEL = 'התנדבויות';
export const HOURS_SERIES_LABEL = 'שעות';

/**
 * Monthly line chart: counts on the right axis (the reading side in RTL), hours on a second
 * axis on the left. Only the count axis draws grid lines, so the two scales don't mix.
 */
export function monthlyLineChartOptions(theme: ChartTheme = DARK_CHART_THEME): ChartOptions<'line'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: rtlPlugins(theme),
    scales: {
      x: { ticks: { color: theme.text }, grid: { color: theme.grid } },
      y: {
        position: 'right',
        beginAtZero: true,
        title: { display: true, text: COUNT_SERIES_LABEL, color: theme.text },
        ticks: { color: theme.text, precision: 0 },
        grid: { color: theme.grid },
      },
      [HOURS_AXIS_ID]: {
        position: 'left',
        beginAtZero: true,
        title: { display: true, text: HOURS_SERIES_LABEL, color: theme.text },
        ticks: { color: theme.text },
        grid: { drawOnChartArea: false },
      },
    },
  };
}

/**
 * Makes the bars of a chart clickable: `onSelect` gets the index of the clicked bar, and the
 * pointer cursor shows over a bar. The index matches the order of the data the chart was built from.
 */
export function withBarClick(
  options: ChartOptions<'bar'>,
  onSelect: (index: number) => void,
): ChartOptions<'bar'> {
  return {
    ...options,
    onClick: (_event, elements) => {
      if (elements.length) {
        onSelect(elements[0].index);
      }
    },
    onHover: (event, elements) => {
      const target = event.native?.target;
      if (target instanceof HTMLElement) {
        target.style.cursor = elements.length ? 'pointer' : 'default';
      }
    },
  };
}
