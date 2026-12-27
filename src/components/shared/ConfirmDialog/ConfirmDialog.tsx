import { useId } from "react";
import { AlertTriangleIcon } from "@/components/shared/Icon";
import { Button } from "@/components/shared/Button";
import { Modal } from "@/components/shared/Modal";
import type { ConfirmDialogProps } from "./ConfirmDialog.types";
import styles from "./ConfirmDialog.module.css";

export function ConfirmDialog({
  open,
  title,
  description,
  variant = "default",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loading = false,
  confirmDisabled = false,
  children,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  const isDanger = variant === "danger";

  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onCancel}
      size="sm"
      ariaLabelledBy={titleId}
      aria-describedby={descId}
      closeOnBackdropClick={!loading}
      closeOnEscape={!loading}
    >
      <Modal.Header>
        <div className={styles.headerRow}>
          {isDanger && (
            <span className={styles.iconBadge} aria-hidden="true">
              <AlertTriangleIcon size="md" />
            </span>
          )}
          <h2 id={titleId} className={`${styles.title} text-style-heading-4`}>
            {title}
          </h2>
        </div>
      </Modal.Header>
      <Modal.Body>
        <p id={descId} className={`${styles.description} text-style-body-2`}>
          {description}
        </p>
        {children && <div className={styles.extra}>{children}</div>}
      </Modal.Body>
      <Modal.Footer>
        <div className={styles.footerActions}>
          <Button
            variant="secondary"
            size="md"
            disabled={loading}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={isDanger ? "danger" : "primary"}
            size="md"
            loading={loading}
            disabled={confirmDisabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
}

export default ConfirmDialog;
