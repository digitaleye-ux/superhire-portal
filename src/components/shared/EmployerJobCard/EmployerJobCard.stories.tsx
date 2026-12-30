import type { Meta, StoryObj } from "@storybook/react-vite";
import { createInitialMarketplaceState } from "@/store/seedData";
import { EmployerJobCard } from "./EmployerJobCard";

const seedState = createInitialMarketplaceState();
const sampleJob = seedState.jobs[0];

const meta: Meta<typeof EmployerJobCard> = {
  title: "Domain Patterns/EmployerJobCard",
  component: EmployerJobCard,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof EmployerJobCard>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Active and paused EmployerJobCard states in one view. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const handlers = {
      onSelect: () => {},
      onViewCandidates: () => {},
      onEdit: () => {},
      onTogglePause: () => {},
      onCloseRole: () => {},
    };
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "var(--space-5)", maxWidth: 820 }}>
        <div>
          <div className="text-style-label-3" style={sectionLabel}>Active</div>
          <EmployerJobCard job={sampleJob} teamName="Platform Engineering" canManageJob needsReviewCount={4} activePipelineCount={12} {...handlers} />
        </div>
        <div>
          <div className="text-style-label-3" style={sectionLabel}>Paused</div>
          <EmployerJobCard job={{ ...sampleJob, status: "paused", badge: "paused" }} teamName="Growth" canManageJob needsReviewCount={0} activePipelineCount={3} {...handlers} />
        </div>
      </div>
    );
  },
};
