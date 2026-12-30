import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon, SearchIcon, BriefcaseBusinessIcon, CheckCircle2Icon, SparklesIcon } from "./Icon";

const meta: Meta<typeof Icon> = {
  title: "Core Components/Data & Status/Icon",
  component: Icon,
  tags: ["!autodocs"],
  parameters: { layout: "centered" },
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
    },
    strokeWidth: {
      control: { type: "number", min: 1, max: 3, step: 0.25 },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Icon>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Icon size scale and common named exports in one view. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)", color: "var(--color-fg-primary)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Sizes</div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-6)" }}>
          {(["xs", "sm", "md", "lg"] as const).map((size) => (
            <div key={size} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-2)" }}>
              <Icon name="search" size={size} />
              <code className="text-style-mono" style={{ fontSize: 11, color: "var(--color-fg-tertiary)" }}>
                {size}
              </code>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Named exports</div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-5)" }}>
          <SearchIcon size="md" label="Search" />
          <BriefcaseBusinessIcon size="md" label="Role" />
          <CheckCircle2Icon size="md" label="Verified" />
          <SparklesIcon size="md" label="Priority" />
        </div>
      </div>
    </div>
  ),
};
