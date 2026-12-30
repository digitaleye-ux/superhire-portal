import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PillNav } from "./PillNav";

const meta: Meta<typeof PillNav> = {
  title: "Core Components/Navigation/PillNav",
  component: PillNav,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof PillNav>;

export const Default: Story = {
  tags: ["!dev"],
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const expBtn = canvas.getByRole("button", { name: /Experience/i });
    await userEvent.click(expBtn);
    await expect(expBtn).toHaveAttribute("aria-current", "location");
    const skillsBtn = canvas.getByRole("button", { name: "Skills" });
    await userEvent.click(skillsBtn);
    await expect(skillsBtn).toHaveAttribute("aria-current", "location");
  },
};
