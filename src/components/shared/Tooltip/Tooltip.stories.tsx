import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/shared/Button";
import { Tooltip } from "./Tooltip";

const meta: Meta<typeof Tooltip> = {
  title: "Core Components/Overlays/Tooltip",
  component: Tooltip,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-6)", padding: "var(--space-8)" }}>
      <Tooltip content="Dark informational tooltip" variant="dark" open>
        <Button variant="secondary" size="sm">Dark</Button>
      </Tooltip>
      <Tooltip content="Light tooltip variant" variant="light" placement="bottom" open>
        <Button variant="secondary" size="sm">Light</Button>
      </Tooltip>
      <Tooltip content="Interactive hover tooltip" variant="dark">
        <Button variant="secondary" size="sm">Hover me</Button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Hover me" });
    await userEvent.hover(trigger);
    await expect(await body.findByText("Interactive hover tooltip")).toBeInTheDocument();
    await userEvent.unhover(trigger);
  },
};
