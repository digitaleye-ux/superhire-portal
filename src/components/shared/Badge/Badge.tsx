import { forwardRef } from "react";
import type { BadgeProps, BadgeType, BadgeVariant } from "./Badge.types";
import styles from "./Badge.module.css";

const TYPE_TO_VARIANT: Record<BadgeType, BadgeVariant> = {
  trending: "danger",
  priority: "warning",
  spotlight: "brand",
  "just-in": "info",
  paused: "warning",
  closed: "neutral",
  success: "success",
  warning: "warning",
  error: "danger",
  info: "info",
  neutral: "neutral",
};

const DEFAULT_LABEL: Record<BadgeType, string> = {
  trending: "Trending",
  priority: "Priority",
  spotlight: "Spotlight",
  "just-in": "Just In",
  paused: "Paused",
  closed: "Closed",
  success: "Success",
  warning: "Warning",
  error: "Error",
  info: "Info",
  neutral: "Neutral",
};

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  neutral: styles.neutral,
  brand: styles.brand,
  info: styles.info,
  success: styles.success,
  warning: styles.warning,
  danger: styles.danger,
};

/**
 * Badge — borderless, dotless status, priority, or numeric count indicator.
 * Use Tag for skills, taxonomies, and removable metadata.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    variant,
    type,
    size = "md",
    count,
    children,
    className,
    ...rest
  },
  ref
) {
  const resolvedVariant: BadgeVariant =
    variant ?? (type ? TYPE_TO_VARIANT[type] : "neutral");
  const label = children ?? (type ? DEFAULT_LABEL[type] : undefined);
  const showInlineCounter = label !== undefined && count !== undefined;

  return (
    <span
      ref={ref}
      className={[
        styles.badge,
        VARIANT_CLASS[resolvedVariant],
        size === "sm" ? styles.sm : styles.md,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {label !== undefined ? (
        <>
          {label}
          {showInlineCounter && <span className={styles.counter}>{count}</span>}
        </>
      ) : (
        count
      )}
    </span>
  );
});

export default Badge;
