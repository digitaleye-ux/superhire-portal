import type { HTMLAttributes, ReactNode } from "react";

export type AlertVariant = "neutral" | "info" | "success" | "warning" | "danger";
export type AlertSize = "sm" | "md";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  size?: AlertSize;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode | false;
  action?: ReactNode;
  dismissible?: boolean;
  dismissLabel?: string;
  onDismiss?: () => void;
}
