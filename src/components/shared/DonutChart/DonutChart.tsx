import { useEffect, useId, useRef, useState } from "react";
import { RollingNumber } from "@/components/shared/RollingNumber";
import type { DonutChartProps } from "./DonutChart.types";
import s from "./DonutChart.module.css";

const ACTIVE_GROW = 1.06;

const SERIES_COLORS = [
  "var(--color-bg-brand)",
  "var(--color-border-brand-muted)",
  "var(--color-border-success)",
  "var(--color-fg-link)",
  "var(--color-fg-warning)",
];

const defaultFormatValue = (value: number): string =>
  new Intl.NumberFormat("en-IN").format(value);

/** Annular sector from angle a0 to a1 (radians, 0 = 12 o'clock, clockwise) with rounded corners. */
function sector(
  c: number,
  r0: number,
  r1: number,
  a0: number,
  a1: number,
): string {
  const pt = (r: number, a: number) =>
    `${c + r * Math.sin(a)},${c - r * Math.cos(a)}`;
  const sweep = a1 - a0;
  if (sweep <= 1e-6) return "";
  const large = sweep > Math.PI ? 1 : 0;
  if (sweep >= Math.PI * 2 - 1e-6) {
    // A full ring cannot be drawn with a single SVG arc; split in two halves.
    const mid = a0 + Math.PI;
    return `${sector(c, r0, r1, a0, mid)}${sector(c, r0, r1, mid, a1)}`;
  }
  if (r0 <= 0) {
    const outer = `M${pt(r1, a0)}A${r1},${r1} 0 ${large} 1 ${pt(r1, a1)}`;
    return `${outer}L${c},${c}Z`;
  }

  const cr = Math.min(8, (r1 - r0) / 2, (r0 * sweep) / 2);
  if (cr <= 0.5) {
    const outer = `M${pt(r1, a0)}A${r1},${r1} 0 ${large} 1 ${pt(r1, a1)}`;
    return `${outer}L${pt(r0, a1)}A${r0},${r0} 0 ${large} 0 ${pt(r0, a0)}Z`;
  }

  const dOut = cr / r1;
  const dIn = cr / r0;
  const largeOut = sweep - 2 * dOut > Math.PI ? 1 : 0;
  const largeIn = sweep - 2 * dIn > Math.PI ? 1 : 0;

  return [
    `M${pt(r1 - cr, a0)}`,
    `Q${pt(r1, a0)} ${pt(r1, a0 + dOut)}`,
    `A${r1},${r1} 0 ${largeOut} 1 ${pt(r1, a1 - dOut)}`,
    `Q${pt(r1, a1)} ${pt(r1 - cr, a1)}`,
    `L${pt(r0 + cr, a1)}`,
    `Q${pt(r0, a1)} ${pt(r0, a1 - dIn)}`,
    `A${r0},${r0} 0 ${largeIn} 0 ${pt(r0, a0 + dIn)}`,
    `Q${pt(r0, a0)} ${pt(r0 + cr, a0)}`,
    "Z",
  ].join("");
}

function stepIndex(
  key: string,
  current: number | null,
  length: number,
): number | null | undefined {
  if (length <= 0) return undefined;
  if (key === "Escape") return null;
  if (key === "ArrowRight" || key === "ArrowDown") {
    return current === null ? 0 : (current + 1) % length;
  }
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return current === null ? length - 1 : (current - 1 + length) % length;
  }
  return undefined;
}

