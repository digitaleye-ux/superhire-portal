import { FilterSortBar } from "@/components/shared/FilterSortBar";
import {
  FILTER_OPTIONS,
  SORT_OPTIONS,
  type SortFilterBarProps,
} from "./SortFilterBar.types";

/**
 * Sort & filter bar for jobs — Figma node 438:5270. A row of filter dropdowns
 * on the left (commission is single-select) and a single-select sort dropdown on
 * the right. Controlled: owns no state, lifts selections via callbacks.
 *
 * Thin preset over the generic {@link FilterSortBar}.
 */
export function SortFilterBar({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  filterOptions,
  className,
}: SortFilterBarProps) {
  return (
    <FilterSortBar
      config={filterOptions ?? FILTER_OPTIONS}
      filters={filters}
      onFiltersChange={onFiltersChange}
      sort={sort}
      onSortChange={onSortChange}
      sortOptions={SORT_OPTIONS}
      sortLabel="Recommended"
      className={className}
    />
  );
}

export default SortFilterBar;
