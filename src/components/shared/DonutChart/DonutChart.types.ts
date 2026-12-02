export interface DonutSlice {
  label: string;
  /** Optional expanded label for the legend row (defaults to `label`). */
  legendLabel?: string;
  value: number;
  /** Optional secondary detail shown in hover readout and legend (e.g. "3 submissions"). */
  detail?: string;
  /** Optional tertiary detail shown in hover readout (e.g. "Avg ₹2,000 / sub"). */
  subDetail?: string;
  /** Any CSS color. Defaults to design-system series tokens in fixed order. */
  color?: string;
}

export interface DonutChartProps {
  /** Parts of one whole. Keep to 5 or fewer slices. */
  data: DonutSlice[];
  /** "donut" (default) leaves room for the center readout; "pie" is solid. */
  variant?: "donut" | "pie";
  /** Diameter in px. Default 160. */
  size?: number;
  /** Ring thickness for the donut in px. Default 32% of the radius. */
  thickness?: number;
  /** Larger center typography for hero placement. */
  hero?: boolean;
  /** Optional overline above the total value in the center readout. */
  totalOverline?: string;
  /** Center caption under the total. Default "Total". */
  totalLabel?: string;
  /** Optional status pill inside the center readout (e.g. "₹57,000 paid (93%)"). */
  totalBadge?: string;
  /** Optional muted sub-caption inside the center readout. */
  totalSubtext?: string;
  /** Show the legend. Default true. */
  legend?: boolean;
  /** Show formatted value and slice detail inside legend items. */
  legendDetail?: boolean;
  /** "stacked" (below chart) or "inline" (beside chart). Default "stacked". */
  layout?: "stacked" | "inline";
  /** Formatter for numeric values in center readout and accessible table. */
  formatValue?: (value: number) => string;
  /** Names the chart for assistive tech and the accessible table. */
  title: string;
  className?: string;
}
