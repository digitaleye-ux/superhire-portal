import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { DonutChart } from "@/components/shared/DonutChart";
import { KpiCard } from "@/components/shared/KpiCard";
import { LinkButton } from "@/components/shared/LinkButton";
import { PageHeader } from "@/components/shared/PageHeader";
import { PipelineFunnel } from "@/components/shared/PipelineFunnel";
import { Table } from "@/components/shared/Table";
import { Tag } from "@/components/shared/Tag";
import { formatCandidateStatusLabel, STATUS_TAG_VARIANT } from "@/components/shared/CandidateCard";
import {
  formatInr,
  type MarketplaceCandidate,
  type MarketplaceJob,
} from "@/store";
import type { EmployerDashboardProps } from "./EmployerDashboard.types";
import s from "./EmployerDashboard.module.css";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatUpdatedTime(stageDuration: string): string {
  const cleaned = stageDuration
    .replace(
      /^(Vetted|In stage for|In stage|Shortlisted|Offered|Joined|Closed|Submitted|Updated|Verified)\s+/i,
      ""
    )
    .trim();
  if (!cleaned) return stageDuration;
  if (/^\d+[hdw]$/i.test(cleaned)) return `${cleaned} ago`;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function parseUpdatedMinutes(label: string): number {
  const lower = label.trim().toLowerCase();
  if (lower === "just now") return 0;
  const match = lower.match(/^(\d+)\s*([mhdw])\s*(?:ago)?$/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const value = Number(match[1]);
  switch (match[2]) {
    case "m":
      return value;
    case "h":
      return value * 60;
    case "d":
      return value * 60 * 24;
    case "w":
      return value * 60 * 24 * 7;
    default:
      return Number.MAX_SAFE_INTEGER;
  }
}

export function EmployerDashboard({
  companyName,
  activeMember,
  permissions,
  teamNameById,
  jobs,
  vettedCandidates,
  subscription,
  billingSummary,
  onSelectRole,
  onSelectCandidate,
  onNavigateToCandidates,
  onNavigateToRoles,
  onNavigateToBilling,
}: EmployerDashboardProps) {
  const activeJobs = jobs.filter((j) => j.status === "active");
  const needsReview = vettedCandidates.filter(
    (c) => c.status === "employer-review" || c.status === "under-review"
  );
  const shortlisted = vettedCandidates.filter((c) => c.status === "shortlisted");
  const interviewing = vettedCandidates.filter((c) => c.status === "interview");
  const offered = vettedCandidates.filter((c) => c.status === "offered");
  const joined = vettedCandidates.filter((c) => c.status === "joined");
  const onHold = vettedCandidates.filter((c) => c.status === "on-hold");
  const dropped = vettedCandidates.filter((c) => c.status === "dropped");
  const rejected = vettedCandidates.filter((c) => c.status === "rejected");

  const recentCandidates = [...vettedCandidates]
    .sort((a, b) => {
      const aTime = parseUpdatedMinutes(formatUpdatedTime(a.stageDuration));
      const bTime = parseUpdatedMinutes(formatUpdatedTime(b.stageDuration));
      if (aTime !== bTime) return aTime - bTime;
      const aRev = a.status === "employer-review" || a.status === "under-review" ? 0 : 1;
      const bRev = b.status === "employer-review" || b.status === "under-review" ? 0 : 1;
      return aRev - bRev;
    })
    .slice(0, 5);

  const shortlistCount = vettedCandidates.filter(
    (c) => c.earningModel === "shortlist" && c.status !== "employer-review" && c.status !== "under-review" && c.status !== "rejected"
  ).length;
  const closureVerifiedCount = vettedCandidates.filter(
    (c) => c.earningModel === "closure" && c.status === "joined" && c.retentionVerified
  ).length;
  const inRetentionCandidates = joined.filter(
    (c) => c.earningModel === "closure" && !c.retentionVerified
  );
  const confirmedHireCandidates = joined.filter(
    (c) => c.earningModel !== "closure" || Boolean(c.retentionVerified)
  );

  const totalOpenings = jobs.reduce((sum, j) => sum + j.openings, 0);
  const totalFilled = jobs.reduce((sum, j) => sum + j.filledCount, 0);
  const shortlistedByMe = vettedCandidates.filter(
    (c) => c.shortlistedByName === activeMember.name
  ).length;
  const progressedCount =
    shortlisted.length + interviewing.length + offered.length + joined.length;
  const shortlistRate =
    vettedCandidates.length > 0
      ? Math.round((progressedCount / vettedCandidates.length) * 100)
      : 0;
  const creditsRemaining = subscription
    ? Math.max(0, subscription.totalCredits - subscription.usedCredits)
    : 0;

  return (
    <div className={s.page}>
      <PageHeader title="Overview" />

      <div className={s.container}>
        {/* Section 01 — Performance Overview */}
        <section className={s.section} aria-label="Hiring overview">
          <div className={s.kpiGrid}>
            {activeMember.role === "reviewer" ? (
              <>
                <KpiCard
                  label="Assigned roles"
                  value={jobs.length}
                  subtext={`${activeJobs.length} active`}
                  onClick={onNavigateToRoles}
                />
                <KpiCard
                  label="Needs your review"
                  value={needsReview.length}
                  subtext="Cleared SuperHire vetting"
                  onClick={() =>
                    onNavigateToCandidates(["employer-review", "under-review"])
                  }
                />
                <KpiCard
                  label="Shortlisted by you"
                  value={shortlistedByMe}
                  subtext="Across assigned roles"
                  onClick={() =>
                    onNavigateToCandidates([
                      "shortlisted",
                      "interview",
                      "offered",
                      "joined",
                    ])
                  }
                />
                <KpiCard
                  label="In interview"
                  value={interviewing.length}
                  subtext={`${offered.length} ${offered.length === 1 ? "offer" : "offers"} extended`}
                  onClick={() => onNavigateToCandidates(["interview"])}
                />
              </>
            ) : (
              <>
                <KpiCard
                  label="Needs review"
                  value={needsReview.length}
                  subtext="Awaiting shortlist decision"
                  onClick={() =>
                    onNavigateToCandidates(["employer-review", "under-review"])
                  }
                />
                <KpiCard
                  label="Active roles"
                  value={activeJobs.length}
                  subtext={`${totalFilled} of ${totalOpenings} openings filled`}
                  onClick={onNavigateToRoles}
                />
                <KpiCard
                  label="In interview"
                  value={interviewing.length}
                  subtext={`${offered.length} ${offered.length === 1 ? "offer" : "offers"} extended`}
                  onClick={() => onNavigateToCandidates(["interview"])}
                />
                {permissions.canViewBillingAndSpend && subscription ? (
                  <KpiCard
                    label="Interview credits"
                    value={
                      <span className={s.creditsValueInline}>
                        <span>{creditsRemaining}</span>
                        <span className={s.creditsUnitInline}>
                          / {subscription.totalCredits}
                        </span>
                      </span>
                    }
                    subtext="credits remaining"
                    onClick={onNavigateToBilling}
                  />
                ) : (
                  <KpiCard
                    label="Shortlist rate"
                    value={`${shortlistRate}%`}
                    subtext={`${progressedCount} of ${vettedCandidates.length} vetted`}
                    onClick={() =>
                      onNavigateToCandidates([
                        "shortlisted",
                        "interview",
                        "offered",
                        "joined",
                      ])
                    }
                  />
                )}
              </>
            )}
          </div>
        </section>

        {/* Section 02 — Candidate Pipeline */}
        <section className={s.section} aria-labelledby="emp-sec-pipeline">
          <div className={s.sectionHeader}>
            <h2 id="emp-sec-pipeline" className={s.sectionTitle}>
              Candidate pipeline
            </h2>
            <LinkButton
              size="md"
              arrow
              onClick={() => onNavigateToCandidates(undefined)}
            >
              View all candidates
            </LinkButton>
          </div>

          <PipelineFunnel
            ariaLabel="Candidate pipeline"
            layout="chart"
            stages={[
              {
                id: "employer-review",
                label: "Needs review",
                count: needsReview.length,
                description: "Vetted by SuperHire, awaiting shortlist decision",
                color: "var(--color-bg-brand)",
                onClick: () =>
                  onNavigateToCandidates(["employer-review", "under-review"]),
              },
              {
                id: "shortlisted",
                label: "Shortlisted",
                count: shortlisted.length,
                description: "Shortlisted for direct candidate coordination",
                color: "color-mix(in srgb, var(--color-fg-info) 72%, transparent)",
                onClick: () => onNavigateToCandidates(["shortlisted"]),
              },
              {
                id: "interview",
                label: "Interviews",
                count: interviewing.length,
                description: "Actively interviewing with hiring team",
                color: "var(--color-fg-info)",
                onClick: () => onNavigateToCandidates(["interview"]),
              },
              {
                id: "offer",
                label: "Offer",
                count: offered.length,
                description: "Formal offer extended",
                color: "var(--color-border-success)",
                onClick: () => onNavigateToCandidates(["offered"]),
              },
              {
                id: "joined",
                label: "Joined",
                count: joined.length,
                description:
                  inRetentionCandidates.length > 0
                    ? `${confirmedHireCandidates.length} confirmed · ${inRetentionCandidates.length} in 30d guarantee`
                    : `Joined ${companyName}`,
                color: "var(--color-fg-success)",
                onClick: () => onNavigateToCandidates(["joined"]),
              },
              {
                id: "on-hold",
                label: "On hold",
                count: onHold.length,
                description: "Evaluation temporarily paused",
                color: "var(--color-border-warning)",
                onClick: () => onNavigateToCandidates(["on-hold"]),
              },
              {
                id: "dropped",
                label: "Dropped",
                count: dropped.length,
                description: "No-show at interview or offer declined",
                color: "var(--color-border-strong)",
                onClick: () => onNavigateToCandidates(["dropped"]),
              },
              {
                id: "rejected",
                label: "Rejected",
                count: rejected.length,
                description: "Not moving forward",
                color: "var(--color-fg-danger)",
                onClick: () => onNavigateToCandidates(["rejected"]),
              },
            ]}
          />
        </section>

        {/* Section 03 (Hiring Spend - Super Admin only) + Section 04 (Recent Vetted Candidates) */}
        <div className={permissions.canViewBillingAndSpend ? s.twoColSplit : undefined}>
          {permissions.canViewBillingAndSpend && (
            <section
              className={`${s.section} ${s.earningsSection}`}
              aria-labelledby="emp-sec-spend"
            >
              <div className={s.sectionHeader}>
                <h2 id="emp-sec-spend" className={s.sectionTitle}>
                  Hiring spend
                </h2>
                <LinkButton size="md" arrow onClick={onNavigateToBilling}>
                  View billing
                </LinkButton>
              </div>

              <div className={`${s.surfaceCard} ${s.earningsSurfaceCard}`}>
                <div className={s.earningsRoot}>
                  <DonutChart
                    title="Spend split by model"
                    hero
                    legendDetail
                    size={220}
                    thickness={24}
                    totalOverline="Total spend"
                    formatValue={formatInr}
                    data={[
                      {
                        label: "Closure",
                        legendLabel: "Pay per closure",
                        value: billingSummary.closureSpend,
                        detail: `${closureVerifiedCount} ${closureVerifiedCount === 1 ? "hire" : "hires"}`,
                        color: "var(--color-fg-info-accent)",
                      },
                      {
                        label: "Shortlist",
                        legendLabel: "Pay per shortlist",
                        value: billingSummary.shortlistSpend,
                        detail: `${shortlistCount} ${shortlistCount === 1 ? "shortlist" : "shortlists"}`,
                        color: "var(--color-border-info-subtle)",
                      },
                    ]}
                  />
                </div>
              </div>
            </section>
          )}

          <section
            className={`${s.section} ${s.recentProgressSection}`}
            aria-labelledby="emp-sec-recent"
          >
            <div className={s.sectionHeader}>
              <h2 id="emp-sec-recent" className={s.sectionTitle}>
                Recent candidate updates
              </h2>
            </div>

            <div className={`${s.surfaceCard} ${s.recentProgressCard}`}>
              <Table<MarketplaceCandidate>
                embedded
                ariaLabel="Recent candidate updates"
                minWidth="680px"
                data={recentCandidates}
                emptyState="No vetted candidates yet"
                getRowKey={(c) => c.id}
                onRowClick={(c) => onSelectCandidate(c.id)}
                columns={[
                  {
                    key: "candidate",
                    header: "Candidate",
                    width: "256px",
                    render: (c) => (
                      <div className={s.candidateIdentity}>
                        <Avatar
                          initials={getInitials(c.name)}
                          size="sm"
                          variant={getAvatarVariant(c.name)}
                        />
                        <span className={s.candidateName} title={c.name}>
                          {c.name}
                        </span>
                      </div>
                    ),
                  },
                  {
                    key: "role",
                    header: "Role",
                    render: (c) => {
                      const jobTeamId = jobs.find((j) => j.id === c.jobId)?.teamId;
                      const teamLabel = jobTeamId
                        ? teamNameById[jobTeamId] ?? "General"
                        : "General";
                      return (
                        <div className={s.roleCell}>
                          <div className={s.candidateTextCol}>
                            <span className={s.roleTitleText} title={c.role}>
                              {c.role}
                            </span>
                            <span className={s.roleCompanyText}>
                              {teamLabel}
                            </span>
                          </div>
                        </div>
                      );
                    },
                  },
                  {
                    key: "stage",
                    header: "Stage",
                    width: "152px",
                    align: "right",
                    render: (c) => {
                      const isNeedsReview =
                        c.status === "employer-review" ||
                        c.status === "under-review";
                      return (
                        <Badge
                          variant={
                            isNeedsReview ? "brand" : STATUS_TAG_VARIANT[c.status]
                          }
                          size="md"
                        >
                          {isNeedsReview
                            ? "Needs review"
                            : formatCandidateStatusLabel(
                              c.status,
                              c.status === "dropped"
                                ? c.droppedAtStage
                                : c.rejectedAtStage,
                              c.status === "dropped"
                                ? c.droppedAtRound
                                : c.rejectedAtRound
                            )}
                        </Badge>
                      );
                    },
                  },
                  {
                    key: "updated",
                    header: "Updated",
                    width: "128px",
                    align: "right",
                    numeric: true,
                    render: (c) => (
                      <span className={`${s.timestamp} text-style-label-2`}>
                        {formatUpdatedTime(c.stageDuration)}
                      </span>
                    ),
                  },
                ]}
              />

              <div className={s.recentProgressFooter}>
                <span className={`${s.recentProgressFooterText} text-style-label-3`}>
                  Showing {recentCandidates.length} of {vettedCandidates.length} vetted candidates
                </span>
                <LinkButton
                  size="sm"
                  arrow
                  onClick={() => onNavigateToCandidates(undefined)}
                >
                  View all
                </LinkButton>
              </div>
            </div>
          </section>
        </div>

        {/* Section 05 — Open Roles */}
        <section className={s.section} aria-labelledby="emp-sec-roles">
          <div className={s.sectionHeader}>
            <h2 id="emp-sec-roles" className={s.sectionTitle}>
              {permissions.role === "reviewer" ? "Assigned roles" : "Open roles"}
            </h2>
            <LinkButton size="md" arrow onClick={onNavigateToRoles}>
              {permissions.canManageJobs ? "Manage roles" : "View roles"}
            </LinkButton>
          </div>

          <Table<MarketplaceJob>
            ariaLabel="Open roles"
            minWidth="860px"
            data={jobs}
            emptyState={
              permissions.role === "reviewer"
                ? "No roles assigned to you yet"
                : "No open roles yet"
            }
            getRowKey={(job) => job.id}
            onRowClick={(job) => onSelectRole(job.id)}
            columns={[
              {
                key: "role",
                header: "Role",
                width: "36%",
                render: (job) => (
                  <div className={s.roleCell}>
                    <div className={s.candidateTextCol}>
                      <span className={s.roleTitleText} title={job.role}>
                        {job.role}
                      </span>
                      <span className={s.roleCompanyText}>
                        {job.teamId ? teamNameById[job.teamId] ?? "General" : "General"}
                      </span>
                    </div>
                  </div>
                ),
              },
              ...(permissions.canViewFeeAmounts
                ? [
                  {
                    key: "model",
                    header: "Fee model",
                    width: "156px",
                    align: "right" as const,
                    render: (job: MarketplaceJob) => (
                      <Tag variant="neutral" size="md">
                        {job.earningModel === "closure"
                          ? "Pay per closure"
                          : "Pay per shortlist"}
                      </Tag>
                    ),
                  },
                  {
                    key: "fee",
                    header: "Fee",
                    width: "110px",
                    numeric: true,
                    render: (job: MarketplaceJob) => (
                      <span className={s.numCell}>{job.commission}</span>
                    ),
                  },
                ]
                : []),
              {
                key: "candidates",
                header: "Vetted",
                width: "108px",
                align: "center",
                numeric: true,
                render: (job) => (
                  <span className={s.candidateCountCell}>
                    {vettedCandidates.filter((c) => c.jobId === job.id).length}
                  </span>
                ),
              },
              {
                key: "progress",
                header: "Progress",
                render: (job) => {
                  const roleCands = vettedCandidates.filter((c) => c.jobId === job.id);
                  const rev = roleCands.filter(
                    (c) => c.status === "employer-review" || c.status === "under-review"
                  ).length;
                  const act = roleCands.filter(
                    (c) =>
                      c.status === "shortlisted" ||
                      c.status === "interview" ||
                      c.status === "offered"
                  ).length;
                  const hired = roleCands.filter((c) => c.status === "joined").length;

                  return (
                    <div className={s.progressBadgeGroup}>
                      <Badge
                        variant={
                          job.status === "active"
                            ? "success"
                            : job.status === "paused"
                              ? "warning"
                              : "danger"
                        }
                        size="md"
                      >
                        {job.status === "active"
                          ? "Active"
                          : job.status === "paused"
                            ? "Paused"
                            : "Closed"}
                      </Badge>
                      {rev > 0 && (
                        <Badge variant="brand" size="md" count={rev}>
                          Needs review
                        </Badge>
                      )}
                      {act > 0 && (
                        <Badge variant="info" size="md" count={act}>
                          In pipeline
                        </Badge>
                      )}
                      {hired > 0 && (
                        <Badge variant="success" size="md" count={hired}>
                          Joined
                        </Badge>
                      )}
                    </div>
                  );
                },
              },
            ]}
          />
        </section>
      </div>
    </div>
  );
}

export default EmployerDashboard;
