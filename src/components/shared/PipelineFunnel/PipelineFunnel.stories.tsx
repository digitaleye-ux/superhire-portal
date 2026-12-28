import type { Meta, StoryObj } from "@storybook/react-vite";
import { PipelineFunnel } from "./PipelineFunnel";

const meta: Meta<typeof PipelineFunnel> = {
  title: "Components/Data Display/PipelineFunnel",
  component: PipelineFunnel,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof PipelineFunnel>;

export const Default: Story = {
  name: "Default",
  args: {
    layout: "grid",
    stages: [
      { id: "submitted", label: "Submitted", count: 48 },
      { id: "review", label: "In review", count: 24 },
      { id: "interview", label: "Interview", count: 11 },
      { id: "joined", label: "Joined", count: 4 },
    ],
    footerItems: [
      { count: 11, label: "active in pipeline" },
      { count: 3, label: "on hold" },
    ],
  },
};
