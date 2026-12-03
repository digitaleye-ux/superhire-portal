import type { ReactNode } from "react";

export type PillNavSize = "sm" | "md";

export interface PillNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface PillNavProps {
  items: PillNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  size?: PillNavSize;
  /** Show bottom subtle divider border under the rail (default true). */
  bordered?: boolean;
  /** Automatically scroll the active pill into view when `activeId` changes (default true). */
  autoScrollActive?: boolean;
  ariaLabel?: string;
  className?: string;
}
