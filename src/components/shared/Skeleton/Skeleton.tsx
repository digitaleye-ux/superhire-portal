import { forwardRef } from "react";
import type { CSSProperties } from "react";
import type { SkeletonProps } from "./Skeleton.types";
import styles from "./Skeleton.module.css";

function toCssSize(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  {
    variant = "text",
    width,
    height,
    lines = 1,
    animated = true,
    className,
    style,
    ...rest
  },
  ref
) {
  const inlineStyle: CSSProperties = {
    ...style,
    ...(width !== undefined ? { width: toCssSize(width) } : {}),
    ...(height !== undefined ? { height: toCssSize(height) } : {}),
  };

  if (variant === "text" && lines > 1) {
    return (
      <span
        ref={ref}
        className={[styles.group, className].filter(Boolean).join(" ")}
        aria-hidden="true"
        {...rest}
      >
        {Array.from({ length: lines }).map((_, index) => (
          <span
            key={index}
            className={[
              styles.skeleton,
              styles.text,
              animated ? styles.animated : "",
              index === lines - 1 ? styles.lastLine : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={index === lines - 1 ? undefined : inlineStyle}
          />
        ))}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={[
        styles.skeleton,
        styles[variant],
        animated ? styles.animated : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={inlineStyle}
      {...rest}
    />
  );
});

export default Skeleton;
