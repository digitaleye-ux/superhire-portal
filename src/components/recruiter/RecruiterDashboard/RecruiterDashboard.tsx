import { useEffect, useState } from "react";
import { toast } from "@/components/shared/Toast";
import {
  STATUS_LABEL as CANDIDATE_STATUS_LABEL,
  STATUS_TAG_VARIANT as CANDIDATE_STATUS_TAG_VARIANT,
  type CandidateStatus,
} from "@/components/recruiter/CandidateCard";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge, type BadgeSize, type BadgeVariant } from "@/components/shared/Badge";
import { DonutChart } from "@/components/shared/DonutChart";
import { KpiCard } from "@/components/shared/KpiCard";
import { LinkButton } from "@/components/shared/LinkButton";
import { PageHeader } from "@/components/shared/PageHeader";
import { PipelineFunnel } from "@/components/shared/PipelineFunnel";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Table } from "@/components/shared/Table";
import { Tag } from "@/components/shared/Tag";
import { XIcon } from "@/components/shared/Icon";
import {
  ACTIVE_PIPELINE_STAGES,
  buildDashboardSnapshot,
  companyLogoUrl,
  formatInr,
  mapStageToTrackStatuses,
} from "./RecruiterDashboard.data";
import { ActionsRequiredPrototypeHarness } from "@/proto/actions-required/ActionsRequiredPrototypeHarness";
import type {
  ActiveRoleSummary,
  DashboardSnapshot,
  EarningsFilterCategory,
  RecruiterDashboardProps,
  SubmissionRecord,
  SubmissionStageId,
} from "./RecruiterDashboard.types";
import s from "./RecruiterDashboard.module.css";

