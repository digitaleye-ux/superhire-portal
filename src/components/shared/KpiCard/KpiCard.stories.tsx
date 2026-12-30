import type { Meta, StoryObj } from "@storybook/react-vite";
import { KpiCard } from "./KpiCard";

const meta: Meta<typeof KpiCard> = {
  title: "Core Components/Data & Status/KpiCard",
  component: KpiCard,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof KpiCard>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(200px, 1fr))", gap: "var(--space-4)" }}>
      <KpiCard
        label="Active roles"
        value="11"
        subtext="7 of 11 reviewed"
        trend={{ value: "+12%", direction: "up", label: "vs last month" }}
      />
      <KpiCard
        label="Shortlist rate"
        value="64%"
        variant="brand"
        subtext="Above average"
        trend={{ value: "-2%", direction: "down" }}
      />
      <KpiCard label="Loading metric" value="0" loading />
    </div>
  ),
};
