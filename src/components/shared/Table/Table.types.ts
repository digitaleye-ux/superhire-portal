import type { ReactNode } from "react";

export type TableAlign = "left" | "center" | "right";
export type TableDensity = "compact" | "default" | "comfortable";
export type TableVariant = "default" | "subtle" | "bordered";
export type TableSortDirection = "asc" | "desc";

export interface TableColumn<T> {
  /** Unique column identifier */
  key: string;
  /** Column header label or node */
  header: ReactNode;
  /** Cell horizontal alignment (defaults to "right" when numeric=true, otherwise "left") */
  align?: TableAlign;
  /** CSS width for fixed-layout columns (e.g. "36%", "140px") */
  width?: string;
  /** Enables tabular-nums and defaults alignment to right */
  numeric?: boolean;
  /** Marks column as sortable (triggers onSort when header is clicked) */
  sortable?: boolean;
  /** Cell renderer */
  render: (row: T, index: number) => ReactNode;
  /** Optional custom header class */
  headerClassName?: string;
  /** Optional custom cell class */
  cellClassName?: string;
}

export interface TableProps<T> {
  /** Column definitions */
  columns: TableColumn<T>[];
  /** Array of row data items */
  data: T[];
  /** Unique row key extractor */
  getRowKey: (row: T, index: number) => string | number;
  /** Optional click handler making rows interactive and keyboard-accessible */
  onRowClick?: (row: T) => void;
  /** Controlled selected row key */
  selectedRowKey?: string | number | null;
  /** Controlled expanded row key (accordion mode) */
  expandedRowKey?: string | number | null;
  /** Expanded content renderer spanning the full row width */
  renderExpandedRow?: (row: T, index: number) => ReactNode;
  /** Visual surface variant (default: "default") */
  variant?: TableVariant;
  /** Removes outer card border & radius when embedded inside another surface card */
  embedded?: boolean;
  /** Vertical row padding density (default: "default") */
  density?: TableDensity;
  /** Sticky table header (default: true) */
  stickyHeader?: boolean;
  /** Whether to render the table header row (default: true) */
  showHeader?: boolean;
  /** Minimum table width before horizontal scroll kicks in */
  minWidth?: string;
  /** Current active sort column key */
  sortKey?: string;
  /** Current sort direction */
  sortDirection?: TableSortDirection;
  /** Sort callback fired when a sortable column header is clicked */
  onSort?: (key: string) => void;
  /** Loading skeleton state */
  loading?: boolean;
  /** Number of skeleton rows to render while loading (default: 5) */
  loadingRows?: number;
  /** Custom empty state rendered when data is empty and not loading */
  emptyState?: ReactNode;
  /** Accessible table label */
  ariaLabel?: string;
  /** Additional className on the outer container */
  className?: string;
}
