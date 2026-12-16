import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "danger"
  | "danger-secondary";
export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonState = "default" | "hover" | "focus" | "disabled";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant. Defaults to "primary". */
  variant?: ButtonVariant;
  /** Size token: xs (28px), sm (32px), md (36px), lg (40px). Defaults to "md". */
  size?: ButtonSize;
  /** Optional static state override for design system showcases. */
  state?: ButtonState;
  /** Loading state — disables interaction and dims label. */
  loading?: boolean;
  /** Text label (used if `children` is not provided). */
  label?: string;
  /** Custom leading icon element. */
  leadingIcon?: ReactNode;
  /** Custom trailing icon element. */
  trailingIcon?: ReactNode;
  showLeadingIcon?: boolean;
  showTrailingIcon?: boolean;
}