const STAGE_LABELS: Record<SubmissionStageId, string> = {
  submitted: "Submitted",
  "profile-approved": "Employer review",
  shortlisted: "Employer review",
  interview: "Interview",
  offer: "Offer",
  joined: "Joined",
  "on-hold": "On hold",
  unsuccessful: "Rejected",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatUpdatedTime(raw: string): string {
  const cleaned = raw
    .replace(
      /^(Vetted|In stage for|In stage|Shortlisted|Offered|Joined|Closed|Submitted|Updated|Verified)\s+/i,
      ""
    )
    .trim();
  if (!cleaned) return raw;
  if (/^\d+[hdw]$/i.test(cleaned)) return `${cleaned} ago`;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

const STAGE_CHART_COLORS: Record<string, string> = {
  submitted: "var(--color-border-strong)",
  "profile-approved": "var(--color-bg-brand)",
  "employer-review": "color-mix(in srgb, var(--color-fg-info) 45%, transparent)",
  shortlisted: "color-mix(in srgb, var(--color-fg-info) 72%, transparent)",
  interview: "var(--color-fg-info)",
  offer: "var(--color-border-success)",
  joined: "var(--color-fg-success)",
};

function StagePill({
  stage,
  trackStatus,
  count,
  forceCount = false,
  size = "sm",
}: {
  stage: SubmissionStageId;
  trackStatus?: CandidateStatus;
  count?: number;
  forceCount?: boolean;
  size?: BadgeSize;
}) {
  const label = trackStatus
    ? CANDIDATE_STATUS_LABEL[trackStatus]
    : STAGE_LABELS[stage] || stage;
  const showCount = count !== undefined && (forceCount || count > 1);

  const variant: BadgeVariant = trackStatus
    ? CANDIDATE_STATUS_TAG_VARIANT[trackStatus]
    : stage === "joined" || stage === "offer"
      ? "success"
      : stage === "interview" ||
        stage === "shortlisted" ||
        stage === "profile-approved"
        ? "info"
        : stage === "on-hold"
          ? "warning"
          : stage === "unsuccessful"
            ? "danger"
            : "neutral";

  return (
    <Badge variant={variant} size={size} count={showCount ? count : undefined}>
      {label}
    </Badge>
  );
}

const STAGE_ORDER: {
  key: keyof ActiveRoleSummary["stageBreakdown"];
  stage: SubmissionStageId;
  trackStatus?: CandidateStatus;
}[] = [
    { key: "joined", stage: "joined" },
    { key: "offer", stage: "offer" },
    { key: "interview", stage: "interview" },
    { key: "shortlisted", stage: "shortlisted" },
    { key: "approved", stage: "profile-approved" },
    { key: "superhireReview", stage: "profile-approved", trackStatus: "superhire-review" },
    { key: "submitted", stage: "submitted" },
    { key: "on-hold", stage: "on-hold" },
    { key: "unsuccessful", stage: "unsuccessful" },
  ];

function EarningsLedgerModal({
  snapshot,
  activeCategory,
  onCategoryChange,
  onClose,
  onSelectCandidate,
}: {
  snapshot: DashboardSnapshot;
  activeCategory: EarningsFilterCategory;
  onCategoryChange: (cat: EarningsFilterCategory) => void;
  onClose: () => void;
  onSelectCandidate: (candidateId: number, submission: SubmissionRecord) => void;
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setOpen(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const requestClose = () => {
    if (closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    setOpen(false);
    window.setTimeout(onClose, 160);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closing]);

  const categories: {
    id: EarningsFilterCategory;
    label: string;
    amount: number;
  }[] = [
      {
        id: "earned",
        label: "Total earned",
        amount: snapshot.earnings.totalEarned,
      },
      {
        id: "payment-pending",
        label: "Payment pending",
        amount: snapshot.earnings.paymentPending,
      },
      {
        id: "paid",
        label: "Paid",
        amount: snapshot.earnings.paid,
      },
    ];

  const rows = snapshot.earnings.ledgerSubmissions.filter((sub) => {
    if (activeCategory === "payment-pending")
      return sub.payoutStatus === "payment-pending";
    if (activeCategory === "paid")
      return sub.payoutStatus === "paid";
    return true;
  });

  return (
    <div
      className={s.modalBackdrop}
      data-open={open ? "true" : "false"}
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-label="Earnings and commission ledger"
    >
      <div
        className={s.modalSheet}
        data-open={open ? "true" : "false"}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={s.modalHeader}>
          <h2 className={s.sectionTitle}>Commission &amp; payouts ledger</h2>
          <button
            type="button"
            className={s.secondaryBtn}
            onClick={requestClose}
            aria-label="Close earnings ledger"
          >
            <XIcon size="sm" />
            <span>Close</span>
          </button>
        </div>

        <div className={s.modalTabs}>
          <SegmentedControl<EarningsFilterCategory>
            size="sm"
            ariaLabel="Financial categories"
            value={activeCategory}
            onChange={(cat) => onCategoryChange(cat)}
            options={categories.map((cat) => ({
              value: cat.id,
              label: cat.label,
              count: formatInr(cat.amount),
            }))}
          />
        </div>

        <div className={s.modalBody}>
          <Table<SubmissionRecord>
            embedded
            ariaLabel="Earnings ledger breakdown"
            data={rows}
            getRowKey={(sub) => sub.id}
            emptyState="No submissions in this financial category yet."
            onRowClick={(sub) => {
              onClose();
              onSelectCandidate(sub.candidateId, sub);
            }}
            columns={[
              {
                key: "submission",
                header: "Submission",
                width: "32%",
                render: (sub) => (
                  <div className={s.roleCell}>
                    <img
                      src={companyLogoUrl(sub.domain)}
                      alt=""
                      className={s.companyFavicon}
                    />
                    <div className={s.candidateTextCol}>
                      <span className={s.roleTitleText}>{sub.candidateName}</span>
                      <span className={s.roleCompanyText}>
                        {sub.roleTitle} · {sub.company}
                      </span>
                    </div>
                  </div>
                ),
              },
              {
                key: "model",
                header: "Model",
                width: "16%",
                render: (sub) => (
                  <Tag variant="neutral" size="md">
                    {sub.commissionModel === "closure"
                      ? "Per closure"
                      : "Per shortlist"}
                  </Tag>
                ),
              },
              {
                key: "stage",
                header: "Current stage",
                width: "16%",
                render: (sub) => (
                  <StagePill
                    stage={sub.stage}
                    trackStatus={sub.trackStatus}
                    size="md"
                  />
                ),
              },
              {
                key: "condition",
                header: "Earning condition",
                width: "22%",
                render: (sub) => (
                  <span className={s.sectionHint}>{sub.earningConditionNote}</span>
                ),
              },
              {
                key: "amount",
                header: "Amount",
                width: "14%",
                numeric: true,
                render: (sub) => (
                  <strong className={s.roleTitleText}>
                    {sub.commissionFormatted}
                  </strong>
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * SuperHire Recruiter Dashboard — Decided from /proto/recruiter-dashboard
 *
 * Architecture decision:
 * - Direction: Linear Spine (Single-Column Controlled Hierarchy, Sections 1 → 6)
 *   enriched with the 1-month post-join closure retention line item inside
 *   Potential Commission.
 * - Rejected:
 *   - Split Workbench: in-place stage filtering duplicated the Track Candidates
 *     mental model on the home screen.
 *   - Ledger First (standalone): placing a full-width financial hero above the
 *     pipeline pushed candidate progress and active roles too far below the fold.
 *   - Triage & Velocity: leading with Action Required above performance metrics
 *     framed the recruiter experience around chores rather than sourcing outcomes.
 */
export function RecruiterDashboard({
  liveCandidates,
  claimedJobs,
  selectedCandidateId,
  onNavigateToCandidates,
  onSelectCandidate,
  onEditCandidate,
  onSelectRole,
  onExploreJobs,
  onNavigateToEarnings,
}: RecruiterDashboardProps) {
  const [dismissedActions, setDismissedActions] = useState<string[]>([]);
  const [ledgerCategory, setLedgerCategory] =
    useState<EarningsFilterCategory | null>(null);

  const snapshot = buildDashboardSnapshot(
    dismissedActions,
    liveCandidates,
    claimedJobs,
  );
  const { earnings } = snapshot;

  const handleDismissAction = (actionId: string) => {
    setDismissedActions((prev) => [...prev, actionId]);
    toast.success("Action marked as completed", {
      description:
        "When all pending items are resolved, the Action Required section automatically hides.",
    });
  };

  return (
    <div className={s.page}>
      <PageHeader title="Overview" />
      <div className={s.container}>
        {/* Section 01 — Performance Overview */}
        <section className={s.section} aria-label="Performance overview">

          <div className={s.kpiGrid}>
            {/* 1. Active roles */}
            <KpiCard
              label="Active roles"
              value={snapshot.activeRoles.length}
              onClick={() => {
                const el = document.getElementById("rd-sec-roles");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              title="View my active roles"
            />

            {/* 2. Total submissions */}
            <KpiCard
              label="Total submissions"
              value={snapshot.totalSubmissionsCount}
              subtext={`${snapshot.uniqueCandidateCount} unique candidates`}
              onClick={() =>
                onNavigateToCandidates(undefined, "All candidate submissions")
              }
              title="View all candidate submissions"
            />

            {/* 3. Shortlist rate */}
            <KpiCard
              label="Shortlist rate"
              value={`${snapshot.shortlistRate}%`}
              subtext={`${snapshot.employerShortlistedCount} of ${snapshot.reviewedSubmissionsCount} reviewed`}
              onClick={() =>
                onNavigateToCandidates(
                  ["shortlisted", "interview", "offered", "joined"],
                  `Employer shortlisted submissions (${snapshot.employerShortlistedCount} of ${snapshot.reviewedSubmissionsCount} reviewed)`
                )
              }
              title={`${snapshot.employerShortlistedCount} shortlisted out of ${snapshot.reviewedSubmissionsCount} reviewed submissions (excluding 2 in initial SuperHire vetting)`}
            />

            {/* 4. Candidates joined */}
            <KpiCard
              label="Candidates joined"
              value={snapshot.pipelineCounts.joined ?? 0}
              subtext="Started at employer"
              onClick={() =>
                onNavigateToCandidates(["joined"], "Candidates joined")
              }
              title={`Candidates who have started working at the employer (${snapshot.pipelineCounts.joined} joined)`}
            />
          </div>
        </section>

        {/* Section 02 — Candidate Pipeline */}
        <section className={s.section} aria-labelledby="rd-sec-pipeline">
          <div className={s.sectionHeader}>
            <h2 id="rd-sec-pipeline" className={s.sectionTitle}>
              Candidate pipeline
            </h2>
            <LinkButton
              size="md"
              arrow
              onClick={() =>
                onNavigateToCandidates(undefined, "All submissions")
              }
            >
              View all submissions
            </LinkButton>
          </div>

          <PipelineFunnel
            ariaLabel="Candidate pipeline"
            layout="chart"
            stages={[
              ...ACTIVE_PIPELINE_STAGES.map((stage) => ({
                id: stage.id,
                label: stage.label,
                count: snapshot.pipelineCounts[stage.id],
                description: stage.description,
                color: STAGE_CHART_COLORS[stage.id],
                onClick: () =>
                  onNavigateToCandidates(
                    mapStageToTrackStatuses(stage.id),
                    `Stage: ${stage.label}`
                  ),
              })),
              {
                id: "on-hold",
                label: "On hold",
                count: snapshot.onHoldCount,
                description: "Submissions temporarily paused by employer",
                color: "var(--color-border-warning)",
                onClick: () =>
                  onNavigateToCandidates(["on-hold"], "Submissions on hold"),
              },
              {
                id: "rejected",
                label: "Rejected",
                count: snapshot.unsuccessfulCount,
                description: "Unsuccessful submissions closed for this role",
                color: "var(--color-fg-danger)",
                onClick: () =>
                  onNavigateToCandidates(
                    ["rejected"],
                    "Unsuccessful submissions"
                  ),
              },
            ]}
          />
        </section>

        {/* Section 03 (Earnings) + Section 04 (Recent Candidate Progress) */}
        <div className={s.twoColSplit}>
          {/* Section 03 — Earnings */}
          <section
            className={`${s.section} ${s.earningsSection}`}
            aria-labelledby="rd-sec-earnings"
          >
            <div className={s.sectionHeader}>
              <h2 id="rd-sec-earnings" className={s.sectionTitle}>
                Earnings
              </h2>
              <LinkButton
                size="md"
                arrow
                onClick={() =>
                  onNavigateToEarnings
                    ? onNavigateToEarnings({ earningStatus: "all" })
                    : setLedgerCategory("all")
                }
              >
                View all earnings
              </LinkButton>
            </div>

            <div className={`${s.surfaceCard} ${s.earningsSurfaceCard}`}>
              <div className={s.earningsRoot}>
                {/* Full-Width Source Split Donut (Closure vs Shortlist) */}
                <DonutChart
                  title="Earnings split by model"
                  hero
                  legendDetail
                  size={220}
                  thickness={24}
                  totalOverline="Total earnings"
                  formatValue={formatInr}
                  data={[
                    {
                      label: "Closure",
                      legendLabel: "Earn per closure",
                      value: earnings.closureModelEarned,
                      detail: `${earnings.closureModelCount} ${earnings.closureModelCount === 1 ? "submission" : "submissions"}`,
                      color: "var(--color-fg-success-accent)",
                    },
                    {
                      label: "Shortlist",
                      legendLabel: "Earn per shortlist",
                      value: earnings.shortlistModelEarned,
                      detail: `${earnings.shortlistModelCount} ${earnings.shortlistModelCount === 1 ? "submission" : "submissions"}`,
                      color: "var(--color-border-success-subtle)",
                    },
                  ]}
                />
              </div>
            </div>
          </section>

          {/* Section 04 — Recent Candidate Progress */}
          <section
            className={`${s.section} ${s.recentProgressSection}`}
            aria-labelledby="rd-sec-recent"
          >
            <div className={s.sectionHeader}>
              <h2 id="rd-sec-recent" className={s.sectionTitle}>
                Recent candidate updates
              </h2>
            </div>

            <div className={`${s.surfaceCard} ${s.recentProgressCard}`}>
              <Table<SubmissionRecord>
                embedded
                ariaLabel="Recent candidate updates"
                minWidth="680px"
                data={snapshot.recentProgress}
                emptyState="No recent candidate updates yet"
                getRowKey={(sub) => sub.id}
                selectedRowKey={
                  snapshot.recentProgress.find(
                    (s) => s.candidateId === selectedCandidateId
                  )?.id ?? null
                }
                onRowClick={(sub) => onSelectCandidate(sub.candidateId, sub)}
                columns={[
                  {
                    key: "candidate",
                    header: "Candidate",
                    width: "256px",
                    render: (sub) => (
                      <div className={s.candidateIdentity}>
                        <Avatar
                          initials={getInitials(sub.candidateName)}
                          size="sm"
                          variant={getAvatarVariant(sub.candidateName)}
                        />
                        <span
                          className={s.candidateName}
                          title={sub.candidateName}
                        >
                          {sub.candidateName}
                        </span>
                      </div>
                    ),
                  },
                  {
                    key: "role",
                    header: "Role",
                    render: (sub) => (
                      <div className={s.roleCell}>
                        <img
                          src={companyLogoUrl(sub.domain)}
                          alt=""
                          className={s.companyFavicon}
                        />
                        <div className={s.candidateTextCol}>
                          <span className={s.roleTitleText} title={sub.roleTitle}>
                            {sub.roleTitle}
                          </span>
                          <span className={s.roleCompanyText} title={sub.company}>
                            {sub.company}
                          </span>
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: "stage",
                    header: "Stage",
                    width: "152px",
                    align: "right",
                    render: (sub) => (
                      <StagePill
                        stage={sub.stage}
                        trackStatus={sub.trackStatus}
                        size="md"
                      />
                    ),
                  },
                  {
                    key: "updated",
                    header: "Updated",
                    width: "108px",
                    align: "right",
                    numeric: true,
                    render: (sub) => (
                      <span className={`${s.timestamp} text-style-label-3`}>
                        {formatUpdatedTime(sub.lastUpdatedLabel)}
                      </span>
                    ),
                  },
                ]}
              />

              <div className={s.recentProgressFooter}>
                <span className={`${s.recentProgressFooterText} text-style-label-3`}>
                  Showing {snapshot.recentProgress.length} of{" "}
                  {snapshot.totalSubmissionsCount} submissions
                </span>
                <LinkButton
                  size="sm"
                  arrow
                  onClick={() =>
                    onNavigateToCandidates(undefined, "All submissions")
                  }
                >
                  View all
                </LinkButton>
              </div>
            </div>
          </section>
        </div>

        {/* Section 05 — My Active Roles */}
        <section className={s.section} aria-labelledby="rd-sec-roles">
          <div className={s.sectionHeader}>
            <h2 id="rd-sec-roles" className={s.sectionTitle}>
              My active roles
            </h2>
            <LinkButton
              size="md"
              arrow
              onClick={onExploreJobs}
            >
              Explore jobs
            </LinkButton>
          </div>

          <Table<ActiveRoleSummary>
            ariaLabel="My active roles"
            minWidth="920px"
            data={snapshot.activeRoles}
            getRowKey={(role) => role.jobId}
            onRowClick={(role) => onSelectRole(role.jobId)}
            columns={[
              {
                key: "role",
                header: "Role",
                width: "32%",
                render: (role) => (
                  <div className={s.roleCell}>
                    <img
                      src={companyLogoUrl(role.domain)}
                      alt=""
                      className={s.companyFavicon}
                    />
                    <div className={s.candidateTextCol}>
                      <span className={s.roleTitleText} title={role.roleTitle}>
                        {role.roleTitle}
                      </span>
                      <span className={s.roleCompanyText} title={role.company}>
                        {role.company}
                      </span>
                    </div>
                  </div>
                ),
              },
              {
                key: "model",
                header: "Commission model",
                width: "168px",
                align: "right",
                render: (role) => (
                  <Tag variant="neutral" size="md">
                    {role.commissionModel === "closure"
                      ? "Earn per closure"
                      : "Earn per shortlist"}
                  </Tag>
                ),
              },
              {
                key: "amount",
                header: "Commission",
                width: "116px",
                numeric: true,
                render: (role) =>
                  role.totalSubmitted > 1 ? (
                    <div className={s.commissionCellStack}>
                      <span className={s.numCell}>
                        {formatInr(role.commissionAmount * role.totalSubmitted)}
                      </span>
                      <span className={`${s.commissionSubtext} text-style-label-3`}>
                        {role.commissionFormatted} × {role.totalSubmitted}
                      </span>
                    </div>
                  ) : (
                    <span className={s.numCell}>{role.commissionFormatted}</span>
                  ),
              },
              {
                key: "candidates",
                header: "Candidates",
                width: "108px",
                align: "center",
                numeric: true,
                render: (role) => (
                  <span className={s.candidateCountCell}>
                    {role.totalSubmitted}
                  </span>
                ),
              },
              {
                key: "progress",
                header: "Progress",
                render: (role) => {
                  const activeStages = STAGE_ORDER.filter(
                    ({ key }) => (role.stageBreakdown[key] ?? 0) > 0
                  );
                  if (role.totalSubmitted === 0 || activeStages.length === 0) {
                    return (
                      <span className={s.roleCompanyText} aria-label="No candidates">
                        —
                      </span>
                    );
                  }
                  return role.totalSubmitted === 1 ? (
                    <div className={s.progressBadgeGroup}>
                      <StagePill
                        stage={activeStages[0]?.stage ?? "submitted"}
                        trackStatus={activeStages[0]?.trackStatus}
                        size="md"
                      />
                    </div>
                  ) : (
                    <div
                      className={s.progressBadgeGroup}
                      title={role.progressSummary}
                    >
                      {activeStages.map(({ key, stage, trackStatus }) => (
                        <StagePill
                          key={key}
                          stage={stage}
                          trackStatus={trackStatus}
                          count={role.stageBreakdown[key]}
                          forceCount
                          size="md"
                        />
                      ))}
                    </div>
                  );
                },
              },
            ]}
          />
        </section>

        {/* Section 06 — Action Required (Hidden for now) */}
        {false && snapshot.actionsRequired.length > 0 && (
          <section className={s.actionSection} aria-labelledby="rd-sec-actions">
            {/* >>> EMIL PROTOTYPE: Action required section variations >>> */}
            <ActionsRequiredPrototypeHarness
              actions={snapshot.actionsRequired}
              onEditCandidate={onEditCandidate}
              onDismissAction={handleDismissAction}
            />
            {/* <<< EMIL PROTOTYPE <<< */}
          </section>
        )}
      </div>

      {ledgerCategory !== null && (
        <EarningsLedgerModal
          snapshot={snapshot}
          activeCategory={ledgerCategory}
          onCategoryChange={setLedgerCategory}
          onClose={() => setLedgerCategory(null)}
          onSelectCandidate={(candidateId, sub) =>
            onSelectCandidate(candidateId, sub)
          }
        />
      )}
    </div>
  );
}

export default RecruiterDashboard;
