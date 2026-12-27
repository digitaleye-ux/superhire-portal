export interface BarChartItem {
  key: string;
  label: string;
  shortLabel: string;
  value: number;
  count?: number;
  ariaLabel?: string;
}

export interface BarChartProps {
  items: BarChartItem[];
  yAxisTicks: number[];
  maxValue: number;
  formatAxisTick?: (value: number) => string;
  formatTooltipValue?: (value: number) => string;
  onBarClick?: (item: BarChartItem) => void;
  srCaption?: string;
  className?: string;
}
