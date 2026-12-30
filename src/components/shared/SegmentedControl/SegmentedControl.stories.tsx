import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SegmentedControl } from "./SegmentedControl";

const meta: Meta<typeof SegmentedControl> = {
  title: "Core Components/Navigation/SegmentedControl",
  component: SegmentedControl,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof SegmentedControl>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [value, setValue] = useState("all");
    return (
      <SegmentedControl
        ariaLabel="Filter status"
        value={value}
        onChange={setValue}
        options={[
          { value: "all", label: "All", count: 42 },
          { value: "active", label: "Active", count: 18 },
          { value: "earned", label: "Earned", count: 11 },
        ]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const activeTab = canvas.getByRole("radio", { name: /Active/i });
    await userEvent.click(activeTab);
    await expect(activeTab).toHaveAttribute("aria-checked", "true");
    const earnedTab = canvas.getByRole("radio", { name: /Earned/i });
    await userEvent.click(earnedTab);
    await expect(earnedTab).toHaveAttribute("aria-checked", "true");
  },
};
