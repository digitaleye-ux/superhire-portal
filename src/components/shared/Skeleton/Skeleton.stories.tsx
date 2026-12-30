import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "./Skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "Core Components/Data & Status/Skeleton",
  component: Skeleton,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div
      aria-busy="true"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3)",
        width: "320px",
        padding: "var(--space-4)",
        border: "var(--border-width-thin) solid var(--color-border-default)",
        borderRadius: "var(--radius-lg)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
        <Skeleton variant="circle" width={40} height={40} />
        <Skeleton variant="text" width="60%" />
      </div>
      <Skeleton variant="text" lines={3} />
      <Skeleton variant="rect" height={80} />
    </div>
  ),
};
