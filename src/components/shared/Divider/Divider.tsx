import { forwardRef } from "react";
import type { DividerProps } from "./Divider.types";
import styles from "./Divider.module.css";

export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { orientation = "horizontal", tone = "default", label, className, ...rest },
  ref
) {
  if (label && orientation === "horizontal") {
    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation="horizontal"
        className={[styles.labeled, styles[tone], className].filter(Boolean).join(" ")}
        {...rest}
      >
        <span className={styles.line} aria-hidden="true" />
        <span className={styles.label}>{label}</span>
        <span className={styles.line} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation={orientation}
      className={[
        styles.divider,
        orientation === "vertical" ? styles.vertical : styles.horizontal,
        styles[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    />
  );
});

export default Divider;
