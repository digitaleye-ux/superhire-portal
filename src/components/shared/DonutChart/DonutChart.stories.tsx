import type { Meta, StoryObj } from "@storybook/react-vite";
import { DonutChart } from "./DonutChart";

const meta: Meta<typeof DonutChart> = {
  title: "Display/DonutChart",
  component: DonutChart,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof DonutChart>;

export const Default: Story = {
  args: {
    title: "Submissions by status",
    totalLabel: "Total",
    data: [
      { label: "Shortlisted", value: 18 },
      { label: "Interview", value: 11 },
      { label: "Joined", value: 5 },
      { label: "On hold", value: 4 },
    ],
  },
};
