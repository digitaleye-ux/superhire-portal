import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { Tooltip } from "./Tooltip";

const meta: Meta<typeof Tooltip> = {
  title: "Components/Overlays/Tooltip",
  component: Tooltip,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
  name: "Default",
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
