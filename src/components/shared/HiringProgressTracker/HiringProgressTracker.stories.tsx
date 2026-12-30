import type { Meta, StoryObj } from "@storybook/react-vite";
import { PANEL_CANDIDATES, buildDetail } from "@/proto/candidate-panel/data";
import { HiringProgressTracker } from "./HiringProgressTracker";

const detail = buildDetail(PANEL_CANDIDATES[0]);

const meta: Meta<typeof HiringProgressTracker> = {
  title: "Domain Patterns/HiringProgressTracker",
  component: HiringProgressTracker,
  tags: ["!autodocs"],
  args: {
    detail,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof HiringProgressTracker>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Every HiringProgressTracker view in one place: recruiter, employer, and always-expanded. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Recruiter view</div>
        <HiringProgressTracker detail={detail} />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Employer view</div>
        <HiringProgressTracker
          detail={detail}
          currentInterviewRound={2}
          onUpdateRound={(round: number) => {
            console.log("Update round", round);
          }}
        />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Always expanded</div>
        <HiringProgressTracker detail={detail} alwaysExpanded />
      </div>
    </div>
  ),
};
