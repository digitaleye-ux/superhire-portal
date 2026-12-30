import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "./Switch";

const meta: Meta<typeof Switch> = {
  title: "Core Components/Forms/Switch",
  component: Switch,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Switch>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [on, setOn] = useState(true);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "320px" }}>
        <Switch checked={on} onCheckedChange={setOn} label="Email notifications" description="Receive updates on shortlisted candidates." />
        <Switch checked={!on} onCheckedChange={() => setOn((v) => !v)} size="sm" label="Compact toggle" />
        <Switch checked={false} onCheckedChange={() => {}} label="Disabled toggle" disabled />
      </div>
    );
  },
};
