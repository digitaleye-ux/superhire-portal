import { forwardRef, useId } from "react";
import type { InputProps } from "./Input.types";
import styles from "./Input.module.css";

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id: explicitId,
    label,
    showLabel = Boolean(label),
    optional = false,
    labelAction,
    hint,
    error,
    leadingIcon,
    trailingIcon,
    prefix,
    suffix,
    mono = false,
    size = "lg",
    className,
    style,
    ...inputProps
  },
  ref
) {
  const generatedId = useId();
  const inputId = explicitId ?? `input-${generatedId}`;
  const msgId = `${inputId}-msg`;
  const hasMsg = Boolean(error || hint);

  const paddingLeft = leadingIcon
    ? "calc(var(--input-padding-x) + var(--size-icon-sm) + var(--space-2))"
    : undefined;
  const paddingRight = suffix
    ? `calc(${suffix.length}ch + var(--space-6))`
    : trailingIcon
    ? "calc(var(--input-padding-x) + var(--size-icon-sm) + var(--space-2))"
    : undefined;

  const controlClasses = [
    styles.control,
    prefix ? styles.hasPrefix : "",
    size === "sm" ? styles.controlSm : size === "md" ? styles.controlMd : styles.controlLg,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={[styles.root, className].filter(Boolean).join(" ")}>
      {showLabel && label && (
        <div className={styles.labelRow}>
          <label htmlFor={inputId} className={styles.label}>
            {label}
            {optional && <span className={styles.optional}> · Optional</span>}
          </label>
          {labelAction}
        </div>
      )}
      <div className={controlClasses} data-invalid={error ? "" : undefined}>
        {prefix && <span className={styles.prefix}>{prefix}</span>}
        <div className={styles.inputWrap}>
          {leadingIcon && <span className={styles.leadingIcon}>{leadingIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={[
              styles.input,
              size === "sm" ? styles.inputSm : size === "md" ? styles.inputMd : "",
              mono ? styles.mono : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{
              ...style,
              paddingLeft,
              paddingRight,
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={hasMsg ? msgId : undefined}
            {...inputProps}
          />
          {trailingIcon && !suffix && (
            <span className={styles.trailingIcon}>{trailingIcon}</span>
          )}
          {suffix && <span className={styles.suffix}>{suffix}</span>}
        </div>
      </div>
      {hasMsg && (
        <p
          id={msgId}
          className={`${styles.message} ${error ? styles.error : ""}`}
          aria-live="polite"
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
});

export default Input;
