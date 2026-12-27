import { forwardRef } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/shared/Icon";
import { Dropdown } from "@/components/shared/Dropdown";
import type { PaginationProps } from "./Pagination.types";
import styles from "./Pagination.module.css";

function getPageRange(
  current: number,
  total: number,
  siblingCount: number
): Array<number | "ellipsis"> {
  const totalSlots = siblingCount * 2 + 5;
  if (total <= totalSlots) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, total);
  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < total - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis", total];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + 2 * siblingCount;
    const rightRange = Array.from(
      { length: rightCount },
      (_, i) => total - rightCount + 1 + i
    );
    return [1, "ellipsis", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, i) => leftSibling + i
  );
  return [1, "ellipsis", ...middleRange, "ellipsis", total];
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    page,
    pageSize,
    totalItems,
    pageSizeOptions,
    siblingCount = 1,
    compact = false,
    disabled = false,
    onPageChange,
    onPageSizeChange,
    className,
    ...rest
  },
  ref
) {
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize)));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(totalItems, current * pageSize);
  const pages = getPageRange(current, totalPages, siblingCount);

  return (
    <nav
      ref={ref}
      aria-label="Pagination"
      className={[styles.nav, compact ? styles.compact : "", className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <div className={`${styles.summary} text-style-caption`} aria-live="polite">
        {start}–{end} of {totalItems}
      </div>

      <div className={styles.controls}>
        {pageSizeOptions && pageSizeOptions.length > 0 && onPageSizeChange && (
          <Dropdown
            variant="form"
            size="sm"
            label="Rows per page"
            multiple={false}
            singleShowsValue
            selected={[String(pageSize)]}
            disabled={disabled}
            options={pageSizeOptions.map((n) => ({
              value: String(n),
              label: `${n} / page`,
            }))}
            onChange={(next) => {
              const parsed = Number(next[0]);
              if (Number.isFinite(parsed) && parsed > 0) {
                onPageSizeChange(parsed);
              }
            }}
          />
        )}

        <button
          type="button"
          className={styles.button}
          aria-label="Previous page"
          disabled={disabled || current <= 1}
          onClick={() => onPageChange(current - 1)}
        >
          <ChevronLeftIcon size="sm" />
        </button>

        <div className={styles.pageList}>
          {pages.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className={`${styles.ellipsis} text-style-caption`}
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                aria-current={entry === current ? "page" : undefined}
                disabled={disabled}
                className={[
                  styles.button,
                  "text-style-label-2",
                  entry === current ? styles.active : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => onPageChange(entry)}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <span className={`${styles.mobileLabel} text-style-caption`}>
          Page {current} of {totalPages}
        </span>

        <button
          type="button"
          className={styles.button}
          aria-label="Next page"
          disabled={disabled || current >= totalPages}
          onClick={() => onPageChange(current + 1)}
        >
          <ChevronRightIcon size="sm" />
        </button>
      </div>
    </nav>
  );
});

export default Pagination;
