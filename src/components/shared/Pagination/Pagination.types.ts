import type { HTMLAttributes } from "react";

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: number[];
  siblingCount?: number;
  compact?: boolean;
  disabled?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}
