import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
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
  title: "Components/Forms/FilterSortBar",
  component: FilterSortBar,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof FilterSortBar>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

function JobsBarDemo({
  initial,
  initialSort,
}: {
  initial: FilterState;
  initialSort: string;
}) {
  const [filters, setFilters] = useState<FilterState>(initial);
  const [sort, setSort] = useState(initialSort);
  return (
    <FilterSortBar
      config={FILTER_OPTIONS}
      filters={filters}
      onFiltersChange={setFilters}
      sort={sort}
      onSortChange={setSort}
      sortOptions={SORT_OPTIONS}
      sortLabel="Recommended"
    />
  );
}

function CandidatesBarDemo({
  initial,
  initialSort,
}: {
  initial: CandidateFilterState;
  initialSort: string;
}) {
  const [filters, setFilters] = useState<CandidateFilterState>(initial);
  const [sort, setSort] = useState(initialSort);
  return (
    <FilterSortBar
      config={CANDIDATE_FILTER_OPTIONS}
      filters={filters}
      onFiltersChange={setFilters}
      sort={sort}
      onSortChange={setSort}
      sortOptions={CANDIDATE_SORT_OPTIONS}
      sortLabel="Recently updated"
      sortFallback="recent-update"
    />
  );
}

/** Jobs preset config (single-select commission + multi-select experience/location): default and active. */
export const Jobs: Story = {
  name: "Jobs",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <JobsBarDemo
          initial={{ commission: [], experience: [], location: [] }}
          initialSort="recommended"
        />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Active filters</div>
        <JobsBarDemo
          initial={{
            commission: ["closure"],
            experience: ["3-5"],
            location: ["bengaluru", "remote"],
          }}
          initialSort="highest-commission"
        />
      </div>
    </div>
  ),
};

/** Candidates preset config (multi-select status and company): default and active. */
export const Candidates: Story = {
  name: "Candidates",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <CandidatesBarDemo
          initial={{ status: [], company: [] }}
          initialSort="recent-update"
        />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Active filters</div>
        <CandidatesBarDemo
          initial={{
            status: ["interview", "offered"],
            company: ["Google", "Stripe"],
          }}
          initialSort="commission-desc"
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const clearAll = canvas.getByRole("button", { name: "Clear all" });
    await expect(clearAll).toBeVisible();
    await userEvent.click(clearAll);
    await expect(canvas.queryByRole("button", { name: "Clear all" })).toBeNull();
  },
};
