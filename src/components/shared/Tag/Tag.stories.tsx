import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "./Tag";

const meta: Meta<typeof Tag> = {
  title: "Display/Tag",
  component: Tag,
};

export default meta;
type Story = StoryObj<typeof Tag>;

export const Default: Story = {
  args: { variant: "neutral", children: "TypeScript" },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
      <Tag variant="neutral">React</Tag>
      <Tag variant="brand">Full-time</Tag>
      <Tag variant="info">Remote</Tag>
      <Tag variant="success">10% TDS</Tag>
      <Tag variant="warning">Notice 30d</Tag>
      <Tag variant="danger" onRemove={() => {}} removeAriaLabel="Remove tag">Urgent</Tag>
    </div>
  ),
};
