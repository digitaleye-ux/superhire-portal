import { forwardRef } from "react";
import type { ButtonProps } from "./Button.types";
import styles from "./Button.module.css";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    state,
    loading = false,
    label = "Button",
    leadingIcon,
    trailingIcon,
    showLeadingIcon = Boolean(leadingIcon),
    showTrailingIcon = Boolean(trailingIcon),
    disabled,
    className,
    type = "button",
    children,
    ...rest
  },
  ref
) {
  const isDisabled = Boolean(disabled || loading || state === "disabled");

  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    loading ? styles.loading : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-state={state}
      className={classes}
      {...rest}
    >
      {showLeadingIcon && leadingIcon && (
        <span className={styles.iconSlot} aria-hidden="true">
          {leadingIcon}
        </span>
      )}
      <span className={styles.label}>{children ?? label}</span>
      {showTrailingIcon && trailingIcon && (
        <span className={styles.iconSlot} aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </button>
  );
});

export default Button;
