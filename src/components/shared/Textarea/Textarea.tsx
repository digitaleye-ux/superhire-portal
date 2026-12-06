import { forwardRef, useId } from "react";
import type { TextareaProps } from "./Textarea.types";
import styles from "./Textarea.module.css";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id: explicitId,
    label,
    showLabel = Boolean(label),
    optional,
    labelAction,
    hint,
    error,
    showCount = false,
    maxLength,
    value,
    className,
    rows = 4,
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const textareaId = explicitId ?? `textarea-${generatedId}`;
  const msgId = `${textareaId}-msg`;
  const hasMsg = Boolean(error || hint || (showCount && maxLength !== undefined));
  const currentLength = typeof value === "string" ? value.length : 0;

  return (
    <div className={[styles.root, className].filter(Boolean).join(" ")}>
      {showLabel && label && (
        <div className={styles.labelRow}>
          <label htmlFor={textareaId} className={styles.label}>
            {label}
            {optional && <span className={styles.optional}> · Optional</span>}
          </label>
          {labelAction}
        </div>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        className={styles.textarea}
        aria-invalid={error ? true : undefined}
        aria-describedby={hasMsg ? msgId : undefined}
        {...rest}
      />
      {hasMsg && (
        <div id={msgId} className={styles.footer} aria-live="polite">
          <span className={error ? styles.error : styles.hint}>
            {error ?? hint ?? ""}
          </span>
          {showCount && maxLength !== undefined && (
            <span className={styles.counter}>
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
});

export default Textarea;
