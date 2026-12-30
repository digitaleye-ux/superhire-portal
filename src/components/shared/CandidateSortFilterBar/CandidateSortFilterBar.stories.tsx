import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CandidateSortFilterBar } from "./CandidateSortFilterBar";
import type { CandidateFilterState } from "./CandidateSortFilterBar.types";

const meta: Meta<typeof CandidateSortFilterBar> = {
  title: "Domain Patterns/CandidateSortFilterBar",
  component: CandidateSortFilterBar,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof CandidateSortFilterBar>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

function InteractiveBar({ initial }: { initial: CandidateFilterState }) {
  const [filters, setFilters] = useState<CandidateFilterState>(initial);
  const [sort, setSort] = useState("recent-update");
  return <CandidateSortFilterBar filters={filters} onFiltersChange={setFilters} sort={sort} onSortChange={setSort} />;
}

/** Default and active CandidateSortFilterBar states in one view. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <InteractiveBar initial={{ status: [], company: [] }} />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Active filters</div>
        <InteractiveBar initial={{ status: ["interview", "offered"], company: ["Stripe"] }} />
      </div>
    </div>
  ),
};
