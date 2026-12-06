import { forwardRef } from "react";
import type { EmptyStateProps } from "./EmptyState.types";
import styles from "./EmptyState.module.css";

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { icon, title, description, action, size = "md", className, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={[
        styles.root,
        size === "sm" ? styles.sm : styles.md,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {icon && (
        <div className={styles.iconWrap} aria-hidden="true">
          {icon}
        </div>
      )}
      <div className={styles.copy}>
        <p className={styles.title}>{title}</p>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
});

export default EmptyState;
