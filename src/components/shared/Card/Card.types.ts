import type { HTMLAttributes } from "react";

export type CardVariant = "default" | "subtle" | "interactive" | "compact";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
  selected?: boolean;
  disabled?: boolean;
  menuOpen?: boolean;
  overflow?: "clip" | "visible";
  as?: "div" | "section" | "article";
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {}
