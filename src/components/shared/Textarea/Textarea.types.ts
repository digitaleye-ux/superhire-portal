import type { ReactNode, TextareaHTMLAttributes } from "react";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  showLabel?: boolean;
  optional?: boolean;
  labelAction?: ReactNode;
  hint?: string;
  error?: string;
  showCount?: boolean;
}
