import type { HTMLAttributes, ReactNode } from "react";

export type BadgeVariant =
  | "neutral"
  | "brand"
  | "info"
  | "success"
  | "warning"
  | "danger";

export type BadgeSize = "sm" | "md";

export type BadgeType =
  | "trending"
  | "priority"
  | "spotlight"
  | "just-in"
  | "paused"
  | "closed"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic color variant. Defaults to "neutral" when neither variant nor type is set. */
  variant?: BadgeVariant;
  /** Legacy/domain status preset mapped to semantic variants. */
  type?: BadgeType;
  /** Size variant: "sm" (20px) or "md" (24px, default). */
  size?: BadgeSize;
  /** Numeric count — renders as a solid counter pill alongside children, or standalone when children is omitted. */
  count?: number;
  children?: ReactNode;
}
