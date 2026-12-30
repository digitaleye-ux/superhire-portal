import type { Meta, StoryObj } from "@storybook/react-vite";
import { JobCard } from "./JobCard";

const meta: Meta<typeof JobCard> = {
  title: "Domain Patterns/JobCard",
  component: JobCard,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof JobCard>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Every JobCard workflow state in one view: explore, claimed, paused, and closed. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "var(--space-5)", maxWidth: 820 }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Explore · Priority</div>
        <JobCard
          variant="explore"
          company="Stripe"
          roleTitle="Staff Software Engineer, Payments Reliability"
          packageLabel="₹65–85 LPA"
          experience="8–12 yrs"
          location="Bengaluru"
          mode="Remote"
          jobType="Full-time"
          commission="₹50,000"
          earningModel="closure"
          badge="priority"
          onClaim={() => {}}
          onClick={() => {}}
        />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Claimed · Just In</div>
        <JobCard
          variant="claimed"
          isClaimed
          company="Razorpay"
          roleTitle="Senior Frontend Engineer"
          packageLabel="₹32–45 LPA"
          experience="5–8 yrs"
          location="Bengaluru"
          mode="Hybrid"
          commission="₹2,000"
          earningModel="shortlist"
          badge="just-in"
          actionLabel="Submit candidate"
          onSubmitCandidate={() => {}}
          onCopyLink={() => {}}
          onUnclaim={() => {}}
          onClick={() => {}}
        />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Paused</div>
        <JobCard
          variant="explore"
          company="Atlassian"
          roleTitle="Senior Product Designer"
          packageLabel="₹45–60 LPA"
          experience="6–9 yrs"
          location="Remote"
          mode="Remote"
          commission="₹40,000"
          earningModel="closure"
          badge="paused"
          onClick={() => {}}
        />
      </div>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Closed</div>
        <JobCard
          variant="closed"
          company="Swiggy"
          roleTitle="Engineering Manager, Payments"
          packageLabel="₹55–70 LPA"
          experience="10+ yrs"
          location="Bengaluru"
          mode="On-site"
          badge="closed"
        />
      </div>
    </div>
  ),
};
