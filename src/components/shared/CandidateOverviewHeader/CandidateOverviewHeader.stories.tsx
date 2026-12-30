import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { buildDetail } from "@/proto/candidate-panel/data";
import { DUMMY_CANDIDATE_ITEMS } from "@/proto/candidate-cards/data";
import { CandidateOverviewHeader } from "./CandidateOverviewHeader";
import type { CandidatePanelTab } from "./CandidateOverviewHeader";

const detail = buildDetail(DUMMY_CANDIDATE_ITEMS[0]);

const meta: Meta<typeof CandidateOverviewHeader> = {
  title: "Domain Patterns/CandidateOverviewHeader",
  component: CandidateOverviewHeader,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof CandidateOverviewHeader>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

const frame: React.CSSProperties = {
  maxWidth: 480,
  border: "1px solid var(--color-border-default)",
};

function WithTabsExample() {
  const [activeTab, setActiveTab] = useState<CandidatePanelTab>("status");
  return (
    <CandidateOverviewHeader
      detail={detail}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onClose={() => {}}
    />
  );
}

/** Every CandidateOverviewHeader layout in one view: default and with tabs. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <div style={frame}>
          <CandidateOverviewHeader detail={detail} showJobInline onClose={() => {}} />
        </div>
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>With tabs</div>
        <div style={frame}>
          <WithTabsExample />
        </div>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const profileTab = canvas.getByRole("tab", { name: /profile/i });
    await userEvent.click(profileTab);
    await expect(profileTab).toHaveAttribute("aria-selected", "true");
    const statusTab = canvas.getByRole("tab", { name: /status/i });
    await userEvent.click(statusTab);
    await expect(statusTab).toHaveAttribute("aria-selected", "true");
  },
};
