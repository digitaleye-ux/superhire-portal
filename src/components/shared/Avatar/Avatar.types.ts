import type { HTMLAttributes } from "react";

export type AvatarSize = "xs" | "sm" | "md" | "lg";

export type AvatarVariant =
  | "brand"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type AvatarTone = "subtle" | "solid";

export type AvatarShape = "circle" | "rounded";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Explicit 1–2 character initials (e.g. "RM"). If omitted, derived from `name`. */
  initials?: string;
  /** Full name used to derive initials when `initials` is omitted. */
  name?: string;
  /** Size token: "xs" (24px) | "sm" (28px) | "md" (32px, default) | "lg" (40px). */
  size?: AvatarSize;
  /** Semantic color variant. Defaults to "brand". */
  variant?: AvatarVariant;
  /** Surface intensity: "subtle" (default) | "solid". */
  tone?: AvatarTone;
  /** Corner geometry: "circle" (default, pill) | "rounded" (radius-md). */
  shape?: AvatarShape;
}
