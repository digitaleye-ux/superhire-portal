import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/shared/Button";
import { PlusIcon } from "@/components/shared/Icon";
import { PageHeader } from "./PageHeader";

const meta: Meta<typeof PageHeader> = {
  title: "Core Components/Navigation/PageHeader",
  component: PageHeader,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  args: {
    title: "Explore roles",
    search: { placeholder: "Search roles, skills..." },
    actions: <Button leadingIcon={<PlusIcon size="sm" />}>Post job</Button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("searchbox");
    await userEvent.type(input, "React");
    await expect(input).toHaveValue("React");
  },
};
