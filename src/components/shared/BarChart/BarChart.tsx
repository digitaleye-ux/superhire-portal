import { useState } from "react";
import { Tooltip } from "@/components/shared/Tooltip";
import type { BarChartProps } from "./BarChart.types";
import s from "./BarChart.module.css";

export function BarChart({
  items,
  yAxisTicks,
  maxValue,
  formatAxisTick = (v) => String(v),
  formatTooltipValue = (v) => String(v),
  onBarClick,
  srCaption,
  className,
}: BarChartProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const safeMax = maxValue > 0 ? maxValue : 1;

  return (
    <figure className={[s.figure, className].filter(Boolean).join(" ")}>
      <div className={s.plotGrid}>
        <div className={s.yAxisCol} aria-hidden="true">
          {yAxisTicks.map((tick) => {
            const topPct = ((safeMax - tick) / safeMax) * 100;
            return (
              <span
                key={tick}
                className={s.yAxisTick}
                style={{ top: `${topPct}%` }}
              >
                {formatAxisTick(tick)}
              </span>
            );
          })}
        </div>

        <div className={s.barsArea}>
          <div className={s.gridOverlay} aria-hidden="true">
            {yAxisTicks.map((tick) => {
              const topPct = ((safeMax - tick) / safeMax) * 100;
              return (
                <div
                  key={tick}
                  className={`${s.gridLine} ${tick === 0 ? s.gridLineBase : ""}`}
                  style={{ top: `${topPct}%` }}
                />
              );
            })}
          </div>

          <div
            className={s.barsColumns}
            style={{
              gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
            }}
          >
            {items.map((item) => {
              const heightPct =
                item.value > 0
                  ? Math.max(4, Math.round((item.value / safeMax) * 100))
                  : 0;
              const isHovered = hoveredKey === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  className={`${s.barColumnBtn} ${isHovered ? s.barColumnActive : ""}`}
                  onMouseEnter={() => setHoveredKey(item.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setHoveredKey(item.key)}
                  onBlur={() => setHoveredKey(null)}
                  onClick={onBarClick ? () => onBarClick(item) : undefined}
                  aria-label={
                    item.ariaLabel ??
                    (item.shortLabel && item.shortLabel !== item.label
                      ? `${item.shortLabel} (${item.label}): ${formatTooltipValue(item.value)}`
                      : `${item.label}: ${formatTooltipValue(item.value)}`)
                  }
                >
                  <div className={s.barTrack}>
                    <Tooltip
                      open={isHovered}
                      className={s.barTooltipWrap}
                      style={{
                        height: item.value > 0 ? `${heightPct}%` : "2px",
                      }}
                      content={
                        <div className={s.tooltipContent}>
                          <span className={`${s.tooltipTitle} text-style-label-3`}>
                            {item.label}
                          </span>
                          <span className={`${s.tooltipValue} text-style-label-2`}>
                            {formatTooltipValue(item.value)}
                          </span>
                        </div>
                      }
                    >
                      {item.value > 0 ? (
                        <div className={s.barFill} />
                      ) : (
                        <div className={s.barZeroTick} />
                      )}
                    </Tooltip>
                  </div>
                  <span className={s.xAxisLabel}>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {srCaption && (
        <table className={s.visuallyHidden}>
          <caption>{srCaption}</caption>
          <thead>
            <tr>
              <th scope="col">Period</th>
              <th scope="col">Value</th>
              <th scope="col">Count</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.key}>
                <th scope="row">{item.label}</th>
                <td>{formatTooltipValue(item.value)}</td>
                <td>{item.count ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  );
}

export default BarChart;
