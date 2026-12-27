import { forwardRef } from "react";
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircle2Icon,
  InfoIcon,
  XIcon,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import type { AlertProps, AlertVariant } from "./Alert.types";
import styles from "./Alert.module.css";

function getDefaultIcon(variant: AlertVariant) {
  switch (variant) {
    case "success":
      return <CheckCircle2Icon size="sm" />;
    case "warning":
      return <AlertTriangleIcon size="sm" />;
    case "danger":
      return <AlertCircleIcon size="sm" />;
    case "neutral":
    case "info":
    default:
      return <InfoIcon size="sm" />;
  }
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    variant = "info",
    size = "md",
    title,
    description,
    icon,
    action,
    dismissible = false,
    dismissLabel = "Dismiss alert",
    onDismiss,
    className,
    children,
    ...rest
  },
  ref
) {
  const isAssertive = variant === "danger" || variant === "warning";
  const resolvedIcon = icon === false ? null : icon ?? getDefaultIcon(variant);

  return (
    <div
      ref={ref}
      role={isAssertive ? "alert" : "status"}
      aria-live={isAssertive ? "assertive" : "polite"}
      className={[
        styles.alert,
        styles[variant],
        size === "sm" ? styles.sm : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {resolvedIcon && (
        <span className={styles.icon} aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <div className={styles.content}>
        {title && (
          <div className={`${styles.title} text-style-label-2`}>{title}</div>
        )}
        {description && (
          <div
            className={`${styles.description} ${
              size === "sm" ? "text-style-caption" : "text-style-body-2"
            }`}
          >
            {description}
          </div>
        )}
        {children}
      </div>
      {(action || dismissible) && (
        <div className={styles.actions}>
          {action}
          {dismissible && (
            <IconButton
              icon={<XIcon size="sm" />}
              ariaLabel={dismissLabel}
              size="xs"
              variant="ghost"
              onClick={onDismiss}
            />
          )}
        </div>
      )}
    </div>
  );
});

export default Alert;
