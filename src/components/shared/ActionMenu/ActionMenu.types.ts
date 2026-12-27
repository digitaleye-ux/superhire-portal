import type { HTMLAttributes, ReactNode } from "react";

export type ActionMenuAlign = "left" | "right";
export type ActionMenuItemVariant = "default" | "danger";

export interface ActionMenuItem {
  id: string;
  label: string;
  subtitle?: string;
  icon?: ReactNode;
  variant?: ActionMenuItemVariant;
  disabled?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface ActionMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: ActionMenuItem[];
  align?: ActionMenuAlign;
  ariaLabel?: string;
}
