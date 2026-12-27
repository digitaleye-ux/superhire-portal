import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./Checkbox";

const meta: Meta<typeof Checkbox> = {
  title: "Forms/Checkbox",
  component: Checkbox,
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const States: Story = {
  render: () => {
    const [checked, setChecked] = useState(true);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        <Checkbox label="Include remote roles" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
        <Checkbox label="Unchecked option" />
        <Checkbox label="Disabled checked" checked disabled onChange={() => {}} />
        <Checkbox label="Disabled unchecked" disabled />
      </div>
    );
  },
};
