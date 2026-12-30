import type { Meta, StoryObj } from "@storybook/react-vite";
import { CandidateCard } from "./CandidateCard";

const meta: Meta<typeof CandidateCard> = {
  title: "Domain Patterns/CandidateCard",
  component: CandidateCard,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof CandidateCard>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Representative CandidateCard pipeline states in one view: submitted, interview, offered, and rejected. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "var(--space-5)", maxWidth: 820 }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Submitted</div>
        <CandidateCard candidateName="Aarav Rao" roleTitle="Senior Frontend Engineer" company="Razorpay" location="Bengaluru" experience="6 yrs" ctcRange="32–45 LPA" noticePeriod="30 days" status="submitted" commission="₹2,000" earningModel="shortlist" onClick={() => {}} />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Interview</div>
        <CandidateCard candidateName="Neha Kulkarni" roleTitle="Senior Frontend Engineer" company="Google" location="Bengaluru" experience="7 yrs" ctcRange="36–50 LPA" noticePeriod="30 days" status="interview" commission="₹2,000" earningModel="shortlist" onClick={() => {}} />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Offered</div>
        <CandidateCard candidateName="Pranav Mehta" roleTitle="Staff Software Engineer" company="Stripe" location="Remote" experience="9 yrs" ctcRange="52–65 LPA" noticePeriod="60 days" status="offered" commission="₹50,000" earningModel="closure" onClick={() => {}} />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Rejected</div>
        <CandidateCard candidateName="Vikram Reddy" roleTitle="Backend Engineer" company="Atlassian" location="Bengaluru" experience="5 yrs" ctcRange="28–38 LPA" noticePeriod="30 days" status="rejected" rejectedAtStage="interview" rejectedAtRound={2} commission="₹2,000" earningModel="shortlist" onClick={() => {}} />
      </div>
    </div>
  ),
};
