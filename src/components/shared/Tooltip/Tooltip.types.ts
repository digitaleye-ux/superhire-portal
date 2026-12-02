import type { CSSProperties, ReactNode } from "react";

export type TooltipPlacement = "top" | "bottom";
export type TooltipVariant = "dark" | "light";

export interface TooltipProps {
  /** Content displayed inside the floating tooltip */
  content: ReactNode;
  /** Controlled open state (if omitted, opens on trigger hover/focus) */
  open?: boolean;
  /** Preferred placement relative to the trigger (default: "top") */
  placement?: TooltipPlacement;
  /** Visual surface variant (default: "dark") */
  variant?: TooltipVariant;
  /** Trigger element */
  children: ReactNode;
  /** Optional extra className on the wrapper */
  className?: string;
  /** Optional inline styles on the wrapper */
  style?: CSSProperties;
}
