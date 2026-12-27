import { forwardRef, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { DrawerOverlayProps, DrawerProps, DrawerSectionProps } from "./Drawer.types";
import { useFocusTrap } from "../useFocusTrap";
import styles from "./Drawer.module.css";

const DrawerRoot = forwardRef<HTMLElement, DrawerProps>(function Drawer(
  { elevated = false, className, children, ...rest },
  ref
) {
  return (
    <aside
      ref={ref}
      className={[styles.drawer, elevated ? styles.elevated : "", className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </aside>
  );
});

const DrawerHeader = forwardRef<HTMLDivElement, DrawerSectionProps>(function DrawerHeader(
  { className, children, ...rest },
  ref
) {
  return (
    <header ref={ref} className={[styles.header, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </header>
  );
});

const DrawerBody = forwardRef<HTMLDivElement, DrawerSectionProps>(function DrawerBody(
  { className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={[styles.body, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </div>
  );
});

const DrawerFooter = forwardRef<HTMLDivElement, DrawerSectionProps>(function DrawerFooter(
  { className, children, ...rest },
  ref
) {
  return (
    <footer ref={ref} className={[styles.footer, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </footer>
  );
});

const DrawerOverlay = forwardRef<HTMLDivElement, DrawerOverlayProps>(function DrawerOverlay(
  { open, onClose, ariaLabel, ariaLabelledBy, className, children, ...rest },
  ref
) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(panelRef, open);

  const setRef = (node: HTMLDivElement | null) => {
    panelRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const content = (
    <div
      className={styles.overlayBackdrop}
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={setRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={-1}
        className={[styles.overlayPanel, className].filter(Boolean).join(" ")}
        onClick={(event) => event.stopPropagation()}
        {...rest}
      >
        {children}
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(content, document.body) : content;
});

export const Drawer = Object.assign(DrawerRoot, {
  Header: DrawerHeader,
  Body: DrawerBody,
  Footer: DrawerFooter,
  Overlay: DrawerOverlay,
});

export default Drawer;
