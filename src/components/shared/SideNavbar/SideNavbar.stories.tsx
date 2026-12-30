import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { BriefcaseBusinessIcon, LayoutGridIcon, UsersRoundIcon } from "@/components/shared/Icon";
import { SideNavbar } from "./SideNavbar";
import logoAsset from "./assets/logo.svg";

const meta: Meta<typeof SideNavbar> = {
  title: "Core Components/Navigation/SideNavbar",
  component: SideNavbar,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof SideNavbar>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [activeId, setActiveId] = useState("overview");
    return (
      <div style={{ height: "540px", display: "flex" }}>
        <SideNavbar
          logo={logoAsset}
          logoLabel="SuperHire"
          activeId={activeId}
          onSelect={setActiveId}
          items={[
            { id: "overview", label: "Overview", icon: LayoutGridIcon },
            { id: "jobs", label: "Jobs", icon: BriefcaseBusinessIcon },
            { id: "team", label: "Team", icon: UsersRoundIcon },
          ]}
        />
        <div style={{ flex: 1, padding: "var(--space-6)", color: "var(--color-fg-secondary)" }}>
          Active section: <strong style={{ color: "var(--color-fg-primary)" }}>{activeId}</strong>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Jobs" }));
    await expect(canvas.getByText("Active section:").parentElement).toHaveTextContent("Active section: jobs");
    await userEvent.click(canvas.getByRole("button", { name: "Team" }));
    await expect(canvas.getByText("Active section:").parentElement).toHaveTextContent("Active section: team");
  },
};
