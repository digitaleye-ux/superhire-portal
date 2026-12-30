import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarChart } from "./BarChart";

const meta: Meta<typeof BarChart> = {
  title: "Core Components/Data & Status/BarChart",
  component: BarChart,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof BarChart>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  args: {
    maxValue: 100,
    yAxisTicks: [0, 25, 50, 75, 100],
    srCaption: "Monthly submissions",
    items: [
      { key: "jan", label: "January", shortLabel: "Jan", value: 42 },
      { key: "feb", label: "February", shortLabel: "Feb", value: 68 },
      { key: "mar", label: "March", shortLabel: "Mar", value: 84 },
      { key: "apr", label: "April", shortLabel: "Apr", value: 55 },
    ],
  },
};
