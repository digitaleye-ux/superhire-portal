import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "./Avatar";

const meta: Meta<typeof Avatar> = {
  title: "Display/Avatar",
  component: Avatar,
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
      <Avatar name="Asha Rao" variant="brand" tone="subtle" />
      <Avatar name="Vikram Sen" variant="success" tone="solid" />
      <Avatar name="Meera Nair" variant="warning" tone="solid" />
      <Avatar name="Rohan Das" variant="danger" tone="solid" shape="rounded" />
      <Avatar name="Priya Iyer" variant="info" tone="subtle" size="sm" />
      <Avatar name="Kiran Joshi" variant="neutral" tone="solid" />
    </div>
  ),
};
