import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./Spinner";

const meta: Meta<typeof Spinner> = {
  title: "Core Components/Data & Status/Spinner",
  component: Spinner,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Spinner>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-4)", alignItems: "center" }}>
      <Spinner size="xs" />
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
      <Spinner size="md" variant="neutral" />
    </div>
  ),
};
