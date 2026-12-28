import { Dropdown } from "@/components/shared/Dropdown";
import { LinkButton } from "@/components/shared/LinkButton";
import type { FilterSelections, FilterSortBarProps } from "./FilterSortBar.types";
// Shares the same visual shell as the original bars.
import styles from "@/components/shared/SortFilterBar/SortFilterBar.module.css";

/**
 * FilterSortBar — a config-driven row of multi/single-select filter dropdowns on
 * the left and a single-select sort dropdown on the right. Controlled: owns no
 * state and lifts every change via callbacks.
 *
 * Supply a `config` array describing the filter groups and a `sortOptions` list.
 * The domain presets `JOB_FILTERS` / `CANDIDATE_FILTERS` (and the matching sort
 * option sets) are exported from the former `SortFilterBar` /
 * `CandidateSortFilterBar` modules.
 */
export function FilterSortBar<K extends string = string>({
  config,
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  sortOptions,
  sortLabel,
  sortFallback = "",
  className,
}: FilterSortBarProps<K>) {
  const activeFilterCount = config.filter(
    ({ id }) => (filters[id]?.length ?? 0) > 0,
  ).length;

  const handleRemoveAll = () => {
    const next = { ...filters } as FilterSelections<K>;
    for (const { id } of config) {
      next[id] = [];
    }
    onFiltersChange(next);
  };

  const resolvedSortLabel = sortLabel ?? sortOptions[0]?.label ?? "Sort";

  return (
    <div className={[styles.bar, className].filter(Boolean).join(" ")}>
      <div className={styles.filters}>
        {config.map(({ id, label, options, multiple = true }) =>
          multiple ? (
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
          ) : (
            <Dropdown
              key={id}
              variant="filter"
              size="sm"
              label={label}
              options={options}
              selected={filters[id]}
              onChange={(next) => onFiltersChange({ ...filters, [id]: next })}
              multiple={false}
              singleShowsValue
              allowDeselect
            />
          ),
        )}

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
          label={resolvedSortLabel}
          options={sortOptions}
          selected={sort ? [sort] : sortFallback ? [sortFallback] : []}
          onChange={(next) => onSortChange(next[0] ?? sortFallback)}
          multiple={false}
          singleShowsValue
          align="right"
        />
      </div>
    </div>
  );
}

export default FilterSortBar;
