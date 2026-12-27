import type { Meta, StoryObj } from "@storybook/react-vite";
import { MoreVerticalIcon, PlusIcon, XIcon } from "@/components/shared/Icon";
import { IconButton } from "./IconButton";

const meta: Meta<typeof IconButton> = {
  title: "Actions/IconButton",
  component: IconButton,
};

export default meta;
type Story = StoryObj<typeof IconButton>;

export const Default: Story = {
  args: {
    ariaLabel: "More options",
    icon: <MoreVerticalIcon size="sm" />,
    variant: "bordered",
    size: "sm",
  },
};

export const AllVariantsAndSizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
      <IconButton ariaLabel="Close" icon={<XIcon size="xs" />} size="xs" variant="default" />
      <IconButton ariaLabel="Add" icon={<PlusIcon size="sm" />} size="sm" variant="bordered" />
      <IconButton ariaLabel="More" icon={<MoreVerticalIcon size="md" />} size="md" variant="ghost" />
      <IconButton ariaLabel="Active" icon={<MoreVerticalIcon size="md" />} size="lg" variant="bordered" active />
      <IconButton ariaLabel="Disabled" icon={<XIcon size="sm" />} size="sm" disabled />
    </div>
  ),
};
