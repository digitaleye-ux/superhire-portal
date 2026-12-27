import type { Meta, StoryObj } from "@storybook/react-vite";
import { Divider } from "./Divider";

const meta: Meta<typeof Divider> = {
  title: "Layout/Divider",
  component: Divider,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Divider>;

export const Variants: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)", width: "360px" }}>
      <Divider tone="subtle" />
      <Divider tone="default" />
      <Divider tone="strong" label="OR" />
    </div>
  ),
};