export function DonutChart({
  data,
  variant = "donut",
  size = 160,
  thickness,
  hero = false,
  totalOverline,
  totalLabel = "Total",
  totalBadge,
  totalSubtext,
  legend = true,
  legendDetail = false,
  layout = "stacked",
  formatValue = defaultFormatValue,
  title,
  className,
  ringRotation = 0,
  sweep,
  totalValueOverride,
}: DonutChartProps) {
  const uid = useId().replace(/:/g, "");
  const viewRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = viewRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const c = size / 2;
  const r1 = size / 2 / ACTIVE_GROW - 2;
  const r0 = variant === "pie" ? 0 : Math.max(0, r1 - (thickness ?? r1 * 0.34));
  const total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0);
  const pct = (v: number) =>
    total ? `${Math.round((Math.max(0, v) / total) * 100)}%` : "0%";

  let cursor = 0;
  const slices = data.map((d, i) => {
    const a0 = cursor;
    cursor += total ? (Math.max(0, d.value) / total) * Math.PI * 2 : 0;
    return {
      ...d,
      color: d.color ?? SERIES_COLORS[i % SERIES_COLORS.length],
      path: sector(c, r0, r1, a0, cursor),
    };
  });

  const activeSlice = active !== null ? data[active] : null;
  const center = activeSlice
    ? {
      key: `s-${active}`,
      overline: activeSlice.label,
      value: formatValue(activeSlice.value),
      label: undefined,
      subtext: activeSlice.subDetail,
    }
    : {
      key: "total",
      overline: totalOverline,
      value: formatValue(totalValueOverride ?? total),
      label: totalOverline ? totalBadge : totalLabel,
      subtext: totalSubtext,
    };

  const maskR = (r1 + r0) / 2;
  const maskW = r1 - r0 + 8;
  const maskCirc = 2 * Math.PI * maskR;
  // Reveal progress drives the clockwise top-start sweep. When `sweep` is
  // supplied (dev reel, frame-by-frame), it overrides the in-view auto-reveal.
  const revealed = sweep !== undefined ? Math.min(1, Math.max(0, sweep)) : inView ? 1 : 0;
  const maskOffset = maskCirc * (1 - revealed);

  const readout = (
    <div className={s.readout}>
      {center.overline && (
        <span key={`ov-${center.key}`} className={s.readoutOverline}>
          {center.overline}
        </span>
      )}
      <span
        className={[
          s.readoutValue,
          hero ? s.readoutValueHero : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <RollingNumber value={center.value} />
      </span>
      {center.label && (
        <span key={`lb-${center.key}`} className={`${s.readoutLabel} text-style-label-3`}>
          {center.label}
        </span>
      )}
      {center.subtext && (
        <span key={`sb-${center.key}`} className={s.readoutSubtext}>
          {center.subtext}
        </span>
      )}
    </div>
  );

  return (
    <div
      ref={viewRef}
      className={[
        s.root,
        hero ? s.rootHero : "",
        layout === "inline" ? s.rootInline : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        role="group"
        aria-label={`${title}. Use arrow keys to read each slice.`}
        tabIndex={0}
        onKeyDown={(e) => {
          const next = stepIndex(e.key, active, data.length);
          if (next === undefined) return;
          e.preventDefault();
          setActive(next);
        }}
        onBlur={() => setActive(null)}
        className={s.chartGroup}
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          aria-hidden="true"
          onPointerLeave={() => setActive(null)}
          className={s.svg}
        >
          <title>{title}</title>
          <defs>
            <linearGradient id={`${uid}-sheen`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="white" stopOpacity="0.26" />
              <stop offset="45%" stopColor="white" stopOpacity="0" />
              <stop offset="100%" stopColor="black" stopOpacity="0.16" />
            </linearGradient>
            <mask id={`${uid}-sweep`}>
              <circle
                cx={c}
                cy={c}
                r={maskR}
                fill="none"
                stroke="white"
                strokeWidth={maskW}
                strokeDasharray={maskCirc}
                strokeDashoffset={maskOffset}
                transform={`rotate(-90 ${c} ${c})`}
                className={sweep !== undefined ? undefined : s.maskCircle}
              />
            </mask>
          </defs>

          {total === 0 && (
            <circle
              cx={c}
              cy={c}
              r={maskR}
              fill="none"
              stroke="var(--donut-chart-track)"
              strokeWidth={r1 - r0}
            />
          )}

          <g
            mask={`url(#${uid}-sweep)`}
            transform={ringRotation ? `rotate(${ringRotation} ${c} ${c})` : undefined}
          >
            {slices.map((slice, i) => {
              if (!slice.path) return null;
              const isActive = active === i;
              const isDimmed = active !== null && active !== i;
              return (
                <g
                  key={slice.label}
                  className={[
                    s.slicePath,
                    isActive ? s.slicePathActive : "",
                    isDimmed ? s.slicePathDimmed : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{
                    transformOrigin: `${c}px ${c}px`,
                  }}
                  onPointerEnter={() => setActive(i)}
                >
                  <path
                    d={slice.path}
                    fill={slice.color}
                    stroke="var(--color-bg-surface)"
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                  <path
                    d={slice.path}
                    fill={`url(#${uid}-sheen)`}
                    pointerEvents="none"
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {variant === "donut" && (
          <div className={s.centerOverlay}>{readout}</div>
        )}
      </div>

      {variant === "pie" && <div className={s.pieReadout}>{readout}</div>}

      {legend && (
        <div
          className={
            layout === "inline"
              ? s.legendInline
              : legendDetail
                ? s.legendStackedDetail
                : s.legendStacked
          }
          onPointerLeave={() => setActive(null)}
        >
          {slices.map((slice, i) => {
            const isDimmed = active !== null && active !== i;
            if (legendDetail) {
              if (layout === "inline") {
                return (
                  <div
                    key={slice.label}
                    className={[
                      s.legendItem,
                      s.legendItemInlineDetail,
                      isDimmed ? s.legendItemDimmed : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onPointerEnter={() => setActive(i)}
                  >
                    <div className={s.legendItemInlineTop}>
                      <span className={s.legendLabelGroup}>
                        <span
                          className={s.legendDot}
                          style={{ background: slice.color }}
                        />
                        <span className={`${s.legendLabel} text-style-label-2`}>
                          {slice.label}
                        </span>
                      </span>
                      <span className={`${s.legendShare} text-style-label-2`}>
                        {pct(slice.value)}
                      </span>
                    </div>
                    <span className={`${s.legendItemMeta} text-style-label-3`}>
                      {formatValue(slice.value)}
                      {slice.detail ? ` · ${slice.detail}` : ""}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={slice.label}
                  className={[
                    s.legendItem,
                    s.legendItemDetailRow,
                    isDimmed ? s.legendItemDimmed : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onPointerEnter={() => setActive(i)}
                >
                  <span className={s.legendDetailLeft}>
                    <span className={s.legendLabelGroup}>
                      <span
                        className={s.legendDot}
                        style={{ background: slice.color }}
                      />
                      <span className={`${s.legendLabel} text-style-label-2`}>
                        {slice.legendLabel ?? slice.label}
                      </span>
                    </span>
                    {slice.detail && (
                      <span
                        className={`${s.legendDetailSub} text-style-label-3`}
                      >
                        {slice.detail}
                      </span>
                    )}
                  </span>
                  <span className={s.legendValueGroup}>
                    <span className={`${s.legendShare} text-style-label-2`}>
                      {formatValue(slice.value)}
                    </span>
                    <span className={`${s.legendItemMeta} text-style-label-3`}>
                      {pct(slice.value)}
                    </span>
                  </span>
                </div>
              );
            }

            return (
              <div
                key={slice.label}
                className={[
                  s.legendItem,
                  isDimmed ? s.legendItemDimmed : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onPointerEnter={() => setActive(i)}
              >
                <span className={s.legendLabelGroup}>
                  <span
                    className={s.legendDot}
                    style={{ background: slice.color }}
                  />
                  <span className={`${s.legendLabel} text-style-label-3`}>
                    {slice.label}
                  </span>
                </span>
                <span className={`${s.legendShare} text-style-label-3`}>
                  {pct(slice.value)}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <table className={s.srOnly}>
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>Slice</th>
            <th>Value</th>
            <th>Share</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <td>{d.label}</td>
              <td>{formatValue(d.value)}</td>
              <td>{pct(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
