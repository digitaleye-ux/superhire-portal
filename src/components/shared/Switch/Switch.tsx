import { forwardRef, useId } from "react";
import type { SwitchProps } from "./Switch.types";
import styles from "./Switch.module.css";

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    id: explicitId,
    checked,
    onCheckedChange,
    label,
    description,
    size = "md",
    disabled = false,
    className,
    type = "button",
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const switchId = explicitId ?? `switch-${generatedId}`;

  return (
    <div
      className={[styles.root, disabled ? styles.disabled : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        ref={ref}
        id={switchId}
        type={type}
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={[
          styles.track,
          size === "sm" ? styles.sm : styles.md,
          checked ? styles.checked : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={() => {
          if (!disabled) onCheckedChange(!checked);
        }}
        {...rest}
      >
        <span className={styles.thumb} aria-hidden="true" />
      </button>
      {(label || description) && (
        <div className={styles.textGroup}>
          {label && (
            <label htmlFor={switchId} className={styles.label}>
              {label}
            </label>
          )}
          {description && <span className={styles.description}>{description}</span>}
        </div>
      )}
    </div>
  );
});

export default Switch;
