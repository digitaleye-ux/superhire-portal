import type { HTMLAttributes } from "react";

export interface DrawerProps extends HTMLAttributes<HTMLElement> {
  elevated?: boolean;
}

export interface DrawerSectionProps extends HTMLAttributes<HTMLDivElement> {}
