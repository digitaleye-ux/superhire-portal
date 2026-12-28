import type { DropdownOption } from "@/components/shared/Dropdown";

/** A filter-selection map: each filter id maps to an array of selected values. */
export type FilterSelections<K extends string = string> = Record<K, string[]>;

/** One filter group rendered as a dropdown in the bar. */
export interface FilterSortGroup<K extends string = string> {
  /** Filter id. Must match a key in the `filters` selection map. */
  id: K;
  /** Dropdown trigger label. */
  label: string;
  /** Selectable options. */
  options: DropdownOption[];
  /**
   * Whether the filter accepts multiple values. Defaults to `true`.
   * Set `false` for a single-select filter (shows the chosen value, allows deselect).
   */
  multiple?: boolean;
}

export interface FilterSortBarProps<K extends string = string> {
  /** Filter group config: the dropdowns to render, in order. */
  config: ReadonlyArray<FilterSortGroup<K>>;
  /** Current filter selections, keyed by filter id. */
  filters: FilterSelections<K>;
  /** Called with the full next selection state when any filter changes. */
  onFiltersChange: (next: FilterSelections<K>) => void;
  /** Current sort value (single-select). */
  sort: string;
  /** Called when the sort changes. */
  onSortChange: (value: string) => void;
  /** Sort options (single-select). */
  sortOptions: DropdownOption[];
  /** Fallback sort label shown when nothing is selected. Defaults to the first sort option's label. */
  sortLabel?: string;
  /** Value to emit when the sort is cleared. Defaults to "". */
  sortFallback?: string;
  className?: string;
}
