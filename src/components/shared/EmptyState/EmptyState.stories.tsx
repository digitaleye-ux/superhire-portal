import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { BriefcaseBusinessIcon } from "@/components/shared/Icon";
import { EmptyState } from "./EmptyState";

const meta: Meta<typeof EmptyState> = {
  title: "Core Components/Containers/EmptyState",
  component: EmptyState,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  args: {
    icon: <BriefcaseBusinessIcon size="md" />,
    title: "No claimed roles yet",
    description: "Claim roles from Explore to start submitting candidates.",
    action: <Button size="sm">Explore open roles</Button>,
  },
};
