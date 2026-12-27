import type { Meta, StoryObj } from "@storybook/react-vite";
import { BriefcaseBusinessIcon, LayoutGridIcon } from "@/components/shared/Icon";
import { NavItem } from "./NavItem";

const meta: Meta<typeof NavItem> = {
  title: "Navigation/NavItem",
  component: NavItem,
};

export default meta;
type Story = StoryObj<typeof NavItem>;

export const States: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-2)" }}>
      <NavItem label="Overview" icon={LayoutGridIcon} active />
      <NavItem label="Jobs" icon={BriefcaseBusinessIcon} badge={4} />
      <NavItem label="Disabled" icon={BriefcaseBusinessIcon} disabled />
    </div>
  ),
};
