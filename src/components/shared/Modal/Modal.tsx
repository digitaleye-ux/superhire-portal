import { forwardRef, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { ModalProps, ModalSectionProps } from "./Modal.types";
import { useFocusTrap } from "../useFocusTrap";
import styles from "./Modal.module.css";

const ModalRoot = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  {
    open,
    onClose,
    size = "sm",
    ariaLabel,
    ariaLabelledBy,
    closeOnBackdropClick = true,
    closeOnEscape = true,
    className,
    children,
    ...rest
  },
  ref
) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(dialogRef, open);

  const setRef = (node: HTMLDivElement | null) => {
    dialogRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, closeOnEscape, onClose]);

  if (!open) return null;

  const content = (
    <div
      className={styles.backdrop}
      role="presentation"
      onClick={closeOnBackdropClick ? onClose : undefined}
    >
      <div
        ref={setRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={-1}
        className={[styles.dialog, styles[size], className]
          .filter(Boolean)
          .join(" ")}
        onClick={(event) => event.stopPropagation()}
        {...rest}
      >
        {children}
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(content, document.body) : content;
});

const ModalHeader = forwardRef<HTMLDivElement, ModalSectionProps>(
  function ModalHeader({ className, children, ...rest }, ref) {
    return (
      <header
        ref={ref}
        className={[styles.header, className].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </header>
    );
  }
);

const ModalBody = forwardRef<HTMLDivElement, ModalSectionProps>(
  function ModalBody({ className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={[styles.body, className].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

const ModalFooter = forwardRef<HTMLDivElement, ModalSectionProps>(
  function ModalFooter({ className, children, ...rest }, ref) {
    return (
      <footer
        ref={ref}
        className={[styles.footer, className].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </footer>
    );
  }
);

export const Modal = Object.assign(ModalRoot, {
  Header: ModalHeader,
  Body: ModalBody,
  Footer: ModalFooter,
});

export default Modal;
