import { Fragment, forwardRef, useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import type { ActionMenuProps } from "./ActionMenu.types";
import styles from "./ActionMenu.module.css";

export const ActionMenu = forwardRef<HTMLDivElement, ActionMenuProps>(function ActionMenu(
  {
    open,
    onOpenChange,
    items,
    align = "right",
    ariaLabel = "Actions",
    className,
    ...rest
  },
  ref
) {
  const internalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (internalRef.current && !internalRef.current.contains(target)) {
        onOpenChange(false);
      }
    };
    const handleKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onOpenChange(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const firstBtn = internalRef.current?.querySelector<HTMLButtonElement>(
      'button[role="menuitem"]:not(:disabled)'
    );
    firstBtn?.focus();
  }, [open]);

  if (!open) return null;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(
      internalRef.current?.querySelectorAll<HTMLButtonElement>(
        'button[role="menuitem"]:not(:disabled)'
      ) ?? []
    );
    if (buttons.length === 0) return;
    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      buttons[(currentIndex + 1) % buttons.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      buttons[(currentIndex - 1 + buttons.length) % buttons.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      buttons[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      buttons[buttons.length - 1]?.focus();
    }
  };

  return (
    <div
      ref={(node) => {
        internalRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      role="menu"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={[
        styles.menu,
        align === "left" ? styles.alignLeft : styles.alignRight,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {items.map((item) => (
        <Fragment key={item.id}>
          {item.dividerBefore && <div className={styles.divider} role="separator" />}
          <button
            type="button"
            role="menuitem"
            disabled={item.disabled}
            className={[
              styles.item,
              item.variant === "danger" ? styles.itemDanger : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={(e) => {
              e.stopPropagation();
              if (item.disabled) return;
              item.onSelect();
              onOpenChange(false);
            }}
          >
            {item.icon && (
              <span className={styles.icon} aria-hidden="true">
                {item.icon}
              </span>
            )}
            {item.subtitle ? (
              <span className={styles.labelGroup}>
                <span className={styles.label}>{item.label}</span>
                <span className={`${styles.subtitle} text-style-caption`}>
                  {item.subtitle}
                </span>
              </span>
            ) : (
              <span className={styles.label}>{item.label}</span>
            )}
          </button>
        </Fragment>
      ))}
    </div>
  );
});

export default ActionMenu;
