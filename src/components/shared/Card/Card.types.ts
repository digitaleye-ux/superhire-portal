import type { HTMLAttributes } from "react";

export type CardVariant = "default" | "subtle" | "interactive";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  selected?: boolean;
  as?: "div" | "section" | "article";
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {}
