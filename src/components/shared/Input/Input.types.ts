import type { InputHTMLAttributes, ReactNode } from "react";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "size"> {
  /** Size variant: "sm" (32px), "md" (36px), or "lg" (40px, default). */
  size?: InputSize;
  /** Visible label text. */
  label?: string;
  /** Whether to render the label. Defaults to true if `label` is provided. */
  showLabel?: boolean;
  /** Appends subtle "· Optional" marker next to label. */
  optional?: boolean;
  /** Optional right-aligned label action (e.g., LinkButton). */
  labelAction?: ReactNode;
  /** Optional hint text displayed below the input. */
  hint?: string;
  /** Error message displayed below the input. Overrides hint and triggers error styles. */
  error?: string;
  /** Optional leading icon or element inside the input. */
  leadingIcon?: ReactNode;
  /** Optional trailing icon or element inside the input. */
  trailingIcon?: ReactNode;
  /** Optional joined prefix addon (e.g., "+91"). */
  prefix?: ReactNode;
  /** Optional text suffix (e.g., "Years", "LPA"). */
  suffix?: string;
  /** Renders input value in monospace font (e.g. IFSC, PAN, account numbers). */
  mono?: boolean;
  /** Extra class name for the wrapper element. */
  className?: string;
}
