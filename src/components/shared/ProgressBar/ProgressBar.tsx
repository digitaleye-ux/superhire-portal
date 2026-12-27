import { forwardRef } from "react";
import type { CSSProperties } from "react";
import type { ProgressBarProps } from "./ProgressBar.types";
import styles from "./ProgressBar.module.css";

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  {
    value = 0,
    min = 0,
    max = 100,
    variant = "brand",
    size = "md",
    label,
    showValue = false,
    indeterminate = false,
    disabled = false,
    className,
    ...rest
  },
  ref
) {
  const safeSpan = Math.max(1, max - min);
  const clamped = Math.min(Math.max(value, min), max);
  const percent = Math.round(((clamped - min) / safeSpan) * 100);

  const fillStyle: CSSProperties | undefined = indeterminate
    ? undefined
    : { width: `${percent}%` };

  return (
    <div
      ref={ref}
      className={[
        styles.root,
        styles[variant],
        styles[size],
        disabled ? styles.disabled : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {(label || (showValue && !indeterminate)) && (
        <div className={styles.header}>
          {label && (
            <span className={`${styles.label} text-style-label-3`}>{label}</span>
          )}
          {showValue && !indeterminate && (
            <span className={`${styles.value} text-style-label-3`}>
              {percent}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-label={typeof label === "string" ? label : undefined}
        className={styles.track}
      >
        <div
          className={[styles.fill, indeterminate ? styles.indeterminate : ""]
            .filter(Boolean)
            .join(" ")}
          style={fillStyle}
        />
      </div>
    </div>
  );
});

export default ProgressBar;
