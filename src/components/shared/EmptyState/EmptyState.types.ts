import type { HTMLAttributes, ReactNode } from "react";

export type EmptyStateSize = "sm" | "md";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  size?: EmptyStateSize;
}
