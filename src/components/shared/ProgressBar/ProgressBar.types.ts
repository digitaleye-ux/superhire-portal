import type { HTMLAttributes, ReactNode } from "react";

export type ProgressBarVariant = "brand" | "success" | "warning" | "danger" | "info";
export type ProgressBarSize = "sm" | "md" | "lg";

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  min?: number;
  max?: number;
  variant?: ProgressBarVariant;
  size?: ProgressBarSize;
  label?: ReactNode;
  showValue?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
}
