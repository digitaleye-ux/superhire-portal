import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FilterSortBar } from "./FilterSortBar";
import {
  FILTER_OPTIONS,
  SORT_OPTIONS,
  type FilterState,
} from "@/components/shared/SortFilterBar/SortFilterBar.types";
import {
  CANDIDATE_FILTER_OPTIONS,
  CANDIDATE_SORT_OPTIONS,
  type CandidateFilterState,
} from "@/components/shared/CandidateSortFilterBar/CandidateSortFilterBar.types";

const meta: Meta<typeof FilterSortBar> = {
  title: "Domain Patterns/FilterSortBar",
  component: FilterSortBar,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof FilterSortBar>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

function JobsBarDemo({ initial, initialSort }: { initial: FilterState; initialSort: string }) {
  const [filters, setFilters] = useState<FilterState>(initial);
  const [sort, setSort] = useState(initialSort);
  return <FilterSortBar config={FILTER_OPTIONS} filters={filters} onFiltersChange={setFilters} sort={sort} onSortChange={setSort} sortOptions={SORT_OPTIONS} sortLabel="Recommended" />;
}

function CandidatesBarDemo({ initial, initialSort }: { initial: CandidateFilterState; initialSort: string }) {
  const [filters, setFilters] = useState<CandidateFilterState>(initial);
  const [sort, setSort] = useState(initialSort);
  return <FilterSortBar config={CANDIDATE_FILTER_OPTIONS} filters={filters} onFiltersChange={setFilters} sort={sort} onSortChange={setSort} sortOptions={CANDIDATE_SORT_OPTIONS} sortLabel="Recently updated" sortFallback="recent-update" />;
}

/** Jobs and candidates FilterSortBar configurations in one view. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Jobs · Default</div>
        <JobsBarDemo initial={{ commission: [], experience: [], location: [] }} initialSort="recommended" />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Candidates · Active filters</div>
        <CandidatesBarDemo initial={{ status: ["interview", "offered"], company: ["Google", "Stripe"] }} initialSort="commission-desc" />
      </div>
    </div>
  ),
};
