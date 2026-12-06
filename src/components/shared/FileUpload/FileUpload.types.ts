export interface FileUploadProps {
  id?: string;
  label?: string;
  showLabel?: boolean;
  value: File | null;
  onChange: (file: File | null) => void;
  onBlur?: () => void;
  accept?: string;
  title?: string;
  description?: string;
  error?: string;
  busy?: boolean;
  busyLabel?: string;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}
