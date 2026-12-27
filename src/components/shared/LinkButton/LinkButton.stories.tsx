import type { Meta, StoryObj } from "@storybook/react-vite";
import { LinkButton } from "./LinkButton";

const meta: Meta<typeof LinkButton> = {
  title: "Actions/LinkButton",
  component: LinkButton,
};

export default meta;
type Story = StoryObj<typeof LinkButton>;

export const Default: Story = {
  args: { variant: "brand", size: "md", arrow: true, children: "Claim role" },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-4)", alignItems: "center", flexWrap: "wrap" }}>
      <LinkButton variant="brand" arrow>Brand link</LinkButton>
      <LinkButton variant="neutral" underline="hover">Neutral link</LinkButton>
      <LinkButton variant="danger" underline="always">Remove role</LinkButton>
      <LinkButton as="a" href="#docs" variant="brand">Anchor link</LinkButton>
      <LinkButton variant="brand" disabled>Disabled</LinkButton>
    </div>
  ),
};
