import type { Meta, StoryObj } from "@storybook/react-vite";
import { createInitialMarketplaceState } from "@/store/seedData";
import { EmployerCandidateCard } from "./EmployerCandidateCard";

const seedState = createInitialMarketplaceState();
const sampleCandidate = seedState.candidates[0];

const meta: Meta<typeof EmployerCandidateCard> = {
  title: "Domain Patterns/EmployerCandidateCard",
  component: EmployerCandidateCard,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof EmployerCandidateCard>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Default and selected EmployerCandidateCard states in one view. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "var(--space-5)", maxWidth: 820 }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <EmployerCandidateCard candidate={sampleCandidate} onSelect={() => {}} />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Selected</div>
        <EmployerCandidateCard candidate={sampleCandidate} isSelected onSelect={() => {}} />
      </div>
    </div>
  ),
};
