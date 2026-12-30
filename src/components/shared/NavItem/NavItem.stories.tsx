import type { Meta, StoryObj } from "@storybook/react-vite";
import { BriefcaseBusinessIcon, LayoutGridIcon } from "@/components/shared/Icon";
import { NavItem } from "./NavItem";

const meta: Meta<typeof NavItem> = {
  title: "Core Components/Navigation/NavItem",
  component: NavItem,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof NavItem>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-2)" }}>
      <NavItem label="Overview" icon={LayoutGridIcon} active />
      <NavItem label="Jobs" icon={BriefcaseBusinessIcon} badge={4} />
      <NavItem label="Disabled" icon={BriefcaseBusinessIcon} disabled />
    </div>
  ),
};
