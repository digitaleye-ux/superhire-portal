import type { Meta, StoryObj } from "@storybook/react-vite";
import { createInitialMarketplaceState } from "@/store";
import { CandidateCard } from "@/components/shared/CandidateCard";
import { EmployerCandidateCard } from "@/components/shared/EmployerCandidateCard";
import { EmployerJobCard } from "@/components/shared/EmployerJobCard";
import { JobCard } from "@/components/shared/JobCard";
import { Card } from "./Card";

const { jobs: seedJobs, candidates: seedCandidates } = createInitialMarketplaceState();

const activeJob = seedJobs.find((j) => j.status === "active") ?? seedJobs[0];
const pausedJob = seedJobs.find((j) => j.status === "paused") ?? seedJobs[1] ?? seedJobs[0];
const needsReviewCandidate =
  seedCandidates.find(
    (c) => c.status === "employer-review" || c.status === "under-review",
  ) ?? seedCandidates[0];
const shortlistedCandidate =
  seedCandidates.find((c) => c.status === "shortlisted") ?? seedCandidates[1] ?? seedCandidates[0];

const meta: Meta<typeof Card> = {
  title: "Components/Data Display/Card",
  component: Card,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Card>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

const stack: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "var(--space-6)",
  maxWidth: 360,
};

/** Base surface container variants: default, subtle, interactive (selected), and compact shell. */
export const Base: Story = {
  name: "Base",
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(180px, 1fr))", gap: "var(--space-4)" }}>
      <Card variant="default" padding="md">
        <Card.Header><div className="text-style-label-2">Default</div></Card.Header>
        <Card.Body><div className="text-style-body-2">Surface container</div></Card.Body>
      </Card>
      <Card variant="subtle" padding="md">
        <Card.Header><div className="text-style-label-2">Subtle</div></Card.Header>
        <Card.Body><div className="text-style-body-2">Inset surface</div></Card.Body>
      </Card>
      <Card variant="interactive" padding="md" selected>
        <Card.Header><div className="text-style-label-2">Interactive</div></Card.Header>
        <Card.Body><div className="text-style-body-2">Selected state</div></Card.Body>
      </Card>
      <Card variant="compact" padding="md" interactive>
        <Card.Header><div className="text-style-label-2">Compact shell</div></Card.Header>
        <Card.Body><div className="text-style-body-2">Shared record-card shell</div></Card.Body>
      </Card>
    </div>
  ),
};

/** Recruiter job card variants: explore, claimed, and closed. */
export const Job: Story = {
  name: "Job",
  render: () => (
    <div style={stack}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Explore</div>
        <JobCard
          variant="explore"
          company="Razorpay"
          roleTitle="Senior Frontend Engineer"
          packageLabel="₹32–45 LPA"
          experience="5–8 yrs"
          location="Bengaluru"
          mode="Hybrid"
          commission="₹50,000"
          earningModel="closure"
          badge="priority"
          onClaim={() => {}}
          onClick={() => {}}
        />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Claimed</div>
        <JobCard
          variant="claimed"
          company="Stripe"
          roleTitle="Staff Backend Engineer"
          packageLabel="₹48–62 LPA"
          experience="8–12 yrs"
          location="Remote"
          mode="Remote"
          commission="₹2,000"
          earningModel="shortlist"
          onAction={() => {}}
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
        />
      </div>
    </div>
  ),
};

/** Recruiter candidate card variants: default, rejected, and closure earning. */
export const Candidate: Story = {
  name: "Candidate",
  render: () => (
    <div style={stack}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <CandidateCard
          candidateName="Rohan Mehta"
          roleTitle="Senior Frontend Engineer"
          company="Google"
          experience="6 yrs"
          expectedCtc="₹45 LPA"
          noticePeriod="30 days"
          location="Bengaluru"
          status="interview"
          commission="₹2,000"
          earningModel="shortlist"
          onClick={() => {}}
          onAction={() => {}}
        />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Rejected</div>
        <CandidateCard
          candidateName="Priya Nair"
          roleTitle="Senior Backend Engineer"
          company="Razorpay"
          experience="7 yrs"
          expectedCtc="₹40 LPA"
          noticePeriod="60 days"
          location="Bengaluru"
          status="rejected"
          rejectedAtStage="superhire-review"
          commission="₹2,000"
          earningModel="shortlist"
          onClick={() => {}}
        />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Closure earning</div>
        <CandidateCard
          candidateName="Aditya Sharma"
          roleTitle="Staff Software Engineer"
          company="Stripe"
          experience="9 yrs"
          expectedCtc="₹62 LPA"
          noticePeriod="90 days"
          location="Remote"
          status="offered"
          commission="₹50,000"
          earningModel="closure"
          onClick={() => {}}
          onAction={() => {}}
        />
      </div>
    </div>
  ),
};

/** Employer job card variants: active and paused. */
export const EmployerJob: Story = {
  name: "Employer Job",
  render: () => {
    const handlers = {
      needsReviewCount: 4,
      activePipelineCount: 12,
      onSelect: () => {},
      onViewCandidates: () => {},
      onEdit: () => {},
      onTogglePause: () => {},
      onCloseRole: () => {},
    };
    return (
      <div style={stack}>
        <div>
          <div className="text-style-label-3" style={sectionLabel}>Active</div>
          <EmployerJobCard
            job={activeJob}
            teamName="Platform Engineering"
            canManageJob
            {...handlers}
          />
        </div>

        <div>
          <div className="text-style-label-3" style={sectionLabel}>Paused</div>
          <EmployerJobCard
            job={pausedJob}
            teamName="Growth"
            canManageJob
            {...handlers}
          />
        </div>
      </div>
    );
  },
};

/** Employer candidate card variants: needs review and selected. */
export const EmployerCandidate: Story = {
  name: "Employer Candidate",
  render: () => (
    <div style={stack}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Needs review</div>
        <EmployerCandidateCard
          candidate={needsReviewCandidate}
          isSelected={false}
          onSelect={() => {}}
        />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Selected</div>
        <EmployerCandidateCard
          candidate={shortlistedCandidate}
          isSelected
          onSelect={() => {}}
        />
      </div>
    </div>
  ),
};
