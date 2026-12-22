import { Dropdown } from "@/components/shared/Dropdown";
import { LinkButton } from "@/components/shared/LinkButton";
import {
  CANDIDATE_FILTER_OPTIONS,
  CANDIDATE_SORT_OPTIONS,
  type CandidateFilterState,
  type CandidateSortFilterBarProps,
} from "./CandidateSortFilterBar.types";
import styles from "@/components/recruiter/SortFilterBar/SortFilterBar.module.css";

/**
 * Candidate Sort & Filter bar — tailored specifically for the Track candidates page.
 * Provides multi-select filters for Status, Company, Experience, Notice Period, Expected CTC,
 * and Location, paired with single-select sorting by recency, candidate name, CTC, or commission.
 */
export function CandidateSortFilterBar({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  filterOptions,
  className,
}: CandidateSortFilterBarProps) {
  const activeFilterOptions = filterOptions ?? CANDIDATE_FILTER_OPTIONS;
  const activeFilterCount = activeFilterOptions.filter(
    ({ id }) => (filters[id]?.length ?? 0) > 0,
  ).length;

  const handleRemoveAll = () => {
    const next: CandidateFilterState = { ...filters };
    for (const { id } of activeFilterOptions) {
      next[id] = [];
    }
    onFiltersChange(next);
  };

  return (
    <div className={[styles.bar, className].filter(Boolean).join(" ")}>
      <div className={styles.filters}>
        {activeFilterOptions.map(({ id, label, options }) => (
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
        ))}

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
          label="Recently updated"
          options={CANDIDATE_SORT_OPTIONS}
          selected={sort ? [sort] : ["recent-update"]}
          onChange={(next) => onSortChange(next[0] ?? "recent-update")}
          multiple={false}
          singleShowsValue
          align="right"
        />
      </div>
    </div>
  );
}

export default CandidateSortFilterBar;
