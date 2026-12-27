import { useMemo } from "react";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { KpiCard } from "@/components/shared/KpiCard";
import { LinkButton } from "@/components/shared/LinkButton";
import { PipelineFunnel } from "@/components/shared/PipelineFunnel";
import { Table, type TableColumn } from "@/components/shared/Table";
import { Tag } from "@/components/shared/Tag";
import {
  formatInr,
  selectEmployerAccounts,
  selectPendingSuperHireVetting,
  selectRecruiterAccounts,
  selectRecruiterPayouts,
  type EscalationTicket,
  type MarketplaceCandidate,
  type MarketplaceState,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalOverviewProps {
  store: MarketplaceState;
  onNavigate: (tab: string) => void;
  onOpenCandidate: (candidateId: number) => void;
  onOpenEscalation: (ticketId: string) => void;
}

const CATEGORY_LABEL: Record<EscalationTicket["category"], string> = {
  "credit-dispute": "Credit dispute",
  "stalled-review": "Stalled review",
  "retention-due": "Retention due",
  "plan-override": "Plan override",
  "profile-issue": "Profile / KYC",
  "bypass-alert": "Bypass alert",
};

export function InternalOverview({
  store,
  onNavigate,
  onOpenCandidate,
  onOpenEscalation,
}: InternalOverviewProps) {
  const vettingQueue = useMemo(() => selectPendingSuperHireVetting(store), [store]);
  const employers = useMemo(() => selectEmployerAccounts(store), [store]);
  const recruiters = useMemo(() => selectRecruiterAccounts(store), [store]);
  const payouts = useMemo(() => selectRecruiterPayouts(store), [store]);

  const openEscalations = useMemo(
    () =>
      (store.escalations ?? []).filter(
        (t) => t.status === "open" || t.status === "in-progress"
      ),
    [store.escalations]
  );

  const activeRolesCount = useMemo(
    () => store.jobs.filter((j) => j.status === "active").length,
    [store.jobs]
  );

  const totalCreditsUsed = useMemo(
    () => employers.reduce((acc, e) => acc + e.subscription.usedCredits, 0),
    [employers]
  );
  const totalCreditsPool = useMemo(
    () => employers.reduce((acc, e) => acc + e.subscription.totalCredits, 0),
    [employers]
  );

  const pendingPayoutTotal = useMemo(
    () =>
      payouts
        .filter((p) => p.status === "ready" || p.status === "processing")
        .reduce((acc, p) => acc + p.amount, 0),
    [payouts]
  );

  const submittedCount = store.candidates.length;
  const employerReviewCount = store.candidates.filter(
    (c) => c.status === "employer-review" || c.status === "under-review"
  ).length;
  const shortlistedCount = store.candidates.filter(
    (c) => c.status === "shortlisted"
  ).length;
  const interviewCount = store.candidates.filter(
    (c) => c.status === "interview"
  ).length;
  const offeredCount = store.candidates.filter((c) => c.status === "offered").length;
  const joinedCount = store.candidates.filter((c) => c.status === "joined").length;
  const onHoldCount = store.candidates.filter((c) => c.status === "on-hold").length;
  const droppedCount = store.candidates.filter((c) => c.status === "dropped").length;
  const rejectedCount = store.candidates.filter((c) => c.status === "rejected").length;

  const urgentVetting = vettingQueue.slice(0, 5);
  const urgentEscalations = openEscalations.slice(0, 5);

  const severityVariant = (sev: EscalationTicket["severity"]) => {
    if (sev === "critical") return "danger" as const;
    if (sev === "high") return "warning" as const;
    return "neutral" as const;
  };

  const vettingColumns: TableColumn<MarketplaceCandidate>[] = [
    {
      key: "candidate",
      header: "Candidate",
      render: (c) => (
        <div className={s.inlineRow}>
          <Avatar
            initials={c.initials}
            size="sm"
            variant={getAvatarVariant(c.name)}
          />
          <div className={s.stackXs}>
            <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>
              {c.name}
            </span>
            <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
              {c.company} · {c.role}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (c) => (
        <Badge
          variant={
            c.vettingDecision === "changes-requested" ? "warning" : "brand"
          }
          size="sm"
        >
          {c.vettingDecision === "changes-requested"
            ? "Changes requested"
            : "Needs vetting"}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      width: "84px",
      render: (c) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            onOpenCandidate(c.id);
          }}
        >
          Vet
        </Button>
      ),
    },
  ];

  const escalationColumns: TableColumn<EscalationTicket>[] = [
    {
      key: "issue",
      header: "Escalation",
      render: (esc) => (
        <div className={s.stackXs}>
          <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>
            {esc.title}
          </span>
          <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
            {esc.id}
            {esc.company ? ` · ${esc.company}` : ""} · {esc.createdAtLabel}
          </span>
        </div>
      ),
    },
    {
      key: "category",
      header: "Type",
      render: (esc) => (
        <Tag variant="neutral" size="sm">
          {CATEGORY_LABEL[esc.category]}
        </Tag>
      ),
    },
    {
      key: "severity",
      header: "Priority",
      render: (esc) => (
        <Badge variant={severityVariant(esc.severity)} size="sm">
          {esc.severity}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      width: "96px",
      render: (esc) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            onOpenEscalation(esc.id);
          }}
        >
          Resolve
        </Button>
      ),
    },
  ];

  return (
    <div className={s.overviewPage}>
      {/* Section 01 — KPI Overview (mirrors EmployerDashboard & RecruiterDashboard) */}
      <section className={s.section} aria-label="Marketplace KPIs">
        <div className={s.kpiGrid}>
          <KpiCard
            label="Vetting queue"
            value={vettingQueue.length}
            subtext="awaiting double-vetting"
            onClick={() => onNavigate("vetting")}
          />
          <KpiCard
            label="Open escalations"
            value={openEscalations.length}
            subtext={`${openEscalations.filter((e) => e.severity === "critical").length} critical priority`}
            onClick={() => onNavigate("escalations")}
          />
          <KpiCard
            label="Active roles"
            value={activeRolesCount}
            subtext={`${employers.length} employers · ${recruiters.length} recruiters`}
            onClick={() => onNavigate("roles")}
          />
          <KpiCard
            label="Credits consumed"
            value={
              <span className={s.creditsValueInline}>
                <span>{totalCreditsUsed}</span>
                <span className={s.creditsUnitInline}>/ {totalCreditsPool}</span>
              </span>
            }
            subtext={`${formatInr(pendingPayoutTotal)} due`}
            onClick={() => onNavigate("finance")}
          />
        </div>
      </section>

      {/* Section 02 — Candidate Pipeline (exact chart layout from EmployerDashboard) */}
      <section className={s.section} aria-labelledby="int-sec-pipeline">
        <div className={s.sectionHeader}>
          <h2 id="int-sec-pipeline" className={s.sectionTitle}>
            Candidate pipeline
          </h2>
          <LinkButton size="md" arrow onClick={() => onNavigate("vetting")}>
            Open workstation
          </LinkButton>
        </div>

        <PipelineFunnel
          ariaLabel="Double-vetting marketplace pipeline"
          layout="chart"
          stages={[
            {
              id: "superhire-review",
              label: "Vetting queue",
              count: vettingQueue.length,
              description: "Submitted by recruiters, awaiting SuperHire vetting",
              color: "var(--color-bg-brand)",
              onClick: () => onNavigate("vetting"),
            },
            {
              id: "employer-review",
              label: "Employer review",
              count: employerReviewCount,
              description: "Passed double-vetting, awaiting employer shortlist",
              color: "color-mix(in srgb, var(--color-fg-info) 45%, transparent)",
              onClick: () => onNavigate("vetting"),
            },
            {
              id: "shortlisted",
              label: "Shortlisted",
              count: shortlistedCount,
              description: "Shortlisted by hiring team",
              color: "color-mix(in srgb, var(--color-fg-info) 72%, transparent)",
              onClick: () => onNavigate("vetting"),
            },
            {
              id: "interview",
              label: "Interviews",
              count: interviewCount,
              description: "Active interview rounds",
              color: "var(--color-fg-info)",
              onClick: () => onNavigate("vetting"),
            },
            {
              id: "offer",
              label: "Offer",
              count: offeredCount,
              description: "Formal offer extended",
              color: "var(--color-border-success)",
              onClick: () => onNavigate("vetting"),
            },
            {
              id: "joined",
              label: "Joined",
              count: joinedCount,
              description: "Placement confirmed",
              color: "var(--color-fg-success)",
              onClick: () => onNavigate("vetting"),
            },
            {
              id: "on-hold",
              label: "On hold",
              count: onHoldCount,
              description: "Paused by employer or admin",
              color: "var(--color-border-warning)",
              onClick: () => onNavigate("vetting"),
            },
            {
              id: "dropped",
              label: "Dropped",
              count: droppedCount,
              description: "No-show or declined offer",
              color: "var(--color-border-strong)",
              onClick: () => onNavigate("vetting"),
            },
            {
              id: "rejected",
              label: "Rejected",
              count: rejectedCount,
              description: "Rejected at vetting or employer review",
              color: "var(--color-fg-danger)",
              onClick: () => onNavigate("vetting"),
            },
          ]}
          footerItems={[
            { count: submittedCount, label: "total marketplace candidates" },
            { count: employers.length, label: "active employers" },
            { count: recruiters.length, label: "recruiters" },
          ]}
        />
      </section>

      {/* Section 03 — Vetting Queue & Escalations (real Table components, matching EmployerDashboard) */}
      <div className={s.splitGrid}>
        <section className={s.section} aria-labelledby="int-sec-vetting">
          <div className={s.sectionHeader}>
            <h2 id="int-sec-vetting" className={s.sectionTitle}>
              Double-vetting queue
            </h2>
            <LinkButton size="md" arrow onClick={() => onNavigate("vetting")}>
              View all ({vettingQueue.length})
            </LinkButton>
          </div>
          <Table
            columns={vettingColumns}
            data={urgentVetting}
            getRowKey={(c) => c.id}
            onRowClick={(c) => onOpenCandidate(c.id)}
            density="compact"
            stickyHeader={false}
            ariaLabel="Double-vetting queue"
            emptyState={
              <EmptyState
                size="sm"
                title="Queue is clear"
                description="New recruiter submissions will land here for double-vetting."
              />
            }
          />
        </section>

        <section className={s.section} aria-labelledby="int-sec-escalations">
          <div className={s.sectionHeader}>
            <h2 id="int-sec-escalations" className={s.sectionTitle}>
              Active escalations
            </h2>
            <LinkButton size="md" arrow onClick={() => onNavigate("escalations")}>
              View all ({openEscalations.length})
            </LinkButton>
          </div>
          <Table
            columns={escalationColumns}
            data={urgentEscalations}
            getRowKey={(e) => e.id}
            onRowClick={(e) => onOpenEscalation(e.id)}
            density="compact"
            stickyHeader={false}
            ariaLabel="Active escalations"
            emptyState={
              <EmptyState
                size="sm"
                title="No active escalations"
                description="Everything across employers and recruiters is running smoothly."
              />
            }
          />
        </section>
      </div>
    </div>
  );
}
