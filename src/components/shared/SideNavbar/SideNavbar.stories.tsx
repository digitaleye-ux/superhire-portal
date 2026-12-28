import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BriefcaseBusinessIcon, LayoutGridIcon, UsersRoundIcon } from "@/components/shared/Icon";
import { SideNavbar } from "./SideNavbar";
import logoAsset from "./assets/logo.svg";

const meta: Meta<typeof SideNavbar> = {
  title: "Components/Layout/SideNavbar",
  component: SideNavbar,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof SideNavbar>;

export const Default: Story = {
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
};
