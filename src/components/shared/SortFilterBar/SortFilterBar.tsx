import { Dropdown } from "@/components/shared/Dropdown";
import { LinkButton } from "@/components/shared/LinkButton";
import {
  FILTER_OPTIONS,
  SORT_OPTIONS,
  type FilterState,
  type SortFilterBarProps,
} from "./SortFilterBar.types";
import styles from "./SortFilterBar.module.css";

/**
 * Sort & filter bar — Figma node 438:5270. A row of multi-select filter
 * dropdowns on the left and a single-select sort dropdown on the right.
 * Controlled: owns no state, lifts selections via callbacks.
 */
export function SortFilterBar({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  filterOptions,
  className,
}: SortFilterBarProps) {
  const activeFilterOptions = filterOptions ?? FILTER_OPTIONS;
  const activeFilterCount = activeFilterOptions.filter(
    ({ id }) => (filters[id]?.length ?? 0) > 0,
  ).length;

  const handleRemoveAll = () => {
    const next: FilterState = { ...filters };
    for (const { id } of activeFilterOptions) {
      next[id] = [];
    }
    onFiltersChange(next);
  };

  return (
    <div className={[styles.bar, className].filter(Boolean).join(" ")}>
      <div className={styles.filters}>
        {activeFilterOptions.map(({ id, label, options }) => {
          if (id === "commission") {
            return (
              <Dropdown
                key={id}
                variant="filter"
                size="sm"
                label={label}
                options={options}
                selected={filters.commission}
                onChange={(next) =>
                  onFiltersChange({ ...filters, commission: next })
                }
                multiple={false}
                singleShowsValue
                allowDeselect
              />
            );
          }

          return (
            <Dropdown
              key={id}
              variant="filter"
              size="sm"
              label={label}
              options={options}
              selected={filters[id]}
              onChange={(next) => onFiltersChange({ ...filters, [id]: next })}
              multiple
            />
          );
        })}

        {activeFilterCount >= 2 && (
          <div className={styles.removeAllGroup}>
            <span className={styles.removeAllDivider} aria-hidden="true" />
            <LinkButton
              variant="neutral"
              size="md"
              className={styles.removeAll}
              onClick={handleRemoveAll}
            >
              Clear all
            </LinkButton>
          </div>
        )}
      </div>

      <div className={styles.sort}>
        <Dropdown
          variant="filter"
          size="sm"
          label="Recommended"
          options={SORT_OPTIONS}
          selected={sort ? [sort] : []}
          onChange={(next) => onSortChange(next[0] ?? "")}
          multiple={false}
          singleShowsValue
          align="right"
        />
      </div>
    </div>
  );
}

export default SortFilterBar;
