import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumb } from "./Breadcrumb";

const meta: Meta<typeof Breadcrumb> = {
  title: "Core Components/Navigation/Breadcrumb",
  component: Breadcrumb,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Every Breadcrumb form in one view: a default trail and a collapsed long trail with an ellipsis. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <Breadcrumb
          ariaLabel="Default breadcrumb"
          items={[
            { id: "jobs", label: "Jobs", href: "#jobs" },
            { id: "fe", label: "Senior Frontend Engineer", href: "#fe" },
            { id: "candidates", label: "Candidates" },
          ]}
        />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Collapsed</div>
        <Breadcrumb
          ariaLabel="Collapsed breadcrumb"
          maxItems={4}
          items={[
            { id: "1", label: "Home", href: "#" },
            { id: "2", label: "Employer", href: "#" },
            { id: "3", label: "Engineering", href: "#" },
            { id: "4", label: "Frontend", href: "#" },
            { id: "5", label: "Candidates" },
          ]}
        />
      </div>
    </div>
  ),
};
