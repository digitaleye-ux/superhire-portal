import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  STATUS_LABEL as CANDIDATE_STATUS_LABEL,
  STATUS_TAG_VARIANT as CANDIDATE_STATUS_TAG_VARIANT,
  type CandidateStatus,
} from "@/components/recruiter/CandidateCard";
import { KpiCard } from "@/components/shared/KpiCard";
import { LinkButton } from "@/components/shared/LinkButton";
import { PipelineFunnel } from "@/components/shared/PipelineFunnel";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Table } from "@/components/shared/Table";
import { Tag, type TagSize, type TagVariant } from "@/components/shared/Tag";
import {
  ArrowUpRightIcon,
  XIcon,
} from "@/components/shared/Icon";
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
  shortlisted: "Shortlisted",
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
  size?: TagSize;
}) {
  const label = trackStatus
    ? CANDIDATE_STATUS_LABEL[trackStatus]
    : STAGE_LABELS[stage] || stage;
  const text =
    count !== undefined && (forceCount || count > 1)
      ? `${count} ${label}`
      : label;

  const variant: TagVariant = trackStatus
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
    <Tag variant={variant} size={size}>
      {text}
    </Tag>
  );
}

const STAGE_ORDER: {
  key: keyof ActiveRoleSummary["stageBreakdown"];
  stage: SubmissionStageId;
}[] = [
    { key: "joined", stage: "joined" },
    { key: "offer", stage: "offer" },
    { key: "interview", stage: "interview" },
    { key: "shortlisted", stage: "shortlisted" },
    { key: "approved", stage: "profile-approved" },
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
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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

  const rows = snapshot.submissions.filter((sub) => {
    if (sub.earningEligibility !== "earned") return false;
    if (activeCategory === "payment-pending")
      return sub.payoutStatus === "payment-pending";
    if (activeCategory === "paid")
      return sub.payoutStatus === "paid";
    return true;
  });

  return (
    <div
      className={s.modalBackdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Earnings and commission ledger"
    >
      <div className={s.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div className={s.modalHeader}>
          <h2 className={s.sectionTitle}>Commission &amp; payouts ledger</h2>
          <button
            type="button"
            className={s.secondaryBtn}
            onClick={onClose}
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

  const snapshot = buildDashboardSnapshot(dismissedActions, liveCandidates);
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
      <div className={s.container}>
        {/* Section 01 — Performance Overview */}
        <section className={s.section} aria-labelledby="rd-sec-overview">
          <div className={s.sectionHeader}>
            <h2 id="rd-sec-overview" className={s.sectionTitle}>
              Performance overview
            </h2>
          </div>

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

        {/* Section 02 — Submissions by Stage */}
        <section className={s.section} aria-labelledby="rd-sec-pipeline">
          <div className={s.sectionHeader}>
            <h2 id="rd-sec-pipeline" className={s.sectionTitle}>
              Submissions by stage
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
            ariaLabel="Submissions by stage"
            stages={[
              ...ACTIVE_PIPELINE_STAGES.map((stage) => ({
                id: stage.id,
                label: stage.label,
                count: snapshot.pipelineCounts[stage.id],
                description: stage.description,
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
                onClick: () =>
                  onNavigateToCandidates(["on-hold"], "Submissions on hold"),
              },
              {
                id: "rejected",
                label: "Rejected",
                count: snapshot.unsuccessfulCount,
                description: "Unsuccessful submissions closed for this role",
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
                trailingIcon={<ArrowUpRightIcon size="sm" />}
                onClick={() =>
                  onNavigateToEarnings
                    ? onNavigateToEarnings({ earningStatus: "all" })
                    : setLedgerCategory("all")
                }
              >
                Open ledger
              </LinkButton>
            </div>

            {(() => {
              const totalEarned = earnings.totalEarned;
              const paidPct =
                totalEarned > 0
                  ? Math.round((earnings.paid / totalEarned) * 100)
                  : 0;
              const pendingPct = Math.max(0, 100 - paidPct);

              return (
                <div className={`${s.surfaceCard} ${s.earningsSurfaceCard}`}>
                  <div className={s.earningsRoot}>
                    {/* Top Header Summary */}
                    <div className={s.earningsHeader}>
                      <div className={s.earningsTotalGroup}>
                        <span className={s.kpiLabel}>Total earned</span>
                        <div className={s.earningsTotalRow}>
                          <span className={s.earningsTotalValue}>
                            {formatInr(totalEarned)}
                          </span>
                          <Tag variant="success" size="sm">
                            {formatInr(earnings.paid)} paid ({paidPct}%)
                          </Tag>
                        </div>
                      </div>
                    </div>

                    {/* Visual Progress Bar (Paid vs Pending) */}
                    <div
                      className={s.earningsProgressBar}
                      title={`Paid: ${paidPct}% | Pending: ${pendingPct}%`}
                    >
                      <div
                        className={s.earningsBarEarned}
                        style={{ width: `${paidPct}%` }}
                      />
                      <div
                        className={s.earningsBarPotential}
                        style={{ width: `${pendingPct}%` }}
                      />
                    </div>

                    {/* Clickable Breakdown Cards (Paid vs Pending) */}
                    <div className={s.earningsCardsGrid}>
                      {/* Paid card */}
                      <button
                        type="button"
                        className={s.earningsSubCard}
                        onClick={() =>
                          onNavigateToEarnings
                            ? onNavigateToEarnings({ paymentStatus: ["paid"] })
                            : setLedgerCategory("paid")
                        }
                      >
                        <div className={s.earningsCardHead}>
                          <span className={s.kpiLabel}>
                            <span className={s.legendDotPaid} />
                            Paid
                          </span>
                          <ArrowUpRightIcon size="sm" className={s.kpiArrow} />
                        </div>
                        <span className={s.earningsCardAmount}>
                          {formatInr(earnings.paid)}
                        </span>

                        {/* Horizontal separator */}
                        <div className={s.cardHorizontalDivider} />

                        {/* Split with vertical separator */}
                        <div className={s.splitRow}>
                          <div className={s.splitCol}>
                            <span className={s.splitLabel}>Shortlist</span>
                            <span className={s.splitValue}>
                              {formatInr(earnings.shortlistModelEarned)}
                            </span>
                          </div>
                          <div className={s.verticalDivider} />
                          <div className={s.splitCol}>
                            <span className={s.splitLabel}>Closure</span>
                            <span className={s.splitValue}>
                              {formatInr(earnings.closureModelEarned)}
                            </span>
                          </div>
                        </div>
                      </button>

                      {/* Pending card */}
                      <button
                        type="button"
                        className={s.earningsSubCard}
                        onClick={() =>
                          onNavigateToEarnings
                            ? onNavigateToEarnings({
                                paymentStatus: ["pending"],
                              })
                            : setLedgerCategory("payment-pending")
                        }
                      >
                        <div className={s.earningsCardHead}>
                          <span className={s.kpiLabel}>
                            <span className={s.legendDotPipeline} />
                            Pending payout
                          </span>
                          <ArrowUpRightIcon size="sm" className={s.kpiArrow} />
                        </div>
                        <span className={s.earningsCardAmount}>
                          {formatInr(earnings.paymentPending)}
                        </span>

                        {/* Horizontal separator */}
                        <div className={s.cardHorizontalDivider} />

                        <div className={s.splitRow}>
                          <div className={s.splitCol}>
                            <span className={s.splitLabel}>Scheduled</span>
                            <span className={s.splitValue}>
                              {earnings.nextPayoutDate || "—"}
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Bottom Payout Schedule Meta Strip (only shown when a payout is actually scheduled) */}
                    {earnings.paymentPending > 0 && Boolean(earnings.nextPayoutDate) && (
                      <div className={s.payoutMetaBanner}>
                        <div className={s.payoutMetaLeft}>
                          <span className={s.payoutMetaDot} />
                          <span className={s.payoutMetaText}>
                            Next scheduled payout:{" "}
                            <strong>{earnings.nextPayoutDate}</strong> (
                            {formatInr(earnings.paymentPending)} pending disbursement)
                          </span>
                        </div>
                        <LinkButton
                          size="md"
                          trailingIcon={<ArrowUpRightIcon size="sm" />}
                          onClick={() =>
                            onNavigateToEarnings
                              ? onNavigateToEarnings({ openPayoutId: "po-3" })
                              : setLedgerCategory("payment-pending")
                          }
                        >
                          View schedule
                        </LinkButton>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </section>

          {/* Section 04 — Recent Candidate Progress */}
          <section className={s.section} aria-labelledby="rd-sec-recent">
            <div className={s.sectionHeader}>
              <h2 id="rd-sec-recent" className={s.sectionTitle}>
                Recent candidate progress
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

            <Table<SubmissionRecord>
              showHeader={false}
              ariaLabel="Recent candidate progress"
              data={snapshot.recentProgress.slice(0, 6)}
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
                  width: "68%",
                  render: (sub) => (
                    <div className={s.candidateIdentity}>
                      <span className={s.candidateAvatarCircle} aria-hidden="true">
                        {getInitials(sub.candidateName)}
                      </span>
                      <div className={s.candidateTextCol}>
                        <span
                          className={s.candidateName}
                          title={sub.candidateName}
                        >
                          {sub.candidateName}
                        </span>
                        <span
                          className={s.candidateRoleLine}
                          title={`${sub.roleTitle} · ${sub.company}`}
                        >
                          {sub.roleTitle} · {sub.company}
                        </span>
                      </div>
                    </div>
                  ),
                },
                {
                  key: "stage",
                  header: "Stage",
                  width: "18%",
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
                  width: "14%",
                  align: "right",
                  numeric: true,
                  render: (sub) => (
                    <span className={s.timestamp}>{sub.lastUpdatedLabel}</span>
                  ),
                },
              ]}
            />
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
            minWidth="760px"
            data={snapshot.activeRoles}
            getRowKey={(role) => role.jobId}
            onRowClick={(role) => onSelectRole(role.jobId)}
            columns={[
              {
                key: "role",
                header: "Role",
                width: "36%",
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
                width: "16%",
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
                header: "Commission / candidate",
                width: "15%",
                numeric: true,
                render: (role) => (
                  <span className={s.numCell}>{role.commissionFormatted}</span>
                ),
              },
              {
                key: "candidates",
                header: "Candidates",
                width: "10%",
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
                width: "23%",
                render: (role) => {
                  const activeStages = STAGE_ORDER.filter(
                    ({ key }) => (role.stageBreakdown[key] ?? 0) > 0
                  );
                  return role.totalSubmitted === 1 ? (
                    <div className={s.progressBadgeGroup}>
                      <StagePill
                        stage={activeStages[0]?.stage ?? "submitted"}
                        size="md"
                      />
                    </div>
                  ) : (
                    <div
                      className={s.progressBadgeGroup}
                      title={role.progressSummary}
                    >
                      {activeStages.map(({ key, stage }) => (
                        <StagePill
                          key={key}
                          stage={stage}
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
