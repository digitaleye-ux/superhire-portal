import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { Popover } from "./Popover";

const meta: Meta<typeof Popover> = {
  title: "Feedback/Popover",
  component: Popover,
};

export default meta;
type Story = StoryObj<typeof Popover>;

export const Default: Story = {
  render: () => (
    <Popover
      ariaLabel="Quick filters"
      trigger={<Button variant="secondary">Open popover</Button>}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", minWidth: "220px" }}>
        <div className="text-style-label-2">Quick note</div>
        <p className="text-style-body-2" style={{ margin: 0, color: "var(--color-fg-secondary)" }}>
          Rendered via portal with focus trap, Escape dismissal, and viewport collision flipping.
        </p>
      </div>
    </Popover>
  ),
};
