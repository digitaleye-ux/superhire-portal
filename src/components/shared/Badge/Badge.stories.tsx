import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge";
import { PriorityBadge } from "./PriorityBadge";

const meta: Meta<typeof Badge> = {
  title: "Core Components/Data & Status/Badge",
  component: Badge,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Badge>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Every Badge form in one view: semantic variants, counters, and the Priority preset. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Semantic variants</div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="brand">Brand</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="success">Verified</Badge>
          <Badge variant="warning">Pending</Badge>
          <Badge variant="danger">Rejected</Badge>
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>With counter</div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
          <Badge variant="brand" count={3}>Employer review</Badge>
          <Badge variant="info" count={12}>In pipeline</Badge>
          <Badge variant="success" count={5}>Joined</Badge>
          <Badge variant="brand" count={9} />
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Priority badge</div>
        <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
          <PriorityBadge tooltip="Employer is hiring urgently for this role." />
          <PriorityBadge size="sm" tooltip="Employer is hiring urgently for this role." />
          <PriorityBadge />
        </div>
      </div>
    </div>
  ),
};
