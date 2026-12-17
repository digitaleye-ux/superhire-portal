import React from "react";
import { ChevronDownIcon, ChevronUpIcon } from "@/components/shared/Icon";
import type {
  TableAlign,
  TableColumn,
  TableDensity,
  TableProps,
  TableVariant,
} from "./Table.types";
import s from "./Table.module.css";

const ALIGN_CLASS_MAP: Record<TableAlign, string> = {
  left: s.alignLeft,
  center: s.alignCenter,
  right: s.alignRight,
};

const DENSITY_CLASS_MAP: Record<TableDensity, string> = {
  compact: s.densityCompact,
  default: s.densityDefault,
  comfortable: s.densityComfortable,
};

const VARIANT_CLASS_MAP: Record<TableVariant, string> = {
  default: "",
  subtle: s.variantSubtle,
  bordered: s.variantBordered,
};

export function Table<T>({
  columns,
  data,
  getRowKey,
  onRowClick,
  selectedRowKey,
  expandedRowKey,
  renderExpandedRow,
  variant = "default",
  embedded = false,
  density = "default",
  stickyHeader = true,
  showHeader = true,
  minWidth,
  sortKey,
  sortDirection,
  onSort,
  loading = false,
  loadingRows = 5,
  emptyState,
  ariaLabel,
  className = "",
}: TableProps<T>) {
  const containerClasses = [
    s.container,
    VARIANT_CLASS_MAP[variant],
    embedded ? s.embedded : "",
    DENSITY_CLASS_MAP[density],
    stickyHeader ? s.stickyHeader : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const resolveAlign = (col: TableColumn<T>): TableAlign => {
    if (col.align) return col.align;
    return col.numeric ? "right" : "left";
  };

  const handleRowKeyDown = (e: React.KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (!onRowClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <div className={containerClasses}>
      <div className={s.tableWrap}>
        <table
          className={s.table}
          aria-label={ariaLabel}
          style={minWidth ? { minWidth } : undefined}
        >
          <colgroup>
            {columns.map((col) => (
              <col
                key={col.key}
                style={col.width ? { width: col.width } : undefined}
              />
            ))}
          </colgroup>
          {showHeader && (
            <thead>
              <tr className={s.tr}>
                {columns.map((col) => {
                  const align = resolveAlign(col);
                  const isSorted = col.sortable && sortKey === col.key;
                  const thClasses = [
                    s.th,
                    "text-style-overline",
                    ALIGN_CLASS_MAP[align],
                    col.numeric ? s.numeric : "",
                    col.headerClassName ?? "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <th
                      key={col.key}
                      scope="col"
                      className={thClasses}
                      style={col.width ? { width: col.width } : undefined}
                      aria-sort={
                        isSorted
                          ? sortDirection === "asc"
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                    >
                      {col.sortable && onSort ? (
                        <button
                          type="button"
                          className={s.sortBtn}
                          onClick={() => onSort(col.key)}
                        >
                          <span>{col.header}</span>
                          {isSorted && sortDirection === "asc" ? (
                            <ChevronUpIcon
                              size="xs"
                              className={`${s.sortIcon} ${s.sortIconActive}`}
                            />
                          ) : (
                            <ChevronDownIcon
                              size="xs"
                              className={`${s.sortIcon} ${isSorted ? s.sortIconActive : ""}`}
                            />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
          )}

          <tbody className={s.tbody}>
            {loading ? (
              Array.from({ length: loadingRows }).map((_, rowIdx) => (
                <tr key={`skeleton-${rowIdx}`} className={s.tr}>
                  {columns.map((col) => {
                    const align = resolveAlign(col);
                    return (
                      <td
                        key={col.key}
                        className={`${s.td} ${ALIGN_CLASS_MAP[align]}`}
                      >
                        <span className={s.skeletonBar} aria-hidden="true" />
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr className={s.tr}>
                <td colSpan={columns.length} className={s.emptyCell}>
                  {emptyState ?? "No records found"}
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => {
                const key = getRowKey(row, rowIndex);
                const isSelected = selectedRowKey != null && selectedRowKey === key;
                const isExpanded =
                  Boolean(renderExpandedRow) &&
                  expandedRowKey != null &&
                  expandedRowKey === key;
                const isInteractive = Boolean(onRowClick);

                const rowClasses = [
                  s.tr,
                  isInteractive ? s.rowInteractive : "",
                  isSelected ? s.rowSelected : "",
                  isExpanded ? s.rowExpanded : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <React.Fragment key={key}>
                    <tr
                      className={rowClasses}
                      tabIndex={isInteractive ? 0 : undefined}
                      aria-selected={isInteractive && isSelected ? "true" : undefined}
                      aria-expanded={renderExpandedRow ? isExpanded : undefined}
                      onClick={isInteractive ? () => onRowClick!(row) : undefined}
                      onKeyDown={
                        isInteractive ? (e) => handleRowKeyDown(e, row) : undefined
                      }
                    >
                      {columns.map((col) => {
                        const align = resolveAlign(col);
                        const tdClasses = [
                          s.td,
                          "text-style-body-2",
                          ALIGN_CLASS_MAP[align],
                          col.numeric ? s.numeric : "",
                          col.cellClassName ?? "",
                        ]
                          .filter(Boolean)
                          .join(" ");

                        return (
                          <td key={col.key} className={tdClasses}>
                            {col.render(row, rowIndex)}
                          </td>
                        );
                      })}
                    </tr>
                    {isExpanded && renderExpandedRow && (
                      <tr className={s.expandedRow}>
                        <td colSpan={columns.length} className={s.expandedCell}>
                          <div className={s.expandedReveal}>
                            <div className={s.expandedInner}>
                              {renderExpandedRow(row, rowIndex)}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Table;
