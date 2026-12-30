import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "./Textarea";

const meta: Meta<typeof Textarea> = {
  title: "Core Components/Forms/Textarea",
  component: Textarea,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [val, setVal] = useState("Strong React and TypeScript background with design systems experience.");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "400px" }}>
        <Textarea label="Candidate summary" value={val} onChange={(e) => setVal(e.target.value)} maxLength={200} showCount />
        <Textarea label="Rejection note" optional error="Please add a brief reason before closing." />
        <Textarea label="Locked notes" defaultValue="Read-only historical note." disabled />
      </div>
    );
  },
};
