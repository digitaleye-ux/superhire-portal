import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { Tooltip } from "./Tooltip";

const meta: Meta<typeof Tooltip> = {
  title: "Feedback/Tooltip",
  component: Tooltip,
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Variants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-6)", padding: "var(--space-8)" }}>
      <Tooltip content="Dark informational tooltip" variant="dark" open>
        <Button variant="secondary" size="sm">Dark</Button>
      </Tooltip>
      <Tooltip content="Light tooltip variant" variant="light" placement="bottom" open>
        <Button variant="secondary" size="sm">Light</Button>
      </Tooltip>
    </div>
  ),
};
