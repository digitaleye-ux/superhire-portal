import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumb } from "./Breadcrumb";

const meta: Meta<typeof Breadcrumb> = {
  title: "Navigation/Breadcrumb",
  component: Breadcrumb,
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const Default: Story = {
  args: {
    items: [
      { id: "jobs", label: "Jobs", href: "#jobs" },
      { id: "fe", label: "Senior Frontend Engineer", href: "#fe" },
      { id: "candidates", label: "Candidates" },
    ],
  },
};

export const Collapsed: Story = {
  args: {
    maxItems: 4,
    items: [
      { id: "1", label: "Home", href: "#" },
      { id: "2", label: "Employer", href: "#" },
      { id: "3", label: "Engineering", href: "#" },
      { id: "4", label: "Frontend", href: "#" },
      { id: "5", label: "Candidates" },
    ],
  },
};
