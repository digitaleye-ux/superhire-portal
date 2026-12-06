import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: ReactNode;
  active?: boolean;
  count?: number | string;
}
