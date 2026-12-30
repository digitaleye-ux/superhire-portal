import type { Meta, StoryObj } from "@storybook/react-vite";
import { MoreVerticalIcon, PlusIcon, XIcon } from "@/components/shared/Icon";
import { IconButton } from "./IconButton";

const meta: Meta<typeof IconButton> = {
  title: "Core Components/Actions/IconButton",
  component: IconButton,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof IconButton>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Every IconButton form in one view: the default bordered trigger and the full variant, size, active, and disabled set. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <IconButton ariaLabel="More options" icon={<MoreVerticalIcon size="sm" />} variant="bordered" size="sm" />
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Variants and sizes</div>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <IconButton ariaLabel="Close" icon={<XIcon size="xs" />} size="xs" variant="default" />
          <IconButton ariaLabel="Add" icon={<PlusIcon size="sm" />} size="sm" variant="bordered" />
          <IconButton ariaLabel="More" icon={<MoreVerticalIcon size="md" />} size="md" variant="ghost" />
          <IconButton ariaLabel="Active" icon={<MoreVerticalIcon size="md" />} size="lg" variant="bordered" active />
          <IconButton ariaLabel="Disabled" icon={<XIcon size="sm" />} size="sm" disabled />
        </div>
      </div>
    </div>
  ),
};
