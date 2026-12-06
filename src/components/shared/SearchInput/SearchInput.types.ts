import type { InputProps } from "@/components/shared/Input";

export interface SearchInputProps
  extends Omit<InputProps, "leadingIcon" | "trailingIcon" | "label" | "showLabel"> {
  /** Placeholder text. */
  placeholder?: string;
  /** Accessible label (defaults to "Search"). */
  ariaLabel?: string;
  /** Extra class for the wrapper. */
  className?: string;
  /** Callback fired when the clear (x) button is clicked. */
  onClear?: () => void;
}
