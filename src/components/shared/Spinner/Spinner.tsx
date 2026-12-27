import { forwardRef } from "react";
import type { SpinnerProps } from "./Spinner.types";
import styles from "./Spinner.module.css";

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  {
    size = "md",
    variant = "brand",
    label = "Loading",
    decorative = false,
    className,
    ...rest
  },
  ref
) {
  return (
    <span
      ref={ref}
      role={decorative ? undefined : "status"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      className={[styles.spinner, styles[size], styles[variant], className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    />
  );
});

export default Spinner;
