import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlusIcon, ArrowRightIcon } from "@/components/shared/Icon";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Core Components/Actions/Button",
  component: Button,
  tags: ["!autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "tertiary", "danger", "danger-secondary"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
    },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Every Button form in one view: the five variants, the size scale, and the icon, loading, and disabled states. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Variants</div>
        <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="tertiary">Tertiary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="danger-secondary">Danger Secondary</Button>
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Sizes</div>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <Button size="xs">Extra Small</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>With icons, loading, and disabled</div>
        <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
          <Button leadingIcon={<PlusIcon size="sm" />}>Invite member</Button>
          <Button variant="secondary" trailingIcon={<ArrowRightIcon size="sm" />}>Continue</Button>
          <Button loading>Saving...</Button>
          <Button disabled>Disabled</Button>
        </div>
      </div>
    </div>
  ),
};
