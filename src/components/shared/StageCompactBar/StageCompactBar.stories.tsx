import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { StageCompactBar } from "./StageCompactBar";
import type { StagePrototypeProps } from "./types";

const meta: Meta<typeof StageCompactBar> = {
  title: "Domain Patterns/StageCompactBar",
  component: StageCompactBar,
  tags: ["!autodocs"],
  args: {
    earningModel: "closure",
    commissionLabel: "₹1,50,000 on closure",
    candidateName: "Aarav Mehta",
    canAdvancePostShortlist: true,
    canViewFeeAmounts: true,
    retentionVerified: false,
    onTransitionStage: (nextStatus, note, interviewRound, finalCtcLpa) => {
      console.log("Transition", { nextStatus, note, interviewRound, finalCtcLpa });
    },
    onConfirmRetention: () => console.log("Retention confirmed"),
    onAddNote: (text: string) => console.log("Add note", text),
    onUpdateNote: (noteId: string, text: string) =>
      console.log("Update note", noteId, text),
  },
};

export default meta;
type Story = StoryObj<typeof StageCompactBar>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

const baseProps: StagePrototypeProps = {
  status: "shortlisted",
  earningModel: "closure",
  commissionLabel: "₹1,50,000 on closure",
  candidateName: "Aarav Mehta",
  canAdvancePostShortlist: true,
  canViewFeeAmounts: true,
  retentionVerified: false,
  onTransitionStage: (nextStatus, note, interviewRound, finalCtcLpa) => {
    console.log("Transition", { nextStatus, note, interviewRound, finalCtcLpa });
  },
  onConfirmRetention: () => console.log("Retention confirmed"),
  onAddNote: (text: string) => console.log("Add note", text),
  onUpdateNote: (noteId: string, text: string) =>
    console.log("Update note", noteId, text),
};

/** Every StageCompactBar status in one view: shortlisted, interview, and on hold. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Shortlisted</div>
        <StageCompactBar {...baseProps} status="shortlisted" />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Interview</div>
        <StageCompactBar {...baseProps} status="interview" interviewRound={2} />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>On hold</div>
        <StageCompactBar
          {...baseProps}
          status="on-hold"
          previousStatus="interview"
          previousInterviewRound={1}
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const moveRound = canvas.getByRole("button", { name: /Move to Round 3/i });
    await userEvent.click(moveRound);
    const cancel = canvas.queryByRole("button", { name: /Cancel/i });
    if (cancel) {
      await expect(cancel).toBeInTheDocument();
      await userEvent.click(cancel);
    }
  },
};
