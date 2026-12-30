import type { Meta, StoryObj } from "@storybook/react-vite";
import { LinkButton } from "./LinkButton";

const meta: Meta<typeof LinkButton> = {
  title: "Core Components/Actions/LinkButton",
  component: LinkButton,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof LinkButton>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Every LinkButton form in one view: the default brand link with an arrow and the full set of color, underline, anchor, and disabled variants. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <div style={{ display: "flex", gap: "var(--space-4)", alignItems: "center", flexWrap: "wrap" }}>
          <LinkButton variant="brand" size="md" arrow>Claim role</LinkButton>
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Variants</div>
        <div style={{ display: "flex", gap: "var(--space-4)", alignItems: "center", flexWrap: "wrap" }}>
          <LinkButton variant="brand" arrow>Brand link</LinkButton>
          <LinkButton variant="neutral" underline="hover">Neutral link</LinkButton>
          <LinkButton variant="danger" underline="always">Remove role</LinkButton>
          <LinkButton as="a" href="#docs" variant="brand">Anchor link</LinkButton>
          <LinkButton variant="brand" disabled>Disabled</LinkButton>
        </div>
      </div>
    </div>
  ),
};
