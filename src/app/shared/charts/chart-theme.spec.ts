import { ActiveElement, Chart, ChartEvent } from 'chart.js';
import {
  barChartOptions,
  DARK_CHART_THEME,
  LIGHT_CHART_THEME,
  monthlyLineChartOptions,
  withBarClick,
} from './chart-theme';

describe('chart theme', () => {
  const chart = {} as Chart;
  const event = {} as ChartEvent;

  function bar(index: number): ActiveElement {
    return { index, datasetIndex: 0 } as ActiveElement;
  }

  describe('theme colors', () => {
    it('uses the dark theme by default, as the dialog expects', () => {
      expect(barChartOptions().scales?.['x']?.ticks?.color).toBe(DARK_CHART_THEME.text);
    });

    it('uses the given theme for ticks, grid, legend and axis titles', () => {
      const options = monthlyLineChartOptions(LIGHT_CHART_THEME);
      expect(options.scales?.['x']?.ticks?.color).toBe(LIGHT_CHART_THEME.text);
      expect(options.scales?.['y']?.grid?.color).toBe(LIGHT_CHART_THEME.grid);
      expect(options.plugins?.legend?.labels?.color).toBe(LIGHT_CHART_THEME.text);
      const yAxis = options.scales?.['y'] as { title?: { color?: string } };
      expect(yAxis.title?.color).toBe(LIGHT_CHART_THEME.text);
    });
  });

  describe('withBarClick', () => {
    it('keeps the original options', () => {
      const base = barChartOptions(LIGHT_CHART_THEME);
      const options = withBarClick(base, () => undefined);
      expect(options.scales).toBe(base.scales);
      expect(options.plugins).toBe(base.plugins);
    });

    it('reports the index of the clicked bar', () => {
      const selected: number[] = [];
      const options = withBarClick(barChartOptions(), (index) => selected.push(index));
      options.onClick?.call(chart, event, [bar(2)], chart);
      expect(selected).toEqual([2]);
    });

    it('ignores a click outside the bars', () => {
      const selected: number[] = [];
      const options = withBarClick(barChartOptions(), (index) => selected.push(index));
      options.onClick?.call(chart, event, [], chart);
      expect(selected).toEqual([]);
    });

    it('shows the pointer cursor only over a bar', () => {
      const canvas = document.createElement('canvas');
      const hoverEvent = { native: { target: canvas } } as unknown as ChartEvent;
      const options = withBarClick(barChartOptions(), () => undefined);

      options.onHover?.call(chart, hoverEvent, [bar(0)], chart);
      expect(canvas.style.cursor).toBe('pointer');
      options.onHover?.call(chart, hoverEvent, [], chart);
      expect(canvas.style.cursor).toBe('default');
    });
  });
});
