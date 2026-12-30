import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SortFilterBar } from "./SortFilterBar";
import type { FilterState } from "./SortFilterBar.types";

const meta: Meta<typeof SortFilterBar> = {
  title: "Domain Patterns/SortFilterBar",
  component: SortFilterBar,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof SortFilterBar>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

function InteractiveBar({ initial }: { initial: FilterState }) {
  const [filters, setFilters] = useState<FilterState>(initial);
  const [sort, setSort] = useState("recommended");
  return <SortFilterBar filters={filters} onFiltersChange={setFilters} sort={sort} onSortChange={setSort} />;
}

/** Default and active SortFilterBar states in one view. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <InteractiveBar initial={{ commission: [], experience: [], location: [] }} />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Active filters</div>
        <InteractiveBar initial={{ commission: ["closure"], experience: ["3-5"], location: ["bengaluru", "remote"] }} />
      </div>
    </div>
  ),
};
