import type { Meta, StoryObj } from "@storybook/react-vite";
import { Divider } from "./Divider";

const meta: Meta<typeof Divider> = {
  title: "Core Components/Containers/Divider",
  component: Divider,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Divider>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)", width: "360px" }}>
      <Divider tone="subtle" />
      <Divider tone="default" />
      <Divider tone="strong" label="OR" />
    </div>
  ),
};
