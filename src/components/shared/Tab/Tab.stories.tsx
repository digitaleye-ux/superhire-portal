import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tab, TabList } from "./Tab";

const meta: Meta<typeof Tab> = {
  title: "Core Components/Navigation/Tab",
  component: Tab,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Tab>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [tab, setTab] = useState("details");
    return (
      <TabList
        ariaLabel="Job sections"
        style={{
          display: "flex",
          gap: "var(--space-4)",
          borderBottom: "var(--border-width-thin) solid var(--color-border-default)",
        }}
      >
        <Tab label="Details" active={tab === "details"} onClick={() => setTab("details")} />
        <Tab label="Candidates" count={18} active={tab === "candidates"} onClick={() => setTab("candidates")} />
        <Tab label="Settings" disabled />
      </TabList>
    );
  },
};
