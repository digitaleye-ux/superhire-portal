import type { HTMLAttributes, ReactNode } from "react";

export interface DrawerProps extends HTMLAttributes<HTMLElement> {
  elevated?: boolean;
}

export interface DrawerSectionProps extends HTMLAttributes<HTMLDivElement> {}

export interface DrawerOverlayProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  children: ReactNode;
}
