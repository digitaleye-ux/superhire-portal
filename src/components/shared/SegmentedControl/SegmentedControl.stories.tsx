import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SegmentedControl } from "./SegmentedControl";

const meta: Meta<typeof SegmentedControl> = {
  title: "Navigation/SegmentedControl",
  component: SegmentedControl,
};

export default meta;
type Story = StoryObj<typeof SegmentedControl>;

export const Interactive: Story = {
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
};
