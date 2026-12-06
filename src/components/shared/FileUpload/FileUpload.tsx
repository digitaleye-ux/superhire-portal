import { forwardRef, useId, useState } from "react";
import type { DragEvent } from "react";
import { FileIcon, UploadIcon, XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import type { FileUploadProps } from "./FileUpload.types";
import styles from "./FileUpload.module.css";

function formatFileSize(bytes: number): string {
  if (bytes > 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload(
  {
    id: explicitId,
    label,
    showLabel = Boolean(label),
    value,
    onChange,
    onBlur,
    accept = ".pdf,.doc,.docx",
    title = "Upload file",
    description = "PDF or Word · up to 5 MB · or drop it here",
    error,
    busy = false,
    busyLabel = "Reading file…",
    disabled = false,
    compact = false,
    className,
  },
  ref
) {
  const generatedId = useId();
  const inputId = explicitId ?? `file-upload-${generatedId}`;
  const msgId = `${inputId}-msg`;
  const [dragging, setDragging] = useState(false);

  const pick = (file?: File | null) => {
    if (disabled || !file) return;
    onChange(file);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) {
      pick(e.dataTransfer.files?.[0]);
    }
  };

  return (
    <div className={[styles.root, className].filter(Boolean).join(" ")}>
      {showLabel && label && <span className={styles.label}>{label}</span>}

      {value ? (
        <div
          className={styles.fileRow}
          data-invalid={error ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
        >
          <span className={styles.fileIcon} aria-hidden="true">
            <FileIcon size="sm" />
          </span>
          <span className={styles.fileMeta}>
            <span className={styles.fileName} title={value.name}>
              {value.name}
            </span>
            <span className={styles.fileSize}>
              {busy ? busyLabel : formatFileSize(value.size)}
            </span>
          </span>
          <IconButton
            icon={<XIcon size="xs" />}
            size="xs"
            variant="ghost"
            ariaLabel={`Remove ${value.name}`}
            disabled={disabled}
            onClick={() => onChange(null)}
          />
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={[styles.dropzone, compact ? styles.compact : ""].filter(Boolean).join(" ")}
          data-drag={dragging ? "" : undefined}
          data-invalid={error ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={ref}
            id={inputId}
            type="file"
            accept={accept}
            disabled={disabled}
            className={styles.srOnly}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? msgId : undefined}
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
            onBlur={onBlur}
          />
          <span className={styles.dropIcon} aria-hidden="true">
            <UploadIcon size={compact ? "sm" : "md"} />
          </span>
          <span className={styles.dropText}>
            <span className={styles.dropTitle}>{title}</span>
            <span className={styles.dropHelp}>{description}</span>
          </span>
        </label>
      )}

      {error && (
        <p id={msgId} className={styles.error} aria-live="polite">
          {error}
        </p>
      )}
    </div>
  );
});

export default FileUpload;
