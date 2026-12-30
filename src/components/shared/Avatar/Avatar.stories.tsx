import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "./Avatar";

const meta: Meta<typeof Avatar> = {
  title: "Core Components/Data & Status/Avatar",
  component: Avatar,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Avatar>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/**
 * Every Avatar form in one view: the six semantic colors and the two sizes.
 * The app uses only tone="subtle" and shape="circle" (both defaults). Color is
 * assigned per person by getAvatarVariant(name), so all six variants appear.
 */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Colors</div>
        <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
          <Avatar name="Asha Rao" variant="brand" />
          <Avatar name="Priya Iyer" variant="info" />
          <Avatar name="Kiran Joshi" variant="neutral" />
          <Avatar name="Vikram Sen" variant="success" />
          <Avatar name="Meera Nair" variant="warning" />
          <Avatar name="Rohan Das" variant="danger" />
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Sizes</div>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <Avatar name="Asha Rao" variant="brand" size="sm" />
          <Avatar name="Asha Rao" variant="brand" size="md" />
        </div>
      </div>
    </div>
  ),
};
