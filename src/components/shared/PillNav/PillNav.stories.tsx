import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillNav } from "./PillNav";

const meta: Meta<typeof PillNav> = {
  title: "Components/Navigation/PillNav",
  component: PillNav,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof PillNav>;

export const Default: Story = {
  name: "Default",
  render: () => {
    const [activeId, setActiveId] = useState("summary");
    return (
      <PillNav
        activeId={activeId}
        onSelect={setActiveId}
        ariaLabel="Candidate sections"
        items={[
          { id: "summary", label: "Summary" },
          { id: "experience", label: "Experience", badge: 4 },
          { id: "skills", label: "Skills" },
          { id: "education", label: "Education" },
        ]}
      />
    );
  },
};
