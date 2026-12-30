import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "./Tag";

const meta: Meta<typeof Tag> = {
  title: "Core Components/Data & Status/Tag",
  component: Tag,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Tag>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Every Tag form in one view: the default tag and the full semantic variant set with a removable example. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
          <Tag variant="neutral">TypeScript</Tag>
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Semantic variants</div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
          <Tag variant="neutral">React</Tag>
          <Tag variant="brand">Full-time</Tag>
          <Tag variant="info">Remote</Tag>
          <Tag variant="success">10% TDS</Tag>
          <Tag variant="warning">Notice 30d</Tag>
          <Tag variant="danger" onRemove={() => {}} removeAriaLabel="Remove tag">Urgent</Tag>
        </div>
      </div>
    </div>
  ),
};
