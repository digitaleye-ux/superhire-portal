import { FilterSortBar } from "@/components/shared/FilterSortBar";
import {
  CANDIDATE_FILTER_OPTIONS,
  CANDIDATE_SORT_OPTIONS,
  type CandidateSortFilterBarProps,
} from "./CandidateSortFilterBar.types";

/**
 * Candidate sort & filter bar — tailored for the Track candidates page. Provides
 * multi-select filters (status, company, and any scoped overrides) paired with
 * single-select sorting.
 *
 * Thin preset over the generic {@link FilterSortBar}.
 */
export function CandidateSortFilterBar({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  filterOptions,
  className,
}: CandidateSortFilterBarProps) {
  return (
    <FilterSortBar
      config={filterOptions ?? CANDIDATE_FILTER_OPTIONS}
      filters={filters}
      onFiltersChange={onFiltersChange}
      sort={sort}
      onSortChange={onSortChange}
      sortOptions={CANDIDATE_SORT_OPTIONS}
      sortLabel="Recently updated"
      sortFallback="recent-update"
      className={className}
    />
  );
}

export default CandidateSortFilterBar;
