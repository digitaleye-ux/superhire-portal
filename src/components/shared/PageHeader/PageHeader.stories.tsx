import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { PlusIcon } from "@/components/shared/Icon";
import { PageHeader } from "./PageHeader";

const meta: Meta<typeof PageHeader> = {
  title: "Components/Layout/PageHeader",
  component: PageHeader,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  name: "Default",
  args: {
    title: "Explore roles",
    search: { placeholder: "Search roles, skills..." },
    actions: <Button leadingIcon={<PlusIcon size="sm" />}>Post job</Button>,
  },
};
