import { useSyncExternalStore } from "react";
import type { CandidateStatus } from "@/components/shared/CandidateCard";
import type { JobDetailCompany } from "@/components/recruiter/JobDetail";
import type { CandidateFormValues } from "@/components/recruiter/SubmitCandidate";
import { formatLocations, formatPackage, locationsTitle } from "@/lib/format";
import type { CandidateNote, InterviewRoundUpdate, NoteVisibility, TimelineStage } from "@/proto/candidate-panel/data";
import { saveSubmittedCandidateProfile } from "@/proto/candidate-profile/profileData";
import {
  canMemberAccessJob,
  canMemberManageJob,
  canMemberTransitionCandidate,
  CLOSURE_FEE_RATE,
  EMPLOYER_ROLE_LABEL,
  getEmployerPermissions,
  getEstimatedClosureFeeRange,
  getSubscriptionPlanConfig,
} from "./employerPermissions";
import type {
  AdminAuditEntry,
  CreateJobInput,
  EmployerAccountRecord,
  EmployerAccountStatus,
  EmployerBillingProfile,
  EmployerBillableRecord,
  EmployerJobStatus,
  EmployerMember,
  EmployerNotificationSettings,
  EmployerRole,
  EmployerSubscriptionPlanId,
  EmployerTeam,
  EscalationCategory,
  EscalationSeverity,
  EscalationStatus,
  EscalationTicket,
  InternalPortalSettings,
  InternalTeamMember,
  MarketplaceCandidate,
  MarketplaceJob,
  MarketplaceState,
  PortalMode,
  RecruiterAccount,
  RecruiterKycStatus,
  RecruiterPayoutRecord,
  RecruiterSettingsState,
  StageTransitionInput,
} from "./marketplace.types";
import {
  buildSeedEmployerAccounts,
  buildSeedEscalations,
  INTERNAL_SEED_AUDIT_LOG,
  INTERNAL_SEED_NOTIFICATIONS,
  INTERNAL_SEED_RECRUITERS,
  INTERNAL_SEED_TEAM,
} from "./internalSeedData";
import { INTERNAL_ROLE_LABEL, getInternalPermissions } from "./internalPermissions";
import {
  createInitialMarketplaceState,
  formatInr,
  GOOGLE_SEED_MEMBERS,
  GOOGLE_SEED_TEAMS,
  logoUrl,
} from "./seedData";

const STORAGE_KEY = "superhire_marketplace_v1";
const SESSION_MEMBER_KEY = "superhire_active_employer_member_v1";
const SESSION_INTERNAL_MEMBER_KEY = "superhire_active_internal_member_v1";
const CHANNEL_NAME = "superhire_marketplace_sync_v1";
const STORE_VERSION = 19;

function parseRelativeMinutes(time: string): number {
  const lower = time.trim().toLowerCase();
  if (lower === "just now") return 0;
  const match = lower.match(/^(\d+)\s*([mhdw])\s+ago$/);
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

function todayIso(): string {
  return "2026-12-08";
}

function todayLabel(): string {
  return "8 Dec";
}

function formatIsoDateLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (!Number.isFinite(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function hydrateMarketplaceState(parsed: MarketplaceState): MarketplaceState {
  if (
    parsed.version >= STORE_VERSION &&
    Array.isArray(parsed.employerTeams) &&
    Array.isArray(parsed.employerMembers) &&
    Array.isArray(parsed.employerAccounts) &&
    Array.isArray(parsed.recruiterAccounts) &&
    Array.isArray(parsed.internalTeamMembers) &&
    Array.isArray(parsed.escalations) &&
    Array.isArray(parsed.auditLog) &&
    parsed.activeEmployerMemberId &&
    parsed.employerSubscription
  ) {
    return parsed;
  }

  const seed = createInitialMarketplaceState();
  const seedJobById = new Map(seed.jobs.map((j) => [j.id, j]));
  const existingJobIds = new Set(parsed.jobs.map((j) => j.id));
  const missingSeedJobs = seed.jobs.filter((j) => !existingJobIds.has(j.id));

  const seedCandById = new Map(seed.candidates.map((c) => [c.id, c]));
  const existingCandIds = new Set(parsed.candidates.map((c) => c.id));
  const missingSeedCandidates = seed.candidates.filter(
    (c) => !existingCandIds.has(c.id)
  );
  const existingInvoiceIds = new Set((parsed.invoices ?? []).map((i) => i.id));
  const seedInvoiceById = new Map(seed.invoices.map((i) => [i.id, i]));
  const missingSeedInvoices = seed.invoices.filter(
    (i) => !existingInvoiceIds.has(i.id)
  );
  const existingTeamIds = new Set((parsed.employerTeams ?? []).map((t) => t.id));
  const missingSeedTeams = seed.employerTeams.filter(
    (t) => !existingTeamIds.has(t.id)
  );
  const existingMemberIds = new Set((parsed.employerMembers ?? []).map((m) => m.id));
  const missingSeedMembers = seed.employerMembers.filter(
    (m) => !existingMemberIds.has(m.id)
  );
  const existingNotifIds = new Set((parsed.notifications ?? []).map((n) => n.id));
  const missingSeedNotifications = seed.notifications.filter(
    (n) => !existingNotifIds.has(n.id)
  );

  const mergedTeams = [
    ...(Array.isArray(parsed.employerTeams) && parsed.employerTeams.length > 0
      ? parsed.employerTeams
      : GOOGLE_SEED_TEAMS),
    ...(Array.isArray(parsed.employerTeams) && parsed.employerTeams.length > 0
      ? missingSeedTeams
      : []),
  ];

  const mergedMembers = [
    ...(Array.isArray(parsed.employerMembers) && parsed.employerMembers.length > 0
      ? parsed.employerMembers
      : GOOGLE_SEED_MEMBERS),
    ...(Array.isArray(parsed.employerMembers) && parsed.employerMembers.length > 0
      ? missingSeedMembers
      : []),
  ].map((m) =>
    m.role === "super-admin"
      ? {
          ...m,
          teamIds: Array.from(new Set([...m.teamIds, ...mergedTeams.map((t) => t.id)])),
        }
      : m
  );

  return {
    ...parsed,
    version: STORE_VERSION,
    employerSubscription: parsed.employerSubscription
      ? {
          ...parsed.employerSubscription,
          totalCredits: getSubscriptionPlanConfig(parsed.employerSubscription)
            .totalCredits,
        }
      : seed.employerSubscription,
    recruiterSettings: parsed.recruiterSettings ?? seed.recruiterSettings,
    employerTeams: mergedTeams,
    employerMembers: mergedMembers,
    activeEmployerMemberId: parsed.activeEmployerMemberId || "emp-sa-arvind",
    employerAccounts:
      Array.isArray(parsed.employerAccounts) && parsed.employerAccounts.length > 0
        ? parsed.employerAccounts
        : buildSeedEmployerAccounts(),
    recruiterAccounts:
      Array.isArray(parsed.recruiterAccounts) && parsed.recruiterAccounts.length > 0
        ? parsed.recruiterAccounts
        : INTERNAL_SEED_RECRUITERS,
    recruiterPayoutOverrides: parsed.recruiterPayoutOverrides ?? {},
    internalTeamMembers:
      Array.isArray(parsed.internalTeamMembers) && parsed.internalTeamMembers.length > 0
        ? parsed.internalTeamMembers
        : INTERNAL_SEED_TEAM,
    activeInternalMemberId: parsed.activeInternalMemberId || "int-sa-ashik",
    internalSettings: parsed.internalSettings ?? {
      autoApproveVettingDemo: false,
      vettingSlaHours: 24,
      stalledReviewDays: 5,
    },
    escalations:
      Array.isArray(parsed.escalations) && parsed.escalations.length > 0
        ? parsed.escalations
        : buildSeedEscalations(),
    auditLog:
      Array.isArray(parsed.auditLog) && parsed.auditLog.length > 0
        ? parsed.auditLog
        : INTERNAL_SEED_AUDIT_LOG,
    claimedJobIds: Array.from(
      new Set([...(parsed.claimedJobIds ?? []), ...seed.claimedJobIds])
    ),
    invoices: [
      ...missingSeedInvoices,
      ...(parsed.invoices ?? []).map((inv) => {
        const seeded = seedInvoiceById.get(inv.id);
        return seeded
          ? { ...inv, billingPeriodLabel: seeded.billingPeriodLabel }
          : inv;
      }),
    ],
    notifications: [
      ...(parsed.notifications ?? []),
      ...missingSeedNotifications,
      ...((parsed.notifications ?? []).some((n) => n.portal === "internal")
        ? []
        : INTERNAL_SEED_NOTIFICATIONS),
    ].sort((a, b) => parseRelativeMinutes(a.time) - parseRelativeMinutes(b.time)),
    jobs: [
      ...parsed.jobs.map((j) => {
        const seeded = seedJobById.get(j.id);
        const syncSeedStatus =
          seeded && (j.id === 102 || j.id === 107 || j.id === 109);
        return {
          ...j,
          status:
            j.filledCount >= j.openings && j.openings > 0
              ? ("closed" as const)
              : syncSeedStatus
                ? seeded.status
                : j.status,
          badge: syncSeedStatus ? seeded.badge : j.badge,
          teamId: j.teamId ?? seeded?.teamId,
          reviewerIds: j.reviewerIds ?? seeded?.reviewerIds ?? [],
          createdByMemberId: j.createdByMemberId ?? seeded?.createdByMemberId,
        };
      }),
      ...missingSeedJobs,
    ],
    candidates: [
      ...parsed.candidates.map((c) => {
        const seeded = seedCandById.get(c.id);
        const actActor = c.activities
          ?.find((a) => a.title.toLowerCase().includes("shortlisted") && a.detail?.includes("Updated by "))
          ?.detail?.split("Updated by ")[1]
          ?.trim();
        const parsedName = actActor?.replace(/\s*\([^)]+\)\s*$/, "").trim();
        const parsedRole = actActor?.match(/\(([^)]+)\)/)?.[1];
        const hydratedStages = seeded
          ? c.stages.map((st) => {
              const seedSt = seeded.stages.find((s) => s.step === st.step);
              const nextSt =
                st.step === 3 &&
                st.updateText?.includes("Coordinating availability for Round 1 technical interview") &&
                seedSt?.updateText
                  ? { ...st, updateText: seedSt.updateText }
                  : st;
              if (nextSt.roundUpdates && nextSt.roundUpdates.length > 0) {
                const isLegacyInterviewCopy =
                  st.key === "interview" &&
                  nextSt.roundUpdates.some((r) =>
                    /Round 1 completed — Passed|Calendar invite sent to|Scheduled interview invite —|Round 1 technical screening cleared|Scorecard in review with hiring panel|Portfolio & craft walkthrough cleared|Systems & product critique round cleared|Leadership & team fit round cleared|architecture & deep-dive cleared|hiring manager & culture fit cleared/i.test(
                      r.updateText
                    )
                  );
                if (isLegacyInterviewCopy && seedSt?.roundUpdates) {
                  return {
                    ...nextSt,
                    updateText: seedSt.updateText ?? nextSt.updateText,
                    roundUpdates: seedSt.roundUpdates,
                  };
                }
                return nextSt;
              }
              return seedSt?.roundUpdates
                ? { ...nextSt, roundUpdates: seedSt.roundUpdates }
                : nextSt;
            })
          : c.stages;
        const derivedInterviewRound = (() => {
          const interviewSt = hydratedStages.find((st) => st.key === "interview");
          if (interviewSt?.roundUpdates?.length) {
            return Math.max(...interviewSt.roundUpdates.map((r) => r.round));
          }
          return seeded?.interviewRound;
        })();
        const isStaleJustNow =
          typeof c.stageDuration === "string" &&
          c.stageDuration.toLowerCase().includes("just now") &&
          Boolean(seeded?.stageDuration);
        return {
          ...c,
          stageDuration: isStaleJustNow ? seeded!.stageDuration : c.stageDuration,
          commission: seeded?.commission ?? c.commission,
          commissionAmount: seeded?.commissionAmount ?? c.commissionAmount,
          stages: hydratedStages,
          recruiterPrivateNotes:
            c.recruiterPrivateNotes &&
            c.recruiterPrivateNotes.length > 0 &&
            !(
              c.id === 23 &&
              (c.recruiterPrivateNotes.every((n) => n.id === "rn1" || n.id === "rn2") ||
                c.recruiterPrivateNotes.some(
                  (n) =>
                    n.id === "rn-ishaan-1" &&
                    (n.visibility !== "private" ||
                      n.text.includes("Strong hands-on Kubernetes"))
                ))
            )
              ? c.recruiterPrivateNotes
              : seeded?.recruiterPrivateNotes ?? [],
          interviewRound: c.interviewRound ?? derivedInterviewRound,
          shortlistedDateIso: seeded?.shortlistedDateIso ?? c.shortlistedDateIso,
          joinedDateIso: seeded?.joinedDateIso ?? c.joinedDateIso,
          retentionVerifiedDateIso:
            seeded?.retentionVerifiedDateIso ?? c.retentionVerifiedDateIso,
          shortlistedByName: c.shortlistedByName ?? parsedName ?? seeded?.shortlistedByName,
          shortlistedByRole: c.shortlistedByRole ?? parsedRole ?? seeded?.shortlistedByRole,
          recruiterId: c.recruiterId ?? seeded?.recruiterId,
          verifiedRequirements:
            seeded?.missingRequirements || seeded?.superhireFeedback
              ? seeded.verifiedRequirements
              : c.verifiedRequirements,
          missingRequirements: seeded?.missingRequirements ?? c.missingRequirements,
          superhireFeedback: seeded?.superhireFeedback ?? c.superhireFeedback,
        };
      }),
      ...missingSeedCandidates,
    ],
  };
}

function loadInitialState(): MarketplaceState {
  if (typeof window === "undefined") return createInitialMarketplaceState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MarketplaceState;
      if (
        parsed &&
        typeof parsed.version === "number" &&
        parsed.version >= 1 &&
        parsed.version <= STORE_VERSION &&
        Array.isArray(parsed.jobs) &&
        Array.isArray(parsed.candidates)
      ) {
        const hydrated = hydrateMarketplaceState(parsed);
        if (hydrated.version !== parsed.version) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(hydrated));
        }
        return hydrated;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  const initial = createInitialMarketplaceState();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // ignore storage quota errors
  }
  return initial;
}

let state: MarketplaceState = loadInitialState();
const listeners = new Set<() => void>();
const channel =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel(CHANNEL_NAME)
    : null;

if (channel) {
  channel.onmessage = (event) => {
    if (event.data?.type === "STATE_SYNC" && event.data.state) {
      const incoming = event.data.state as MarketplaceState;
      state =
        incoming.version < STORE_VERSION
          ? hydrateMarketplaceState(incoming)
          : incoming;
      if (typeof window !== "undefined") {
        try {
          const serialized = JSON.stringify(state);
          lastSerialized = serialized;
          window.localStorage.setItem(STORAGE_KEY, serialized);
        } catch {
          // ignore
        }
      }
      listeners.forEach((l) => l());
    }
  };
}

let lastSerialized = "";
if (typeof window !== "undefined") {
  try {
    lastSerialized = window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    // ignore
  }
}

function syncFromStorageIfChanged() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || raw === lastSerialized) return;
    const next = JSON.parse(raw) as MarketplaceState;
    if (next && Array.isArray(next.jobs) && Array.isArray(next.candidates)) {
      lastSerialized = raw;
      state = next.version < STORE_VERSION ? hydrateMarketplaceState(next) : next;
      listeners.forEach((l) => l());
    }
  } catch {
    // ignore invalid storage payload
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    syncFromStorageIfChanged();
  });
  window.addEventListener("focus", syncFromStorageIfChanged);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      syncFromStorageIfChanged();
    }
  });
}

function commit(updater: (prev: MarketplaceState) => MarketplaceState, broadcast = true) {
  state = updater(state);
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(state);
      lastSerialized = serialized;
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // ignore
    }
    if (broadcast && channel) {
      channel.postMessage({ type: "STATE_SYNC", state });
    }
  }
  listeners.forEach((l) => l());
}

export function useMarketplaceStore(): MarketplaceState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state
  );
}

function getTabActiveMemberId(s: MarketplaceState): string {
  if (typeof window !== "undefined") {
    try {
      const tabId = window.sessionStorage.getItem(SESSION_MEMBER_KEY);
      if (tabId && s.employerMembers.some((m) => m.id === tabId)) {
        return tabId;
      }
    } catch {
      // ignore sessionStorage errors
    }
  }
  return s.activeEmployerMemberId;
}

export function selectActiveEmployerMember(
  s: MarketplaceState = state
): EmployerMember {
  const targetId = getTabActiveMemberId(s);
  const found = s.employerMembers.find((m) => m.id === targetId);
  if (found) return found;
  const companyMember = s.employerMembers.find(
    (m) => m.company.toLowerCase() === s.activeEmployerCompany.toLowerCase()
  );
  return companyMember ?? GOOGLE_SEED_MEMBERS[0];
}

export function useActiveEmployerMember(): EmployerMember {
  const store = useMarketplaceStore();
  return selectActiveEmployerMember(store);
}

/* -------------------------------------------------------------------------- */
/* Selectors                                                                  */
/* -------------------------------------------------------------------------- */

export function selectEmployerJobs(
  s: MarketplaceState,
  company = s.activeEmployerCompany
): MarketplaceJob[] {
  return s.jobs.filter(
    (j) => j.company.toLowerCase() === company.toLowerCase()
  );
}

export function selectVisibleEmployerTeams(
  s: MarketplaceState,
  member: EmployerMember = selectActiveEmployerMember(s)
): EmployerTeam[] {
  const companyTeams = s.employerTeams.filter(
    (t) => t.company.toLowerCase() === member.company.toLowerCase()
  );
  if (member.role === "super-admin") return companyTeams;
  return companyTeams.filter((t) => member.teamIds.includes(t.id));
}

export function selectScopedEmployerJobs(
  s: MarketplaceState,
  member: EmployerMember = selectActiveEmployerMember(s)
): MarketplaceJob[] {
  return s.jobs.filter((j) => canMemberAccessJob(member, j));
}

export function selectScopedEmployerCandidates(
  s: MarketplaceState,
  member: EmployerMember = selectActiveEmployerMember(s)
): MarketplaceCandidate[] {
  const scopedJobIds = new Set(selectScopedEmployerJobs(s, member).map((j) => j.id));
  return s.candidates.filter(
    (c) =>
      c.company.toLowerCase() === member.company.toLowerCase() &&
      c.status !== "submitted" &&
      c.status !== "superhire-review" &&
      scopedJobIds.has(c.jobId)
  );
}

export function selectVisibleEmployerMembers(
  s: MarketplaceState,
  member: EmployerMember = selectActiveEmployerMember(s)
): EmployerMember[] {
  const companyMembers = s.employerMembers.filter(
    (m) => m.company.toLowerCase() === member.company.toLowerCase()
  );
  if (member.role === "super-admin") return companyMembers;
  if (member.role === "team-admin") {
    return companyMembers.filter((m) =>
      m.teamIds.some((tid) => member.teamIds.includes(tid))
    );
  }
  return companyMembers.filter((m) => m.id === member.id);
}

export function selectEmployerVettedCandidates(
  s: MarketplaceState,
  company = s.activeEmployerCompany
): MarketplaceCandidate[] {
  return s.candidates.filter(
    (c) =>
      c.company.toLowerCase() === company.toLowerCase() &&
      c.status !== "submitted" &&
      c.status !== "superhire-review"
  );
}

export function selectPendingSuperHireVetting(
  s: MarketplaceState
): MarketplaceCandidate[] {
  return s.candidates.filter(
    (c) => c.status === "submitted" || c.status === "superhire-review"
  );
}

export function selectEmployerBilling(
  s: MarketplaceState,
  company = s.activeEmployerCompany
) {
  const vetted = selectEmployerVettedCandidates(s, company);
  const billables: EmployerBillableRecord[] = [];

  for (const c of vetted) {
    if (c.earningModel === "shortlist") {
      const isShortlisted =
        c.status === "shortlisted" ||
        c.status === "interview" ||
        c.status === "offered" ||
        c.status === "joined" ||
        Boolean(c.shortlistedDateIso);
      if (!isShortlisted) continue;

      const amt = c.commissionAmount;
      const gst = Math.round(amt * 0.18);
      const inv = c.invoiceId
        ? s.invoices.find((i) => i.id === c.invoiceId)
        : undefined;
      billables.push({
        id: `BILL-${c.id}`,
        candidateId: c.id,
        candidateName: c.name,
        initials: c.initials,
        jobId: c.jobId,
        roleTitle: c.role,
        commissionModel: "shortlist",
        amount: amt,
        gstAmount: gst,
        totalAmount: amt + gst,
        status: inv ? (inv.status === "paid" ? "paid" : "invoiced") : "unbilled",
        triggerLabel: "Shortlisted by hiring team",
        triggeredDateIso: c.shortlistedDateIso ?? todayIso(),
        triggeredDateLabel: c.shortlistedDateIso
          ? formatIsoDateLabel(c.shortlistedDateIso)
          : "Today",
        invoiceId: inv?.id,
        invoiceReference: inv?.reference,
      });
    } else {
      // Closure model: billable once joined (in-retention until verified)
      if (c.status !== "joined") continue;
      const amt = c.commissionAmount;
      const gst = Math.round(amt * 0.18);
      const inv = c.invoiceId
        ? s.invoices.find((i) => i.id === c.invoiceId)
        : undefined;

      const status = !c.retentionVerified
        ? "in-retention"
        : inv
          ? inv.status === "paid"
            ? "paid"
            : "invoiced"
          : "unbilled";

      billables.push({
        id: `BILL-${c.id}`,
        candidateId: c.id,
        candidateName: c.name,
        initials: c.initials,
        jobId: c.jobId,
        roleTitle: c.role,
        commissionModel: "closure",
        amount: amt,
        gstAmount: gst,
        totalAmount: amt + gst,
        status,
        triggerLabel: c.retentionVerified
          ? "30-day retention verified"
          : "Joined · In 30-day retention",
        triggeredDateIso: c.retentionVerifiedDateIso ?? c.joinedDateIso ?? todayIso(),
        triggeredDateLabel: c.retentionVerified
          ? c.retentionVerifiedDateIso
            ? formatIsoDateLabel(c.retentionVerifiedDateIso)
            : "Today"
          : "Day 21 of 30",
        invoiceId: inv?.id,
        invoiceReference: inv?.reference,
      });
    }
  }

  const paidSpend = billables
    .filter((b) => b.status === "paid")
    .reduce((sum, b) => sum + b.amount, 0);
  const unbilledAccruals = billables
    .filter((b) => b.status === "unbilled" || b.status === "invoiced")
    .reduce((sum, b) => sum + b.amount, 0);
  const inRetentionItems = billables.filter((b) => b.status === "in-retention");
  const inRetentionAmount = inRetentionItems.reduce((sum, b) => sum + b.amount, 0);

  const shortlistSpend = billables
    .filter((b) => b.commissionModel === "shortlist" && b.status !== "in-retention")
    .reduce((sum, b) => sum + b.amount, 0);
  const closureSpend = billables
    .filter((b) => b.commissionModel === "closure" && b.status !== "in-retention")
    .reduce((sum, b) => sum + b.amount, 0);

  return {
    billables,
    invoices: s.invoices,
    totalBilledSpend: paidSpend + unbilledAccruals,
    paidSpend,
    unbilledAccruals,
    inRetentionAmount,
    inRetentionCount: inRetentionItems.length,
    shortlistSpend,
    closureSpend,
  };
}

/* -------------------------------------------------------------------------- */
/* Employer Job & Company Actions                                             */
/* -------------------------------------------------------------------------- */

export function createEmployerJob(input: CreateJobInput): MarketplaceJob {
  const actor = selectActiveEmployerMember(state);
  const perms = getEmployerPermissions(actor);
  if (!perms.canManageJobs) {
    throw new Error("Only Super Admin or Team Admin can post roles.");
  }

  const company = state.activeEmployerCompany;
  const plan = getSubscriptionPlanConfig(state.employerSubscription);
  const companyActiveJobs = state.jobs.filter(
    (j) => j.company.toLowerCase() === company.toLowerCase() && j.status === "active"
  );
  if (plan.maxActiveJobs !== null && companyActiveJobs.length >= plan.maxActiveJobs) {
    throw new Error(
      `Active role limit reached (${plan.maxActiveJobs} on ${plan.name}).`
    );
  }
  const activePriorityCount = companyActiveJobs.filter(
    (j) => j.badge === "priority"
  ).length;
  const resolvedPriority =
    input.priority && activePriorityCount < plan.prioritySlots;
  const resolvedEarningModel =
    input.earningModel === "closure" && !plan.allowsClosure
      ? "shortlist"
      : input.earningModel;

  const newId = Date.now();
  const companyProfile = state.companyProfiles[company];
  const domain = companyProfile?.website || "google.com";
  const pkg = { min: input.pkgMin, max: input.pkgMax };
  const closureRange = getEstimatedClosureFeeRange(pkg.min, pkg.max);
  const commission =
    resolvedEarningModel === "closure"
      ? formatInr(closureRange.max)
      : formatInr(input.commissionAmount);
  const badge = resolvedPriority ? ("priority" as const) : undefined;
  const fallbackTeamId =
    actor.role === "team-admin"
      ? actor.teamIds[0]
      : state.employerTeams.find((t) => t.company === company)?.id;
  const resolvedTeamId = input.teamId || fallbackTeamId;

  const newJob: MarketplaceJob = {
    id: newId,
    company,
    domain,
    companyLogoUrl: logoUrl(domain),
    role: input.role.trim(),
    pkg,
    packageLabel: formatPackage(pkg),
    commission,
    commissionAmount: input.commissionAmount,
    earningModel: resolvedEarningModel,
    status: "active",
    badge,
    jobType: input.jobType,
    mode: input.mode,
    locations: input.locations,
    location: formatLocations(input.locations),
    locationFull: locationsTitle(input.locations),
    experience: input.experience,
    noticePeriod: input.noticePeriod,
    openings: input.openings,
    filledCount: 0,
    sourcingRecruitersCount: 1,
    teamId: resolvedTeamId,
    teamAdminIds: input.teamAdminIds ?? [],
    reviewerIds: input.reviewerIds ?? [],
    createdByMemberId: actor.id,
    skills: input.skills,
    aboutRole: input.aboutRole,
    responsibilities: input.responsibilities,
    mustHaves: input.mustHaves,
    requirements: input.requirements,
    niceToHave: input.niceToHave,
    compensationAndBenefits: input.compensationAndBenefits,
    companyInfo: companyProfile,
    createdAtIso: todayIso(),
    updatedAtIso: todayIso(),
  };

  commit((prev) => ({
    ...prev,
    jobs: [newJob, ...prev.jobs],
    notifications: [
      {
        id: `rec-job-${newId}`,
        portal: "recruiter",
        title: `New role posted by ${company}`,
        description: `${newJob.role} · ${newJob.commission} ${
          newJob.earningModel === "closure" ? "per closure" : "per shortlist"
        }`,
        time: "Just now",
        unread: true,
        jobId: newId,
        kind: "job",
        avatarUrl: logoUrl(domain),
      },
      ...prev.notifications,
    ],
  }));

  return newJob;
}

export function updateEmployerJob(
  jobId: number,
  input: CreateJobInput
): void {
  const actor = selectActiveEmployerMember(state);
  const existing = state.jobs.find((j) => j.id === jobId);
  if (!existing || !canMemberManageJob(actor, existing)) return;

  const plan = getSubscriptionPlanConfig(state.employerSubscription);
  const companyActiveJobs = state.jobs.filter(
    (j) =>
      j.company.toLowerCase() === existing.company.toLowerCase() &&
      j.status === "active" &&
      j.id !== jobId
  );
  const activePriorityCount = companyActiveJobs.filter(
    (j) => j.badge === "priority"
  ).length;
  const resolvedPriority =
    input.priority &&
    (existing.badge === "priority" || activePriorityCount < plan.prioritySlots);
  const resolvedEarningModel =
    input.earningModel === "closure" && !plan.allowsClosure
      ? "shortlist"
      : input.earningModel;

  const pkg = { min: input.pkgMin, max: input.pkgMax };
  const closureRange = getEstimatedClosureFeeRange(pkg.min, pkg.max);
  const commission =
    resolvedEarningModel === "closure"
      ? formatInr(closureRange.max)
      : formatInr(input.commissionAmount);

  commit((prev) => ({
    ...prev,
    jobs: prev.jobs.map((j) => {
      if (j.id !== jobId) return j;
      const nextBadge =
        j.status === "paused"
          ? "paused"
          : j.status === "closed"
            ? "closed"
            : resolvedPriority
              ? "priority"
              : j.badge === "priority"
                ? undefined
                : j.badge;
      return {
        ...j,
        role: input.role.trim(),
        pkg,
        packageLabel: formatPackage(pkg),
        commission,
        commissionAmount: input.commissionAmount,
        earningModel: resolvedEarningModel,
        badge: nextBadge,
        jobType: input.jobType,
        mode: input.mode,
        locations: input.locations,
        location: formatLocations(input.locations),
        locationFull: locationsTitle(input.locations),
        experience: input.experience,
        noticePeriod: input.noticePeriod,
        openings: input.openings,
        teamId: input.teamId ?? j.teamId,
        teamAdminIds: input.teamAdminIds ?? j.teamAdminIds,
        reviewerIds: input.reviewerIds ?? j.reviewerIds,
        skills: input.skills,
        aboutRole: input.aboutRole,
        responsibilities: input.responsibilities,
        mustHaves: input.mustHaves,
        requirements: input.requirements,
        niceToHave: input.niceToHave,
        compensationAndBenefits: input.compensationAndBenefits,
        updatedAtIso: todayIso(),
      };
    }),
    notifications: [
      {
        id: `rec-upd-job-${Date.now()}`,
        portal: "recruiter",
        title: `Role requirements updated by ${prev.activeEmployerCompany}`,
        description: `${input.role.trim()} · ${commission} ${
          input.earningModel === "closure" ? "per closure" : "per shortlist"
        }`,
        time: "Just now",
        unread: true,
        jobId,
        kind: "job",
        avatarUrl: logoUrl(prev.companyProfiles[prev.activeEmployerCompany]?.website || "google.com"),
      },
      ...prev.notifications,
    ],
  }));
}

export function setEmployerJobStatus(
  jobId: number,
  status: EmployerJobStatus
): { ok: boolean; error?: string } {
  const actor = selectActiveEmployerMember(state);
  const target = state.jobs.find((j) => j.id === jobId);
  if (!target || !canMemberManageJob(actor, target)) {
    return { ok: false, error: "You do not have permission to update this role." };
  }

  if (status === "active" && target.status !== "active") {
    const plan = getSubscriptionPlanConfig(state.employerSubscription);
    const companyActiveJobs = state.jobs.filter(
      (j) =>
        j.company.toLowerCase() === target.company.toLowerCase() &&
        j.status === "active"
    );
    if (
      plan.maxActiveJobs !== null &&
      companyActiveJobs.length >= plan.maxActiveJobs
    ) {
      return {
        ok: false,
        error: `Active role limit reached (${plan.maxActiveJobs} on ${plan.name}).`,
      };
    }
  }

  commit((prev) => {
    const liveTarget = prev.jobs.find((j) => j.id === jobId);
    if (!liveTarget || !canMemberManageJob(actor, liveTarget)) return prev;
    return {
      ...prev,
      jobs: prev.jobs.map((j) => {
        if (j.id !== jobId) return j;
        return {
          ...j,
          status,
          badge:
            status === "paused"
              ? "paused"
              : status === "closed"
                ? "closed"
                : j.badge === "paused" || j.badge === "closed"
                  ? undefined
                  : j.badge,
          updatedAtIso: todayIso(),
        };
      }),
      notifications: [
        {
          id: `rec-status-${Date.now()}`,
          portal: "recruiter",
          title:
            status === "paused"
              ? `Role paused by ${liveTarget.company}`
              : status === "closed"
                ? `Role closed by ${liveTarget.company}`
                : `Role reopened by ${liveTarget.company}`,
          description: liveTarget.role,
          time: "Just now",
          unread: true,
          jobId,
          kind: "job",
          avatarUrl: liveTarget.companyLogoUrl,
        },
        ...prev.notifications,
      ],
    };
  });
  return { ok: true };
}

export function updateEmployerCompanyProfile(
  updates: Partial<JobDetailCompany>
): void {
  commit((prev) => {
    const company = prev.activeEmployerCompany;
    const nextProfile: JobDetailCompany = {
      ...prev.companyProfiles[company],
      ...updates,
    };
    return {
      ...prev,
      companyProfiles: {
        ...prev.companyProfiles,
        [company]: nextProfile,
      },
      jobs: prev.jobs.map((j) =>
        j.company === company ? { ...j, companyInfo: nextProfile } : j
      ),
    };
  });
}

export function updateEmployerSettings(
  billing: Partial<EmployerBillingProfile>,
  notifications: Partial<EmployerNotificationSettings>,
  contact?: { name?: string; role?: string }
): void {
  commit((prev) => ({
    ...prev,
    employerBillingProfile: { ...prev.employerBillingProfile, ...billing },
    employerNotificationSettings: {
      ...prev.employerNotificationSettings,
      ...notifications,
    },
    activeEmployerContact: contact
      ? { ...prev.activeEmployerContact, ...contact }
      : prev.activeEmployerContact,
  }));
}

export function updateEmployerSubscriptionPlan(
  planId: EmployerSubscriptionPlanId
): void {
  const actor = selectActiveEmployerMember(state);
  if (!getEmployerPermissions(actor).canViewBillingAndSpend) return;
  const nextConfig = getSubscriptionPlanConfig({ planId });
  commit((prev) => ({
    ...prev,
    employerSubscription: {
      ...prev.employerSubscription,
      planId,
      status: "active",
      totalCredits: nextConfig.totalCredits,
      usedCredits: Math.min(prev.employerSubscription.usedCredits, nextConfig.totalCredits),
    },
  }));
}

export function updateRecruiterSettings(
  updates: Partial<RecruiterSettingsState>
): void {
  commit((prev) => ({
    ...prev,
    recruiterSettings: {
      ...(prev.recruiterSettings ?? createInitialMarketplaceState().recruiterSettings!),
      ...updates,
    },
  }));
}

/* -------------------------------------------------------------------------- */
/* Recruiter Actions                                                          */
/* -------------------------------------------------------------------------- */

export function claimMarketplaceJob(jobId: number): void {
  commit((prev) => {
    if (prev.claimedJobIds.includes(jobId)) return prev;
    return {
      ...prev,
      claimedJobIds: [...prev.claimedJobIds, jobId],
      jobs: prev.jobs.map((j) =>
        j.id === jobId
          ? { ...j, sourcingRecruitersCount: j.sourcingRecruitersCount + 1 }
          : j
      ),
    };
  });
}

export function unclaimMarketplaceJob(jobId: number): void {
  commit((prev) => ({
    ...prev,
    claimedJobIds: prev.claimedJobIds.filter((id) => id !== jobId),
  }));
}

export function submitMarketplaceCandidate(
  values: CandidateFormValues,
  sourceCandidate: MarketplaceCandidate | null,
  targetJob: MarketplaceJob
): MarketplaceCandidate {
  const candidateName = values.name?.trim() || sourceCandidate?.name || "Candidate";
  const initials =
    sourceCandidate?.initials ||
    candidateName
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  const expClean = values.experience?.trim() || sourceCandidate?.experience || "5";
  const expFormatted = expClean.includes("yr") ? expClean : `${expClean} yrs`;
  const newId = Date.now();

  const autoApprove = Boolean(state.internalSettings?.autoApproveVettingDemo);

  const stages: TimelineStage[] = [
    {
      step: 1,
      key: "submitted",
      label: "Submitted",
      state: "done",
      date: todayLabel(),
      outcome: "Profile and verified resume submitted.",
    },
    {
      step: 2,
      key: "approved",
      label: "SuperHire review",
      state: autoApprove ? "done" : "current",
      date: todayLabel(),
      outcome: autoApprove
        ? `Vetted and forwarded to ${targetJob.company}.`
        : undefined,
      updateText: autoApprove
        ? undefined
        : "Pending SuperHire double-vetting review before forwarding to employer.",
    },
    {
      step: 3,
      key: "shortlisted",
      label: "Employer review",
      state: autoApprove ? "current" : "upcoming",
      date: autoApprove ? todayLabel() : undefined,
      updateText: autoApprove
        ? `Ready for ${targetJob.company} hiring team review.`
        : undefined,
    },
    { step: 4, key: "interview", label: "Interviews", state: "upcoming" },
    { step: 5, key: "offer", label: "Offer", state: "upcoming" },
    { step: 6, key: "joined", label: "Joined", state: "upcoming" },
  ];

  const matchScore = sourceCandidate?.matchScore || "94% fit";

  const newCandidate: MarketplaceCandidate = {
    id: newId,
    jobId: targetJob.id,
    recruiterId: "rec-aisha-01",
    name: candidateName,
    initials,
    email:
      values.email?.trim() ||
      `${candidateName.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
    phone: `${values.phoneCode || "+91"} ${values.phone || "98450 61834"}`,
    designation: values.company
      ? `${targetJob.role.replace(/,.*$/, "")} at ${values.company}`
      : sourceCandidate?.designation || `${targetJob.role} · Current`,
    resumeName:
      values.resume?.name || `${candidateName.replace(/\s+/g, "_")}_Resume.pdf`,
    resumeSize: "412 KB",
    company: targetJob.company,
    domain: targetJob.domain,
    role: targetJob.role,
    experience: expFormatted,
    noticePeriod: values.notice || sourceCandidate?.noticePeriod || "30 days",
    location:
      values.location?.split(",")[0]?.trim() ||
      formatLocations(targetJob.locations),
    currentCtc: values.currentCtc
      ? `₹${values.currentCtc} LPA`
      : sourceCandidate?.currentCtc || "₹30 LPA",
    expectedCtc: values.expectedCtc
      ? `₹${values.expectedCtc.trim()} LPA`
      : sourceCandidate?.expectedCtc || "₹42 LPA",
    status: autoApprove ? "employer-review" : "superhire-review",
    vettingDecision: autoApprove ? "approved" : "pending",
    stageName: autoApprove ? "Employer Review" : "SuperHire Review",
    stageSubtext: autoApprove
      ? `Vetted by SuperHire · Awaiting ${targetJob.company} review`
      : "Queued for SuperHire double-vetting before employer release",
    stageDuration: "Submitted just now",
    commission: targetJob.commission,
    commissionAmount: targetJob.commissionAmount,
    commissionLabel:
      targetJob.earningModel === "closure"
        ? "closure payout on joining + 1 mo"
        : "shortlist payout",
    earningModel: targetJob.earningModel,
    submitted: "Submitted today",
    submittedDateIso: todayIso(),
    matchScore,
    topSkills:
      values.skillsList && values.skillsList.length > 0
        ? values.skillsList.slice(0, 4)
        : sourceCandidate?.topSkills || targetJob.skills?.slice(0, 4) || ["TypeScript", "React"],
    github: values.github
      ? values.github.startsWith("http")
        ? values.github
        : `https://${values.github}`
      : sourceCandidate?.github,
    stages,
    activities: autoApprove
      ? [
          {
            id: `act-${newId}-vetted`,
            date: todayLabel(),
            time: nowTimeLabel(),
            title: `Forwarded to ${targetJob.company} for review`,
            detail: `SuperHire verified ${candidateName}'s profile (${matchScore}) and forwarded to ${targetJob.company} hiring team.`,
          },
          {
            id: `act-${newId}`,
            date: todayLabel(),
            time: nowTimeLabel(),
            title: "Profile submitted by recruiter",
            detail: `Submitted ${candidateName} for ${targetJob.role} at ${targetJob.company}.`,
          },
        ]
      : [
          {
            id: `act-${newId}`,
            date: todayLabel(),
            time: nowTimeLabel(),
            title: "Profile submitted for SuperHire vetting",
            detail: `Submitted ${candidateName} for ${targetJob.role} at ${targetJob.company}. Entering double-vetting queue.`,
          },
        ],
    verifiedRequirements: values.verifiedRequirements ?? [],
    submissionRemarks: values.remarks ?? "",
    recruiterPrivateNotes: [],
    employerPrivateNotes: [],
    internalPrivateNotes: [],
    profile: saveSubmittedCandidateProfile(newId, values),
  };

  commit((prev) => ({
    ...prev,
    candidates: [newCandidate, ...prev.candidates],
    jobs: prev.jobs.map((j) =>
      j.id === targetJob.id ? { ...j, updatedAtIso: todayIso() } : j
    ),
    notifications: [
      autoApprove
        ? {
            id: `emp-sub-${newId}`,
            portal: "employer",
            title: `${candidateName} submitted for review`,
            description: `${targetJob.role} · ${matchScore} · Ready for review`,
            time: "Just now",
            unread: true,
            candidateId: newId,
            jobId: targetJob.id,
            kind: "candidate",
            avatarInitials: initials,
          }
        : {
            id: `int-sub-${newId}`,
            portal: "internal",
            title: `New submission ready for vetting: ${candidateName}`,
            description: `${targetJob.company} · ${targetJob.role}`,
            time: "Just now",
            unread: true,
            candidateId: newId,
            jobId: targetJob.id,
            kind: "candidate",
            avatarInitials: initials,
          },
      ...prev.notifications,
    ],
  }));

  return newCandidate;
}

export function updateMarketplaceCandidateProfile(
  candidateId: number,
  values: CandidateFormValues
): void {
  const expClean = values.experience?.trim() || "5";
  const expFormatted = expClean.includes("yr") ? expClean : `${expClean} yrs`;
  const candidateName = values.name?.trim() || "Candidate";
  const initials = candidateName
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const profile = saveSubmittedCandidateProfile(candidateId, values);

  commit((prev) => ({
    ...prev,
    candidates: prev.candidates.map((item) => {
      if (item.id !== candidateId) return item;
      return {
        ...item,
        name: candidateName,
        initials,
        email: values.email?.trim() || item.email,
        phone: values.phone ? `${values.phoneCode || "+91"} ${values.phone}` : item.phone,
        experience: expFormatted,
        noticePeriod: values.notice || item.noticePeriod,
        location: values.location?.split(",")[0]?.trim() || item.location,
        currentCtc: values.currentCtc ? `₹${values.currentCtc} LPA` : item.currentCtc,
        expectedCtc: values.expectedCtc
          ? `₹${values.expectedCtc.trim()} LPA`
          : item.expectedCtc,
        topSkills:
          values.skillsList && values.skillsList.length > 0
            ? values.skillsList.slice(0, 4)
            : item.topSkills,
        github: values.github
          ? values.github.startsWith("http")
            ? values.github
            : `https://${values.github}`
          : item.github,
        verifiedRequirements:
          values.verifiedRequirements?.length
            ? values.verifiedRequirements
            : item.verifiedRequirements,
        submissionRemarks: values.remarks ?? item.submissionRemarks,
        profile,
      };
    }),
  }));
}

export function withdrawMarketplaceCandidate(candidateId: number): MarketplaceCandidate | null {
  const target = state.candidates.find((c) => c.id === candidateId) ?? null;
  if (!target) return null;

  const isPostShortlist =
    target.status === "shortlisted" ||
    target.status === "interview" ||
    target.status === "offered" ||
    target.status === "joined";

  if (isPostShortlist) {
    commit((prev) => ({
      ...prev,
      candidates: prev.candidates.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              status: "dropped" as CandidateStatus,
              droppedAtStage: c.status,
              droppedAtRound: c.interviewRound,
              stageName: "Dropped",
              stageSubtext: "Withdrawn by recruiter",
              stageDuration: "Updated just now",
              activities: [
                {
                  id: `act-wd-${Date.now()}`,
                  date: todayLabel(),
                  time: nowTimeLabel(),
                  title: "Withdrawn by recruiter",
                  detail: `${c.name} was withdrawn from ${c.role} by the sourcing recruiter.`,
                },
                ...c.activities,
              ],
            }
          : c
      ),
      notifications: [
        {
          id: `emp-wd-${Date.now()}`,
          portal: "employer",
          title: `${target.name} withdrawn by recruiter`,
          description: `${target.role} · Marked as dropped`,
          time: "Just now",
          unread: true,
          candidateId: target.id,
          jobId: target.jobId,
          kind: "candidate",
          avatarInitials: target.initials,
        },
        ...prev.notifications,
      ],
    }));
    return null;
  }

  commit((prev) => ({
    ...prev,
    candidates: prev.candidates.filter((c) => c.id !== candidateId),
  }));
  return target;
}

export function restoreMarketplaceCandidate(candidate: MarketplaceCandidate): void {
  commit((prev) => {
    if (prev.candidates.some((c) => c.id === candidate.id)) return prev;
    return {
      ...prev,
      candidates: [candidate, ...prev.candidates],
    };
  });
}

/* -------------------------------------------------------------------------- */
/* SuperHire Admin Vetting Gate (Dev/Demo Trigger)                            */
/* -------------------------------------------------------------------------- */

export function approveSuperHireVetting(candidateId?: number): number {
  let approvedCount = 0;
  commit((prev) => {
    const nextNotifications = [...prev.notifications];
    const nextCandidates = prev.candidates.map((c) => {
      const shouldApprove =
        (c.status === "submitted" || c.status === "superhire-review") &&
        (candidateId === undefined || c.id === candidateId);
      if (!shouldApprove) return c;

      approvedCount++;
      const nextStages: TimelineStage[] = c.stages.map((st) => {
        if (st.step <= 2) {
          return {
            ...st,
            state: "done",
            date: st.date || todayLabel(),
            outcome:
              st.step === 2
                ? `Vetted by SuperHire and forwarded to ${c.company}.`
                : st.outcome,
          };
        }
        if (st.step === 3) {
          return {
            ...st,
            state: "current",
            date: todayLabel(),
            updateText: `Vetted by SuperHire. Ready for ${c.company} hiring team review.`,
          };
        }
        return st;
      });

      if (c.company.toLowerCase() === prev.activeEmployerCompany.toLowerCase()) {
        nextNotifications.unshift({
          id: `emp-vet-${c.id}-${Date.now()}`,
          portal: "employer",
          title: `${c.name} vetted by SuperHire`,
          description: `${c.role} · ${c.matchScore} · Ready for review`,
          time: "Just now",
          unread: true,
          candidateId: c.id,
          kind: "candidate",
          avatarInitials: c.initials,
        });
      }

      nextNotifications.unshift({
        id: `rec-vet-${c.id}-${Date.now()}`,
        portal: "recruiter",
        title: `${c.name} passed SuperHire vetting`,
        description: `Forwarded to ${c.company} for ${c.role}`,
        time: "Just now",
        unread: true,
        candidateId: c.id,
        kind: "candidate",
        avatarInitials: c.initials,
      });

      return {
        ...c,
        status: "employer-review" as CandidateStatus,
        stageName: "Employer Review",
        stageSubtext: `Vetted by SuperHire · Awaiting ${c.company} review`,
        stageDuration: "Vetted just now",
        stages: nextStages,
        activities: [
          {
            id: `act-vet-${Date.now()}-${c.id}`,
            date: todayLabel(),
            time: nowTimeLabel(),
            title: "Vetted by SuperHire Admin",
            detail: `Passed completeness & must-have checks. Forwarded to ${c.company}.`,
          },
          ...c.activities,
        ],
      };
    });

    return {
      ...prev,
      candidates: nextCandidates,
      notifications: nextNotifications,
    };
  });

  return approvedCount;
}

/* -------------------------------------------------------------------------- */
/* Employer Stage Advancement & Retention Verification                        */
/* -------------------------------------------------------------------------- */

const STAGE_STEP_MAP: Record<CandidateStatus, number> = {
  submitted: 1,
  "superhire-review": 2,
  "employer-review": 3,
  "under-review": 3,
  shortlisted: 3,
  interview: 4,
  offered: 5,
  joined: 6,
  "on-hold": 3,
  dropped: 4,
  rejected: 3,
};

export function transitionCandidateStage({
  candidateId,
  nextStatus,
  note,
  interviewRound,
  finalCtcLpa,
}: StageTransitionInput): boolean {
  const cleanNote = note?.trim();
  const actor = selectActiveEmployerMember(state);
  const preTarget = state.candidates.find((c) => c.id === candidateId);
  if (!preTarget) return false;
  const preJob = state.jobs.find((j) => j.id === preTarget.jobId);
  if (!canMemberTransitionCandidate(actor, preTarget, preJob, nextStatus)) {
    return false;
  }

  commit((prev) => {
    const target = prev.candidates.find((c) => c.id === candidateId);
    if (!target) return prev;
    const job = prev.jobs.find((j) => j.id === target.jobId);
    if (!canMemberTransitionCandidate(actor, target, job, nextStatus)) {
      return prev;
    }

    const targetStep = STAGE_STEP_MAP[nextStatus];
    const nowTime = nowTimeLabel();
    let stageName = target.stageName;
    let stageSubtext = target.stageSubtext;
    let activityTitle = "";
    let notifTitle = "";

    const resolvedRound =
      nextStatus === "interview"
        ? interviewRound ??
          (target.status === "interview" ? (target.interviewRound ?? 1) + 1 : 1)
        : target.interviewRound;
    const actorName = actor ? actor.name : `${target.company} hiring team`;

    if (nextStatus === "shortlisted") {
      stageName = "Shortlisted";
      stageSubtext = cleanNote || `Shortlisted by ${actorName}`;
      activityTitle = actor ? `Shortlisted by ${actor.name}` : `Shortlisted by ${target.company}`;
      notifTitle = `${target.name} shortlisted by ${actor ? actor.name : target.company}`;
    } else if (nextStatus === "interview") {
      const isReopeningInterview =
        (target.status === "rejected" || target.status === "dropped") &&
        !cleanNote;
      stageName = `Interview · Round ${resolvedRound}`;
      stageSubtext = isReopeningInterview
        ? `Reopened in Round ${resolvedRound} interview`
        : cleanNote || `Round ${resolvedRound} interview active with ${target.company}`;
      activityTitle = isReopeningInterview
        ? `${target.name} reopened in Round ${resolvedRound} interview`
        : `${target.name} in Round ${resolvedRound} interview`;
      notifTitle = isReopeningInterview
        ? `${target.name} reopened in Interview · Round ${resolvedRound}`
        : `${target.name} moved to Interview · Round ${resolvedRound}`;
    } else if (nextStatus === "offered") {
      stageName = "Offer Extended";
      stageSubtext = cleanNote || "Formal offer shared directly with candidate";
      activityTitle = `Offer extended by ${target.company}`;
      notifTitle = `Offer extended to ${target.name}`;
    } else if (nextStatus === "joined") {
      stageName = "Joined";
      stageSubtext =
        cleanNote ||
        (target.earningModel === "closure"
          ? "Joined · 30-day retention verification active"
          : "Joined · Placement confirmed");
      activityTitle = `${target.name} joined ${target.company}`;
      notifTitle = `${target.name} joined ${target.company}`;
    } else if (nextStatus === "on-hold") {
      stageName = "On Hold";
      stageSubtext = cleanNote || "Role / evaluation paused by employer";
      activityTitle = "Evaluation placed on hold";
      notifTitle = `${target.name} placed on hold`;
    }

    const isTerminalExit = nextStatus === "rejected" || nextStatus === "dropped";
    const terminalFromStage: CandidateStatus | undefined = isTerminalExit
      ? target.status === nextStatus
        ? (nextStatus === "rejected"
            ? target.rejectedAtStage
            : target.droppedAtStage) ?? "employer-review"
        : target.status === "on-hold" && target.previousStatus
          ? target.previousStatus
          : target.status
      : undefined;
    const terminalFromRound: number | undefined =
      isTerminalExit && terminalFromStage === "interview"
        ? target.status === nextStatus
          ? nextStatus === "rejected"
            ? target.rejectedAtRound
            : target.droppedAtRound
          : target.status === "on-hold"
            ? target.previousInterviewRound ?? target.interviewRound ?? 1
            : target.interviewRound ?? 1
        : undefined;

    if (nextStatus === "dropped") {
      stageName = "Dropped";
      stageSubtext =
        cleanNote || "Candidate did not attend interview or declined offer";
      activityTitle = "Candidate dropped";
      notifTitle = `${target.name} dropped out at ${target.company}`;
    } else if (nextStatus === "rejected") {
      if (terminalFromStage === "superhire-review") {
        stageName = "Not approved · SuperHire";
      } else {
        stageName = "Rejected";
      }
      stageSubtext = cleanNote || "Employer chose not to proceed";
      activityTitle = stageName;
      notifTitle = `${target.name} — ${stageName.toLowerCase()} at ${target.company}`;
    }

    const stages: TimelineStage[] = target.stages.map((st) => {
      if (nextStatus === "on-hold") {
        const holdStep = Math.max(3, STAGE_STEP_MAP[target.status] ?? 3);
        if (st.step < holdStep) return { ...st, state: "done" };
        if (st.step === holdStep) {
          return {
            ...st,
            state: "on-hold",
            date: todayLabel(),
            updateText: stageSubtext,
          };
        }
        return { ...st, state: "upcoming" };
      }

      if (isTerminalExit) {
        const terminalStep = Math.max(
          2,
          STAGE_STEP_MAP[terminalFromStage ?? "employer-review"] ?? 3
        );
        const terminalState =
          nextStatus === "dropped"
            ? ("withdrawn" as const)
            : terminalStep === 2
              ? ("not-approved" as const)
              : terminalStep === 4
                ? ("interview-unsuccessful" as const)
                : terminalStep === 5
                  ? ("offer-declined" as const)
                  : ("not-shortlisted" as const);

        if (st.step < terminalStep) {
          const finalizedRounds: InterviewRoundUpdate[] | undefined =
            st.key === "interview" && st.roundUpdates?.length
              ? st.roundUpdates.map((r) => ({
                  ...r,
                  state: "done" as const,
                  updateText: r.updateText.startsWith(`Round ${r.round} interview active`)
                    ? `Round ${r.round} completed`
                    : r.updateText,
                }))
              : st.roundUpdates;
          return {
            ...st,
            state: "done",
            date: st.date || todayLabel(),
            roundUpdates: finalizedRounds,
          };
        }
        if (st.step === terminalStep) {
          const updatedRoundUpdates: InterviewRoundUpdate[] | undefined =
            st.key === "interview" && st.roundUpdates?.length
              ? st.roundUpdates.map((r, idx, arr) =>
                  r.round === terminalFromRound ||
                  (terminalFromRound === undefined && idx === arr.length - 1)
                    ? {
                        ...r,
                        date: todayLabel(),
                        updateText: stageSubtext,
                      }
                    : r
                )
              : st.roundUpdates;
          return {
            ...st,
            state: terminalState,
            badgeLabel: stageName,
            date: todayLabel(),
            updateText: stageSubtext,
            roundUpdates: updatedRoundUpdates,
          };
        }
        return { ...st, state: "upcoming", updateText: undefined };
      }

      if (nextStatus === "joined") {
        const finalizedRounds: InterviewRoundUpdate[] | undefined =
          st.key === "interview" && st.roundUpdates?.length
            ? st.roundUpdates.map((r) => ({
                ...r,
                state: "done" as const,
                updateText: r.updateText.startsWith(`Round ${r.round} interview active`)
                  ? `Round ${r.round} completed`
                  : r.updateText,
              }))
            : st.roundUpdates;
        return {
          ...st,
          state: "done",
          date: st.date || todayLabel(),
          updateText: st.step === 6 ? stageSubtext : st.updateText,
          roundUpdates: finalizedRounds,
        };
      }

      if (st.step < targetStep) {
        const finalizedRounds: InterviewRoundUpdate[] | undefined =
          st.key === "interview" && st.roundUpdates?.length
            ? st.roundUpdates.map((r) => ({
                ...r,
                state: "done" as const,
                updateText: r.updateText.startsWith(`Round ${r.round} interview active`)
                  ? `Round ${r.round} completed`
                  : r.updateText,
              }))
            : st.roundUpdates;
        return {
          ...st,
          state: "done",
          date: st.date || todayLabel(),
          outcome:
            st.step === 3 && !st.outcome
              ? `Shortlisted by ${actorName}.`
              : st.key === "interview" && finalizedRounds && finalizedRounds.length > 1
                ? `Cleared ${finalizedRounds.length} interview rounds.`
                : st.outcome,
          roundUpdates: finalizedRounds,
        };
      }
      if (st.step === targetStep) {
        if (st.key === "interview" && nextStatus === "interview" && resolvedRound !== undefined) {
          const baseRounds: InterviewRoundUpdate[] =
            st.roundUpdates && st.roundUpdates.length > 0
              ? st.roundUpdates
              : target.status === "interview" && st.updateText
                ? [
                    {
                      round: target.interviewRound ?? 1,
                      date: st.date,
                      state: "current",
                      updateText: st.updateText,
                    },
                  ]
                : [];
          const updatedPrevious = baseRounds
            .filter((r) => r.round !== resolvedRound)
            .map((r) =>
              r.round < resolvedRound
                ? {
                    ...r,
                    state: "done" as const,
                    updateText: r.updateText.startsWith(`Round ${r.round} interview active`)
                      ? `Round ${r.round} completed`
                      : r.updateText,
                  }
                : r
            );
          const nextRounds: InterviewRoundUpdate[] = [
            ...updatedPrevious,
            {
              round: resolvedRound,
              date: todayLabel(),
              state: "current" as const,
              updateText: stageSubtext,
            },
          ].sort((a, b) => a.round - b.round);
          return {
            ...st,
            state: "current",
            badgeLabel: stageName,
            date: todayLabel(),
            updateText: stageSubtext,
            roundUpdates: nextRounds,
          };
        }
        const nextRoundUpdates =
          (nextStatus as CandidateStatus) === "rejected" &&
          st.key === "interview" &&
          st.roundUpdates &&
          st.roundUpdates.length > 0
            ? st.roundUpdates.map((r, idx, arr) =>
                r.round === terminalFromRound ||
                (terminalFromRound === undefined && idx === arr.length - 1)
                  ? {
                      ...r,
                      state: "current" as const,
                      date: todayLabel(),
                      updateText: stageSubtext,
                    }
                  : r
              )
            : st.roundUpdates;
        return {
          ...st,
          state: "current",
          badgeLabel: stageName,
          date: todayLabel(),
          updateText: stageSubtext,
          roundUpdates: nextRoundUpdates,
        };
      }
      return { ...st, state: "upcoming", updateText: undefined };
    });

    const isShortlistedNow =
      nextStatus === "shortlisted" ||
      nextStatus === "interview" ||
      nextStatus === "offered" ||
      nextStatus === "joined";

    const nextJobs =
      nextStatus === "joined" && target.status !== "joined"
        ? prev.jobs.map((j) => {
            if (j.id !== target.jobId) return j;
            const nextFilled = j.filledCount + 1;
            const isNowFilled = j.openings > 0 && nextFilled >= j.openings;
            return {
              ...j,
              filledCount: nextFilled,
              status: isNowFilled ? ("closed" as const) : j.status,
              badge: isNowFilled ? ("closed" as const) : j.badge,
              updatedAtIso: isNowFilled ? todayIso() : j.updatedAtIso,
            };
          })
        : prev.jobs;

    const shouldConsumeCredit =
      nextStatus === "interview" &&
      !target.creditConsumed &&
      target.company.toLowerCase() === prev.activeEmployerCompany.toLowerCase();

    const nextSubscription = shouldConsumeCredit
      ? {
          ...prev.employerSubscription,
          usedCredits: Math.min(
            prev.employerSubscription.totalCredits,
            prev.employerSubscription.usedCredits + 1
          ),
        }
      : prev.employerSubscription;

    const hasFinalCtc =
      (nextStatus === "offered" || nextStatus === "joined") &&
      target.earningModel === "closure" &&
      typeof finalCtcLpa === "number" &&
      Number.isFinite(finalCtcLpa) &&
      finalCtcLpa > 0;
    const nextCommissionAmount = hasFinalCtc
      ? Math.round(finalCtcLpa * 100000 * CLOSURE_FEE_RATE)
      : undefined;
    const nextCommissionLabel =
      nextCommissionAmount !== undefined ? formatInr(nextCommissionAmount) : undefined;

    return {
      ...prev,
      employerSubscription: nextSubscription,
      jobs: nextJobs,
      candidates: prev.candidates.map((c) => {
        if (c.id !== candidateId) return c;
        return {
          ...c,
          status: nextStatus,
          interviewRound: resolvedRound,
          creditConsumed: c.creditConsumed || shouldConsumeCredit,
          ...(hasFinalCtc && nextCommissionAmount !== undefined && nextCommissionLabel
            ? {
                finalCtcLpa,
                commissionAmount: nextCommissionAmount,
                commission: nextCommissionLabel,
              }
            : {}),
          previousStatus:
            nextStatus === "on-hold"
              ? c.status !== "on-hold"
                ? c.status
                : c.previousStatus
              : undefined,
          previousInterviewRound:
            nextStatus === "on-hold"
              ? c.status !== "on-hold"
                ? c.interviewRound
                : c.previousInterviewRound
              : undefined,
          rejectedAtStage:
            nextStatus === "rejected" ? terminalFromStage : undefined,
          rejectedAtRound:
            nextStatus === "rejected" ? terminalFromRound : undefined,
          droppedAtStage:
            nextStatus === "dropped" ? terminalFromStage : undefined,
          droppedAtRound:
            nextStatus === "dropped" ? terminalFromRound : undefined,
          stageName,
          stageSubtext,
          stageDuration: "Updated just now",
          shortlistedDateIso:
            isShortlistedNow && !c.shortlistedDateIso
              ? todayIso()
              : c.shortlistedDateIso,
          shortlistedByName:
            isShortlistedNow && !c.shortlistedByName
              ? actor?.name
              : c.shortlistedByName,
          shortlistedByRole:
            isShortlistedNow && !c.shortlistedByRole && actor
              ? EMPLOYER_ROLE_LABEL[actor.role]
              : c.shortlistedByRole,
          joinedDateIso:
            nextStatus === "joined" && !c.joinedDateIso
              ? todayIso()
              : c.joinedDateIso,
          retentionVerified:
            nextStatus === "joined"
              ? c.earningModel === "shortlist"
                ? true
                : Boolean(c.retentionVerified)
              : c.retentionVerified,
          stages,
          activities: [
            {
              id: `act-${Date.now()}`,
              date: todayLabel(),
              time: nowTime,
              title: activityTitle,
              detail: `${stageSubtext} · Updated by ${actor.name} (${EMPLOYER_ROLE_LABEL[actor.role]})`,
            },
            ...c.activities,
          ],
        };
      }),
      notifications: [
        {
          id: `rec-stage-${Date.now()}`,
          portal: "recruiter",
          title: notifTitle,
          description: `${target.role} · ${target.company}`,
          time: "Just now",
          unread: true,
          candidateId: target.id,
          kind: "candidate",
          avatarInitials: target.initials,
        },
        ...prev.notifications,
      ],
    };
  });
  return true;
}

export function confirmCandidateRetention(candidateId: number): boolean {
  const actor = selectActiveEmployerMember(state);
  const targetCandidate = state.candidates.find((c) => c.id === candidateId);
  if (!targetCandidate) return false;
  const targetJob = state.jobs.find((j) => j.id === targetCandidate.jobId);
  if (
    !getEmployerPermissions(actor).canAdvancePostShortlist ||
    !targetJob ||
    !canMemberManageJob(actor, targetJob)
  ) {
    return false;
  }

  commit((prev) => {
    const target = prev.candidates.find((c) => c.id === candidateId);
    if (!target) return prev;

    return {
      ...prev,
      candidates: prev.candidates.map((c) => {
        if (c.id !== candidateId) return c;
        return {
          ...c,
          retentionVerified: true,
          retentionVerifiedDateIso: todayIso(),
          stageSubtext: "30-day retention verified · Closure payout unlocked",
          stageDuration: "Verified just now",
          stages: c.stages.map((st) =>
            st.step === 6
              ? {
                  ...st,
                  state: "done",
                  date: todayLabel(),
                  updateText:
                    "30-day retention verified by employer. Closure fee unlocked.",
                }
              : st
          ),
          activities: [
            {
              id: `act-ret-${Date.now()}`,
              date: todayLabel(),
              time: nowTimeLabel(),
              title: "30-day retention verified",
              detail: `${target.company} confirmed 1-month retention. ${target.commission} closure commission unlocked.`,
            },
            ...c.activities,
          ],
        };
      }),
      notifications: [
        {
          id: `rec-ret-${Date.now()}`,
          portal: "recruiter",
          title: `Closure commission unlocked (${target.commission})`,
          description: `${target.name} completed 30-day retention at ${target.company}`,
          time: "Just now",
          unread: true,
          candidateId: target.id,
          kind: "billing",
          avatarInitials: target.initials,
        },
        ...prev.notifications,
      ],
    };
  });
  return true;
}

/* -------------------------------------------------------------------------- */
/* Strictly Isolated Private Notes                                            */
/* -------------------------------------------------------------------------- */

export function addPrivateNote(
  candidateId: number,
  portal: PortalMode,
  text: string,
  options?: { visibility?: NoteVisibility; topic?: string }
): void {
  const clean = text.trim();
  if (!clean) return;
  const actor = selectActiveEmployerMember(state);
  const internalActor = selectActiveInternalMember(state);
  const note: CandidateNote = {
    id: `${portal}-note-${Date.now()}`,
    author:
      portal === "employer"
        ? `${actor.name} (${EMPLOYER_ROLE_LABEL[actor.role]})`
        : portal === "internal"
          ? `${internalActor.name} (${INTERNAL_ROLE_LABEL[internalActor.role]})`
          : "Added by you",
    authorRole: portal,
    date: `${todayLabel()}, ${nowTimeLabel()}`,
    text: clean,
    ...(options?.topic ? { topic: options.topic } : {}),
    ...(options?.visibility ? { visibility: options.visibility } : {}),
  };

  commit((prev) => ({
    ...prev,
    candidates: prev.candidates.map((c) => {
      if (c.id !== candidateId) return c;
      if (portal === "employer") {
        return { ...c, employerPrivateNotes: [note, ...c.employerPrivateNotes] };
      }
      if (portal === "internal") {
        return {
          ...c,
          internalPrivateNotes: [note, ...(c.internalPrivateNotes ?? [])],
        };
      }
      return { ...c, recruiterPrivateNotes: [note, ...c.recruiterPrivateNotes] };
    }),
  }));
}

export function updatePrivateNote(
  candidateId: number,
  portal: PortalMode,
  noteId: string,
  text: string,
  options?: { visibility?: NoteVisibility; topic?: string }
): void {
  const clean = text.trim();
  if (!clean) return;
  commit((prev) => ({
    ...prev,
    candidates: prev.candidates.map((c) => {
      if (c.id !== candidateId) return c;
      const listKey =
        portal === "employer"
          ? "employerPrivateNotes"
          : portal === "internal"
            ? "internalPrivateNotes"
            : "recruiterPrivateNotes";
      const existing = c[listKey] ?? [];
      return {
        ...c,
        [listKey]: existing.map((n) =>
          n.id === noteId
            ? {
                ...n,
                text: clean,
                ...(options?.topic !== undefined ? { topic: options.topic } : {}),
                ...(options?.visibility !== undefined
                  ? { visibility: options.visibility }
                  : {}),
              }
            : n
        ),
      };
    }),
  }));
}

export function deletePrivateNote(
  candidateId: number,
  portal: PortalMode,
  noteId: string
): void {
  commit((prev) => ({
    ...prev,
    candidates: prev.candidates.map((c) => {
      if (c.id !== candidateId) return c;
      const listKey =
        portal === "employer"
          ? "employerPrivateNotes"
          : portal === "internal"
            ? "internalPrivateNotes"
            : "recruiterPrivateNotes";
      return {
        ...c,
        [listKey]: (c[listKey] ?? []).filter((n) => n.id !== noteId),
      };
    }),
  }));
}

/* -------------------------------------------------------------------------- */
/* Notifications & Demo Reset                                                 */
/* -------------------------------------------------------------------------- */

export function markNotificationRead(id: string): void {
  commit((prev) => ({
    ...prev,
    notifications: prev.notifications.map((n) =>
      n.id === id ? { ...n, unread: false } : n
    ),
  }));
}

export function markAllNotificationsRead(portal: PortalMode): void {
  commit((prev) => ({
    ...prev,
    notifications: prev.notifications.map((n) =>
      n.portal === portal ? { ...n, unread: false } : n
    ),
  }));
}

export function resetDemoMarketplace(): void {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(SESSION_MEMBER_KEY);
    } catch {
      // ignore
    }
  }
  const fresh = createInitialMarketplaceState();
  commit(() => fresh);
}

/* -------------------------------------------------------------------------- */
/* Employer RBAC: Teams, Members, Invitations & Job Reviewer Assignments      */
/* -------------------------------------------------------------------------- */

function initialsForName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function switchActiveEmployerMember(memberId: string): void {
  const target = state.employerMembers.find((m) => m.id === memberId);
  if (!target) return;

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(SESSION_MEMBER_KEY, memberId);
    } catch {
      // ignore
    }
  }

  if (target.status === "invited") {
    commit((prev) => ({
      ...prev,
      employerMembers: prev.employerMembers.map((m) =>
        m.id === memberId ? { ...m, status: "active" } : m
      ),
    }));
  } else {
    listeners.forEach((l) => l());
  }
}

export function createEmployerTeam(input: {
  name: string;
  description: string;
}): EmployerTeam | null {
  const actor = selectActiveEmployerMember(state);
  if (!getEmployerPermissions(actor).canManageTeams) return null;

  const cleanName = input.name.trim();
  if (!cleanName) return null;

  const newTeam: EmployerTeam = {
    id: `team-${Date.now()}`,
    company: actor.company,
    name: cleanName,
    description: input.description.trim() || `${cleanName} hiring & review team.`,
    createdAtIso: todayIso(),
  };

  commit((prev) => ({
    ...prev,
    employerTeams: [...prev.employerTeams, newTeam],
    employerMembers: prev.employerMembers.map((m) =>
      m.role === "super-admin" && m.company === actor.company
        ? { ...m, teamIds: [...m.teamIds, newTeam.id] }
        : m
    ),
  }));

  return newTeam;
}

export function updateEmployerTeam(
  teamId: string,
  updates: { name: string; description: string }
): void {
  const actor = selectActiveEmployerMember(state);
  if (!getEmployerPermissions(actor).canManageTeams) return;
  const cleanName = updates.name.trim();
  if (!cleanName) return;

  commit((prev) => ({
    ...prev,
    employerTeams: prev.employerTeams.map((t) =>
      t.id === teamId
        ? {
            ...t,
            name: cleanName,
            description: updates.description.trim() || t.description,
          }
        : t
    ),
  }));
}

export function inviteEmployerMember(input: {
  name: string;
  email: string;
  title: string;
  role: Extract<EmployerRole, "team-admin" | "reviewer">;
  teamIds: string[];
  assignedJobIds?: number[];
}): EmployerMember | null {
  const actor = selectActiveEmployerMember(state);
  const perms = getEmployerPermissions(actor);

  if (input.role === "team-admin" && !perms.canInviteTeamAdmins) return null;
  if (input.role === "reviewer" && !perms.canInviteReviewers) return null;

  const allowedTeamIds =
    actor.role === "team-admin"
      ? input.teamIds.filter((tid) => actor.teamIds.includes(tid))
      : input.teamIds;
  const resolvedTeamIds =
    allowedTeamIds.length > 0
      ? allowedTeamIds
      : actor.teamIds.slice(0, 1);

  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanName || !cleanEmail) return null;

  const newMember: EmployerMember = {
    id: `emp-${input.role === "team-admin" ? "ta" : "rev"}-${Date.now()}`,
    company: actor.company,
    name: cleanName,
    initials: initialsForName(cleanName),
    email: cleanEmail,
    title:
      input.title.trim() ||
      (input.role === "team-admin" ? "Team Admin" : "Hiring Reviewer"),
    role: input.role,
    teamIds:
      input.role === "reviewer" ? resolvedTeamIds.slice(0, 1) : resolvedTeamIds,
    status: "invited",
    invitedByMemberId: actor.id,
    createdAtIso: todayIso(),
  };

  const assignJobSet = new Set(input.assignedJobIds ?? []);

  commit((prev) => ({
    ...prev,
    employerMembers: [...prev.employerMembers, newMember],
    jobs:
      newMember.role === "reviewer" && assignJobSet.size > 0
        ? prev.jobs.map((j) =>
            assignJobSet.has(j.id) &&
            j.teamId &&
            newMember.teamIds.includes(j.teamId)
              ? {
                  ...j,
                  reviewerIds: [...(j.reviewerIds ?? []), newMember.id],
                }
              : j
          )
        : prev.jobs,
  }));

  return newMember;
}

export function updateEmployerMemberAssignments(input: {
  memberId: string;
  teamIds?: string[];
  assignedJobIds?: number[];
}): void {
  const actor = selectActiveEmployerMember(state);
  const perms = getEmployerPermissions(actor);
  const target = state.employerMembers.find((m) => m.id === input.memberId);
  if (!target || target.role === "super-admin") return;

  if (target.role === "team-admin" && !perms.canManageTeams) return;
  if (target.role === "reviewer" && !perms.canAssignReviewers) return;

  commit((prev) => {
    const nextTeamIds =
      input.teamIds && perms.canManageTeams
        ? target.role === "reviewer"
          ? input.teamIds.slice(0, 1)
          : input.teamIds
        : target.teamIds;

    const assignedSet = input.assignedJobIds
      ? new Set(input.assignedJobIds)
      : null;

    return {
      ...prev,
      employerMembers: prev.employerMembers.map((m) =>
        m.id === input.memberId ? { ...m, teamIds: nextTeamIds } : m
      ),
      jobs: assignedSet
        ? prev.jobs.map((j) => {
            if (!canMemberManageJob(actor, j)) return j;
            const current = new Set(j.reviewerIds ?? []);
            const isEligible = Boolean(j.teamId && nextTeamIds.includes(j.teamId));
            if (isEligible && assignedSet.has(j.id)) {
              current.add(input.memberId);
            } else {
              current.delete(input.memberId);
            }
            return { ...j, reviewerIds: Array.from(current) };
          })
        : prev.jobs,
    };
  });
}

export function removeEmployerMember(memberId: string): void {
  const actor = selectActiveEmployerMember(state);
  const perms = getEmployerPermissions(actor);
  const target = state.employerMembers.find((m) => m.id === memberId);
  if (!target || target.role === "super-admin" || target.id === actor.id) return;

  if (target.role === "team-admin" && !perms.canInviteTeamAdmins) return;
  if (target.role === "reviewer" && !perms.canInviteReviewers) return;

  if (
    actor.role === "team-admin" &&
    !target.teamIds.some((tid) => actor.teamIds.includes(tid))
  ) {
    return;
  }

  commit((prev) => ({
    ...prev,
    employerMembers: prev.employerMembers.filter((m) => m.id !== memberId),
    jobs: prev.jobs.map((j) => ({
      ...j,
      reviewerIds: (j.reviewerIds ?? []).filter((id) => id !== memberId),
    })),
  }));
}

export function setJobReviewers(jobId: number, reviewerIds: string[]): void {
  const actor = selectActiveEmployerMember(state);
  const targetJob = state.jobs.find((j) => j.id === jobId);
  if (!targetJob || !canMemberManageJob(actor, targetJob)) return;

  const validReviewerIds = reviewerIds.filter((rid) => {
    const m = state.employerMembers.find((mem) => mem.id === rid);
    return (
      m &&
      m.role === "reviewer" &&
      m.company.toLowerCase() === targetJob.company.toLowerCase()
    );
  });

  commit((prev) => ({
    ...prev,
    jobs: prev.jobs.map((j) =>
      j.id === jobId
        ? { ...j, reviewerIds: validReviewerIds, updatedAtIso: todayIso() }
        : j
    ),
  }));
}

export function setJobTeamAdmins(jobId: number, teamAdminIds: string[]): void {
  const actor = selectActiveEmployerMember(state);
  const targetJob = state.jobs.find((j) => j.id === jobId);
  if (!targetJob || !canMemberManageJob(actor, targetJob)) return;

  const validAdminIds = teamAdminIds.filter((aid) => {
    const m = state.employerMembers.find((mem) => mem.id === aid);
    return (
      m &&
      m.role === "team-admin" &&
      m.company.toLowerCase() === targetJob.company.toLowerCase()
    );
  });

  commit((prev) => ({
    ...prev,
    jobs: prev.jobs.map((j) =>
      j.id === jobId
        ? { ...j, teamAdminIds: validAdminIds, updatedAtIso: todayIso() }
        : j
    ),
  }));
}

/* -------------------------------------------------------------------------- */
/* Internal Operations Portal (/internal) — Selectors & Admin Actions         */
/* -------------------------------------------------------------------------- */

function getTabActiveInternalMemberId(s: MarketplaceState): string {
  if (typeof window !== "undefined") {
    try {
      const tabId = window.sessionStorage.getItem(SESSION_INTERNAL_MEMBER_KEY);
      if (tabId && (s.internalTeamMembers ?? []).some((m) => m.id === tabId)) {
        return tabId;
      }
    } catch {
      // ignore sessionStorage errors
    }
  }
  return s.activeInternalMemberId || "int-sa-ashik";
}

export function selectActiveInternalMember(
  s: MarketplaceState = state
): InternalTeamMember {
  const roster =
    s.internalTeamMembers && s.internalTeamMembers.length > 0
      ? s.internalTeamMembers
      : INTERNAL_SEED_TEAM;
  const targetId = getTabActiveInternalMemberId(s);
  return roster.find((m) => m.id === targetId) ?? roster[0];
}

export function useActiveInternalMember(): InternalTeamMember {
  const store = useMarketplaceStore();
  return selectActiveInternalMember(store);
}

export function switchActiveInternalMember(memberId: string): void {
  const roster = state.internalTeamMembers ?? INTERNAL_SEED_TEAM;
  if (!roster.some((m) => m.id === memberId)) return;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(SESSION_INTERNAL_MEMBER_KEY, memberId);
    } catch {
      // ignore
    }
  }
  listeners.forEach((l) => l());
}

function makeAuditEntry(
  action: string,
  targetType: AdminAuditEntry["targetType"],
  targetLabel: string,
  detail: string,
  company?: string
): AdminAuditEntry {
  const admin = selectActiveInternalMember(state);
  return {
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestampIso: todayIso(),
    timeLabel: `Today, ${nowTimeLabel()}`,
    adminId: admin.id,
    adminName: admin.name,
    adminRole: admin.role,
    action,
    targetType,
    targetLabel,
    detail,
    ...(company ? { company } : {}),
  };
}

export function selectRecruiterAccounts(
  s: MarketplaceState = state
): RecruiterAccount[] {
  return s.recruiterAccounts && s.recruiterAccounts.length > 0
    ? s.recruiterAccounts
    : INTERNAL_SEED_RECRUITERS;
}

export function selectEmployerAccounts(
  s: MarketplaceState = state
): EmployerAccountRecord[] {
  const accounts =
    s.employerAccounts && s.employerAccounts.length > 0
      ? s.employerAccounts
      : buildSeedEmployerAccounts();
  return accounts.map((acc) =>
    acc.company.toLowerCase() === s.activeEmployerCompany.toLowerCase()
      ? {
          ...acc,
          subscription: {
            ...acc.subscription,
            ...s.employerSubscription,
            bonusCredits: acc.subscription.bonusCredits ?? 0,
            customMaxActiveJobs: acc.subscription.customMaxActiveJobs,
            customPrioritySlots: acc.subscription.customPrioritySlots,
          },
          billingProfile: s.employerBillingProfile,
          primaryContact: s.activeEmployerContact,
        }
      : acc
  );
}

export function selectRecruiterPayouts(
  s: MarketplaceState = state
): RecruiterPayoutRecord[] {
  const recruiters = selectRecruiterAccounts(s);
  const recruiterById = new Map(recruiters.map((r) => [r.id, r]));
  const overrides = s.recruiterPayoutOverrides ?? {};
  const records: RecruiterPayoutRecord[] = [];

  for (const c of s.candidates) {
    const rec =
      recruiterById.get(c.recruiterId ?? "rec-aisha-01") ?? recruiters[0];
    if (c.earningModel === "shortlist") {
      const triggered =
        c.status === "shortlisted" ||
        c.status === "interview" ||
        c.status === "offered" ||
        c.status === "joined" ||
        Boolean(c.shortlistedDateIso);
      if (!triggered) continue;
      const id = `PAY-${c.id}`;
      const ov = overrides[id];
      records.push({
        id,
        recruiterId: rec.id,
        recruiterName: rec.name,
        candidateId: c.id,
        candidateName: c.name,
        company: c.company,
        jobId: c.jobId,
        roleTitle: c.role,
        earningModel: "shortlist",
        amount: c.commissionAmount,
        status: ov?.status ?? "ready",
        triggerLabel: "Shortlisted by employer",
        triggeredDateIso: c.shortlistedDateIso ?? c.submittedDateIso,
        utrReference: ov?.utrReference,
        paidDateLabel: ov?.paidDateLabel,
      });
    } else if (c.status === "joined") {
      const id = `PAY-${c.id}`;
      const ov = overrides[id];
      records.push({
        id,
        recruiterId: rec.id,
        recruiterName: rec.name,
        candidateId: c.id,
        candidateName: c.name,
        company: c.company,
        jobId: c.jobId,
        roleTitle: c.role,
        earningModel: "closure",
        amount: c.commissionAmount,
        status: !c.retentionVerified ? "in-retention" : ov?.status ?? "ready",
        triggerLabel: c.retentionVerified
          ? "30-day retention verified"
          : "Joined · Awaiting 30-day retention",
        triggeredDateIso: c.retentionVerifiedDateIso ?? c.joinedDateIso ?? todayIso(),
        utrReference: ov?.utrReference,
        paidDateLabel: ov?.paidDateLabel,
      });
    }
  }

  return records.sort((a, b) => b.triggeredDateIso.localeCompare(a.triggeredDateIso));
}

export function completeInternalVetting(input: {
  candidateId: number;
  decision: "approve" | "request-changes" | "reject";
  verifiedRequirements: string[];
  missingRequirements: string[];
  superhireFeedback: string;
  matchScore?: string;
}): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canVetCandidates) return false;
  const target = state.candidates.find((c) => c.id === input.candidateId);
  if (!target) return false;

  const feedback = input.superhireFeedback.trim();
  const resolvedScore = input.matchScore?.trim() || target.matchScore;

  commit((prev) => {
    const nextNotifications = [...prev.notifications];
    const nextCandidates = prev.candidates.map((c) => {
      if (c.id !== input.candidateId) return c;

      if (input.decision === "approve") {
        nextNotifications.unshift(
          {
            id: `emp-vet-${c.id}-${Date.now()}`,
            portal: "employer",
            title: `${c.name} vetted by SuperHire`,
            description: `${c.role} · ${resolvedScore} · Ready for review`,
            time: "Just now",
            unread: true,
            candidateId: c.id,
            jobId: c.jobId,
            kind: "candidate",
            avatarInitials: c.initials,
          },
          {
            id: `rec-vet-${c.id}-${Date.now()}`,
            portal: "recruiter",
            title: `${c.name} passed SuperHire vetting`,
            description: `Forwarded to ${c.company} for ${c.role}`,
            time: "Just now",
            unread: true,
            candidateId: c.id,
            jobId: c.jobId,
            kind: "candidate",
            avatarInitials: c.initials,
          }
        );

        return {
          ...c,
          status: "employer-review" as CandidateStatus,
          vettingDecision: "approved" as const,
          vettedByAdminName: admin.name,
          vettedDateIso: todayIso(),
          matchScore: resolvedScore,
          verifiedRequirements: input.verifiedRequirements,
          missingRequirements: input.missingRequirements,
          superhireFeedback: feedback || undefined,
          stageName: "Employer Review",
          stageSubtext: `Vetted by SuperHire · Awaiting ${c.company} review`,
          stageDuration: "Vetted just now",
          stages: c.stages.map((st) => {
            if (st.step <= 2) {
              return {
                ...st,
                state: "done" as const,
                date: st.date || todayLabel(),
                outcome:
                  st.step === 2
                    ? `Vetted by ${admin.name} (${resolvedScore}) and forwarded to ${c.company}.`
                    : st.outcome,
              };
            }
            if (st.step === 3) {
              return {
                ...st,
                state: "current" as const,
                date: todayLabel(),
                updateText: `Ready for ${c.company} hiring team review.`,
              };
            }
            return st;
          }),
          activities: [
            {
              id: `act-vet-${Date.now()}-${c.id}`,
              date: todayLabel(),
              time: nowTimeLabel(),
              title: "Approved by SuperHire Vetting",
              detail: `${admin.name} verified profile (${resolvedScore}) and forwarded to ${c.company}.${feedback ? ` Note: ${feedback}` : ""}`,
            },
            ...c.activities,
          ],
        };
      }

      if (input.decision === "request-changes") {
        nextNotifications.unshift({
          id: `rec-chg-${c.id}-${Date.now()}`,
          portal: "recruiter",
          title: `Action required: Update ${c.name}'s submission`,
          description: feedback || "SuperHire vetting requested additional details",
          time: "Just now",
          unread: true,
          candidateId: c.id,
          jobId: c.jobId,
          kind: "candidate",
          avatarInitials: c.initials,
        });

        return {
          ...c,
          status: "superhire-review" as CandidateStatus,
          vettingDecision: "changes-requested" as const,
          vettedByAdminName: admin.name,
          vettedDateIso: todayIso(),
          matchScore: resolvedScore,
          verifiedRequirements: input.verifiedRequirements,
          missingRequirements: input.missingRequirements,
          superhireFeedback: feedback || "Additional details requested by SuperHire vetting.",
          stageName: "Changes requested",
          stageSubtext: feedback || "SuperHire requested profile updates before forwarding",
          stageDuration: "Updated just now",
          activities: [
            {
              id: `act-chg-${Date.now()}-${c.id}`,
              date: todayLabel(),
              time: nowTimeLabel(),
              title: "Changes requested · SuperHire vetting",
              detail: `${admin.name} requested updates before forwarding to ${c.company}.${feedback ? ` Feedback: ${feedback}` : ""}`,
            },
            ...c.activities,
          ],
        };
      }

      // Reject at vetting
      nextNotifications.unshift({
        id: `rec-vrej-${c.id}-${Date.now()}`,
        portal: "recruiter",
        title: `${c.name} not approved at SuperHire vetting`,
        description: feedback || `${c.role} · ${c.company}`,
        time: "Just now",
        unread: true,
        candidateId: c.id,
        jobId: c.jobId,
        kind: "candidate",
        avatarInitials: c.initials,
      });

      return {
        ...c,
        status: "rejected" as CandidateStatus,
        rejectedAtStage: "superhire-review" as CandidateStatus,
        vettingDecision: "rejected" as const,
        vettedByAdminName: admin.name,
        vettedDateIso: todayIso(),
        matchScore: resolvedScore,
        verifiedRequirements: input.verifiedRequirements,
        missingRequirements: input.missingRequirements,
        superhireFeedback: feedback || "Did not meet mandatory role criteria during vetting.",
        stageName: "Not approved · SuperHire",
        stageSubtext: feedback || "Rejected during SuperHire double-vetting review",
        stageDuration: "Updated just now",
        stages: c.stages.map((st) => {
          if (st.step === 1) return { ...st, state: "done" as const };
          if (st.step === 2) {
            return {
              ...st,
              state: "not-approved" as const,
              badgeLabel: "Not approved · SuperHire",
              date: todayLabel(),
              updateText: feedback || "Did not pass mandatory vetting checks.",
            };
          }
          return { ...st, state: "upcoming" as const, updateText: undefined };
        }),
        activities: [
          {
            id: `act-vrej-${Date.now()}-${c.id}`,
            date: todayLabel(),
            time: nowTimeLabel(),
            title: "Not approved · SuperHire",
            detail: `${admin.name} rejected at vetting.${feedback ? ` Feedback: ${feedback}` : ""}`,
          },
          ...c.activities,
        ],
      };
    });

    const auditAction =
      input.decision === "approve"
        ? "Approved vetting"
        : input.decision === "request-changes"
          ? "Requested vetting changes"
          : "Rejected at vetting";

    return {
      ...prev,
      candidates: nextCandidates,
      notifications: nextNotifications,
      auditLog: [
        makeAuditEntry(
          auditAction,
          "candidate",
          target.name,
          `${target.company} · ${target.role}${feedback ? ` — ${feedback}` : ""}`,
          target.company
        ),
        ...(prev.auditLog ?? []),
      ],
    };
  });

  return true;
}

export function adminProxyTransitionCandidate(input: {
  candidateId: number;
  nextStatus: CandidateStatus;
  note?: string;
  interviewRound?: number;
  finalCtcLpa?: number;
  waiveOrRefundCredit?: "refund" | "consume";
}): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canProxyCandidates) return false;
  const target = state.candidates.find((c) => c.id === input.candidateId);
  if (!target) return false;

  const cleanNote = input.note?.trim();
  const targetStep = STAGE_STEP_MAP[input.nextStatus];
  const resolvedRound =
    input.nextStatus === "interview"
      ? input.interviewRound ??
        (target.status === "interview" ? (target.interviewRound ?? 1) + 1 : 1)
      : target.interviewRound;

  const stageLabelMap: Record<CandidateStatus, string> = {
    submitted: "Submitted",
    "superhire-review": "SuperHire Review",
    "employer-review": "Employer Review",
    "under-review": "Employer Review",
    shortlisted: "Shortlisted",
    interview: `Interview · Round ${resolvedRound ?? 1}`,
    offered: "Offer Extended",
    joined: "Joined",
    "on-hold": "On Hold",
    dropped: "Dropped",
    rejected: "Rejected",
  };
  const stageName = stageLabelMap[input.nextStatus];
  const stageSubtext =
    cleanNote || `Updated by SuperHire Admin (${admin.name}) on behalf of ${target.company}`;

  commit((prev) => {
    const isShortlistedNow =
      input.nextStatus === "shortlisted" ||
      input.nextStatus === "interview" ||
      input.nextStatus === "offered" ||
      input.nextStatus === "joined";

    const nextCandidates = prev.candidates.map((c) => {
      if (c.id !== input.candidateId) return c;
      const hasFinalCtc =
        (input.nextStatus === "offered" || input.nextStatus === "joined") &&
        c.earningModel === "closure" &&
        typeof input.finalCtcLpa === "number" &&
        input.finalCtcLpa > 0;
      const nextCommAmt = hasFinalCtc
        ? Math.round(input.finalCtcLpa! * 100000 * CLOSURE_FEE_RATE)
        : undefined;

      return {
        ...c,
        status: input.nextStatus,
        interviewRound: resolvedRound,
        stageName,
        stageSubtext,
        stageDuration: "Updated just now",
        creditConsumed:
          input.waiveOrRefundCredit === "refund"
            ? false
            : input.waiveOrRefundCredit === "consume"
              ? true
              : c.creditConsumed,
        ...(hasFinalCtc && nextCommAmt
          ? {
              finalCtcLpa: input.finalCtcLpa,
              commissionAmount: nextCommAmt,
              commission: formatInr(nextCommAmt),
            }
          : {}),
        shortlistedDateIso:
          isShortlistedNow && !c.shortlistedDateIso
            ? todayIso()
            : c.shortlistedDateIso,
        shortlistedByName:
          isShortlistedNow && !c.shortlistedByName
            ? `${admin.name} (SuperHire Admin)`
            : c.shortlistedByName,
        joinedDateIso:
          input.nextStatus === "joined" && !c.joinedDateIso
            ? todayIso()
            : c.joinedDateIso,
        rejectedAtStage:
          input.nextStatus === "rejected" ? c.status : c.rejectedAtStage,
        droppedAtStage:
          input.nextStatus === "dropped" ? c.status : c.droppedAtStage,
        stages: c.stages.map((st) => {
          if (input.nextStatus === "joined") {
            return { ...st, state: "done" as const, date: st.date || todayLabel() };
          }
          if (st.step < targetStep) {
            return { ...st, state: "done" as const, date: st.date || todayLabel() };
          }
          if (st.step === targetStep) {
            return {
              ...st,
              state:
                input.nextStatus === "on-hold"
                  ? ("on-hold" as const)
                  : input.nextStatus === "dropped"
                    ? ("withdrawn" as const)
                    : input.nextStatus === "rejected"
                      ? ("not-shortlisted" as const)
                      : ("current" as const),
              date: todayLabel(),
              badgeLabel: stageName,
              updateText: stageSubtext,
            };
          }
          return { ...st, state: "upcoming" as const, updateText: undefined };
        }),
        activities: [
          {
            id: `act-adm-${Date.now()}`,
            date: todayLabel(),
            time: nowTimeLabel(),
            title: `${stageName} (SuperHire Admin)`,
            detail: stageSubtext,
          },
          ...c.activities,
        ],
      };
    });

    const isActiveCo =
      target.company.toLowerCase() === prev.activeEmployerCompany.toLowerCase();
    const creditDelta =
      input.waiveOrRefundCredit === "refund"
        ? -1
        : input.waiveOrRefundCredit === "consume"
          ? 1
          : 0;

    const nextSub =
      isActiveCo && creditDelta !== 0
        ? {
            ...prev.employerSubscription,
            usedCredits: Math.max(
              0,
              Math.min(
                prev.employerSubscription.totalCredits,
                prev.employerSubscription.usedCredits + creditDelta
              )
            ),
          }
        : prev.employerSubscription;

    const nextAccounts = (prev.employerAccounts ?? []).map((acc) => {
      if (acc.company.toLowerCase() !== target.company.toLowerCase() || creditDelta === 0) {
        return acc;
      }
      return {
        ...acc,
        subscription: {
          ...acc.subscription,
          usedCredits: Math.max(0, acc.subscription.usedCredits + creditDelta),
        },
      };
    });

    return {
      ...prev,
      candidates: nextCandidates,
      employerSubscription: nextSub,
      employerAccounts: nextAccounts,
      notifications: [
        {
          id: `rec-adm-${Date.now()}`,
          portal: "recruiter",
          title: `${target.name} moved to ${stageName}`,
          description: `${target.company} · Updated by SuperHire Admin`,
          time: "Just now",
          unread: true,
          candidateId: target.id,
          jobId: target.jobId,
          kind: "candidate",
          avatarInitials: target.initials,
        },
        ...prev.notifications,
      ],
      auditLog: [
        makeAuditEntry(
          `Proxy stage → ${stageName}`,
          "candidate",
          target.name,
          `${target.company}${creditDelta === -1 ? " · Refunded 1 credit" : creditDelta === 1 ? " · Consumed 1 credit" : ""}${cleanNote ? ` — ${cleanNote}` : ""}`,
          target.company
        ),
        ...(prev.auditLog ?? []),
      ],
    };
  });

  return true;
}

export function adminProxyConfirmRetention(candidateId: number): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageFinance && !getInternalPermissions(admin).canProxyCandidates) {
    return false;
  }
  const target = state.candidates.find((c) => c.id === candidateId);
  if (!target) return false;

  commit((prev) => ({
    ...prev,
    candidates: prev.candidates.map((c) =>
      c.id === candidateId
        ? {
            ...c,
            retentionVerified: true,
            retentionVerifiedDateIso: todayIso(),
            stageSubtext: "30-day retention verified by SuperHire Admin · Closure payout unlocked",
            stageDuration: "Verified just now",
            activities: [
              {
                id: `act-ret-adm-${Date.now()}`,
                date: todayLabel(),
                time: nowTimeLabel(),
                title: "30-day retention verified (SuperHire Admin)",
                detail: `${admin.name} verified retention on behalf of ${c.company}. Closure commission (${c.commission}) unlocked.`,
              },
              ...c.activities,
            ],
          }
        : c
    ),
    notifications: [
      {
        id: `rec-ret-adm-${Date.now()}`,
        portal: "recruiter",
        title: `Closure commission unlocked (${target.commission})`,
        description: `${target.name} completed 30-day retention at ${target.company}`,
        time: "Just now",
        unread: true,
        candidateId: target.id,
        kind: "billing",
        avatarInitials: target.initials,
      },
      ...prev.notifications,
    ],
    auditLog: [
      makeAuditEntry(
        "Verified 30-day retention",
        "candidate",
        target.name,
        `Unlocked ${target.commission} closure payout for ${target.company}.`,
        target.company
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return true;
}

export function adminUpdateEmployerPlanAndCredits(input: {
  company: string;
  planId?: EmployerSubscriptionPlanId;
  bonusCreditsDelta?: number;
  refundCredits?: number;
  customMaxActiveJobs?: number | null;
  customPrioritySlots?: number;
  status?: EmployerAccountStatus;
  reason?: string;
}): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManagePlansAndCredits) return false;

  commit((prev) => {
    const accounts = prev.employerAccounts ?? buildSeedEmployerAccounts();
    const targetAcc = accounts.find(
      (a) => a.company.toLowerCase() === input.company.toLowerCase()
    );
    if (!targetAcc) return prev;

    const nextPlanId = input.planId ?? targetAcc.subscription.planId;
    const planCfg = getSubscriptionPlanConfig({ planId: nextPlanId });
    const nextBonus =
      (targetAcc.subscription.bonusCredits ?? 0) + (input.bonusCreditsDelta ?? 0);
    const nextTotal = Math.max(0, planCfg.totalCredits + nextBonus);
    const nextUsed = Math.max(
      0,
      Math.min(
        nextTotal,
        targetAcc.subscription.usedCredits - (input.refundCredits ?? 0)
      )
    );

    const nextSub = {
      ...targetAcc.subscription,
      planId: nextPlanId,
      status: "active" as const,
      totalCredits: nextTotal,
      usedCredits: nextUsed,
      bonusCredits: nextBonus,
      customMaxActiveJobs:
        input.customMaxActiveJobs !== undefined
          ? input.customMaxActiveJobs
          : targetAcc.subscription.customMaxActiveJobs,
      customPrioritySlots:
        input.customPrioritySlots !== undefined
          ? input.customPrioritySlots
          : targetAcc.subscription.customPrioritySlots,
    };

    const isActiveCo =
      input.company.toLowerCase() === prev.activeEmployerCompany.toLowerCase();

    return {
      ...prev,
      employerSubscription: isActiveCo
        ? {
            planId: nextSub.planId,
            status: nextSub.status,
            totalCredits: nextSub.totalCredits,
            usedCredits: nextSub.usedCredits,
            startDateIso: nextSub.startDateIso,
            expiresDateIso: nextSub.expiresDateIso,
          }
        : prev.employerSubscription,
      employerAccounts: accounts.map((a) =>
        a.company.toLowerCase() === input.company.toLowerCase()
          ? {
              ...a,
              status: input.status ?? a.status,
              subscription: nextSub,
            }
          : a
      ),
      auditLog: [
        makeAuditEntry(
          "Updated employer plan/credits",
          "employer",
          input.company,
          [
            `Plan: ${planCfg.shortLabel}`,
            input.bonusCreditsDelta ? `Bonus credits: ${input.bonusCreditsDelta > 0 ? "+" : ""}${input.bonusCreditsDelta}` : "",
            input.refundCredits ? `Refunded: +${input.refundCredits} credit(s)` : "",
            input.reason ? `Reason: ${input.reason}` : "",
          ]
            .filter(Boolean)
            .join(" · "),
          input.company
        ),
        ...(prev.auditLog ?? []),
      ],
    };
  });
  return true;
}

export function adminOnboardEmployer(input: {
  company: string;
  domain: string;
  contactName: string;
  contactEmail: string;
  planId: EmployerSubscriptionPlanId;
  gstin?: string;
}): EmployerAccountRecord | null {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageEmployers) return null;
  const cleanCo = input.company.trim();
  if (!cleanCo) return null;
  const planCfg = getSubscriptionPlanConfig({ planId: input.planId });

  const newAccount: EmployerAccountRecord = {
    company: cleanCo,
    status: "active",
    subscription: {
      planId: input.planId,
      status: "active",
      totalCredits: planCfg.totalCredits,
      usedCredits: 0,
      bonusCredits: 0,
      startDateIso: todayIso(),
      expiresDateIso: "2027-06-08",
    },
    billingProfile: {
      legalEntityName: `${cleanCo} India Private Limited`,
      gstin: input.gstin?.trim() || "PENDING-GSTIN",
      billingAddress: "Bengaluru, India",
      billingEmail: input.contactEmail.trim(),
      paymentTerms: planCfg.consolidatedGstInvoicing ? "Net 15 days" : "Prepaid",
      defaultPaymentMethod: "NEFT / Corporate Wire",
    },
    notificationSettings: {
      notifyNewVetted: true,
      notifyRetentionDue: true,
      notifyInvoiceIssued: true,
      notifyRolePaused: false,
    },
    primaryContact: {
      name: input.contactName.trim(),
      role: "Super Admin",
      email: input.contactEmail.trim(),
    },
    accountManagerId: admin.id,
    createdAtIso: todayIso(),
  };

  const saMember: EmployerMember = {
    id: `emp-sa-${Date.now()}`,
    company: cleanCo,
    name: input.contactName.trim(),
    initials: initialsForName(input.contactName),
    email: input.contactEmail.trim().toLowerCase(),
    title: "Super Admin",
    role: "super-admin",
    teamIds: [],
    status: "active",
    createdAtIso: todayIso(),
  };

  commit((prev) => ({
    ...prev,
    employerAccounts: [newAccount, ...(prev.employerAccounts ?? [])],
    employerMembers: [...prev.employerMembers, saMember],
    companyProfiles: {
      ...prev.companyProfiles,
      [cleanCo]: {
        openJobs: "1",
        domain: "Technology",
        businessModel: "B2B SaaS",
        employees: "200–1,000",
        valuation: "Private",
        established: "2020",
        headquarters: "Bengaluru, India",
        website: input.domain.trim() || `${cleanCo.toLowerCase().replace(/\s+/g, "")}.com`,
        about: `${cleanCo} is hiring verified talent through SuperHire.`,
        culture: ["High-ownership engineering", "Fast product iteration"],
        perks: ["Competitive base + equity", "Flexible hybrid work"],
      },
    },
    auditLog: [
      makeAuditEntry(
        "Onboarded employer",
        "employer",
        cleanCo,
        `Plan: ${planCfg.shortLabel} · Primary contact: ${input.contactName}`,
        cleanCo
      ),
      ...(prev.auditLog ?? []),
    ],
  }));

  return newAccount;
}

export function adminCreateEmployerTeam(
  company: string,
  name: string,
  description: string
): EmployerTeam | null {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageEmployers) return null;
  const cleanName = name.trim();
  if (!cleanName) return null;
  const newTeam: EmployerTeam = {
    id: `team-${Date.now()}`,
    company,
    name: cleanName,
    description: description.trim() || `${cleanName} hiring team.`,
    createdAtIso: todayIso(),
  };
  commit((prev) => ({
    ...prev,
    employerTeams: [...prev.employerTeams, newTeam],
    auditLog: [
      makeAuditEntry("Created employer team", "team", cleanName, `Added to ${company}.`, company),
      ...(prev.auditLog ?? []),
    ],
  }));
  return newTeam;
}

export function adminInviteEmployerMember(input: {
  company: string;
  name: string;
  email: string;
  title: string;
  role: EmployerRole;
  teamIds: string[];
}): EmployerMember | null {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageEmployers) return null;
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanName || !cleanEmail) return null;

  const member: EmployerMember = {
    id: `emp-adm-${Date.now()}`,
    company: input.company,
    name: cleanName,
    initials: initialsForName(cleanName),
    email: cleanEmail,
    title: input.title.trim() || EMPLOYER_ROLE_LABEL[input.role],
    role: input.role,
    teamIds: input.teamIds,
    status: "active",
    createdAtIso: todayIso(),
  };

  commit((prev) => ({
    ...prev,
    employerMembers: [...prev.employerMembers, member],
    auditLog: [
      makeAuditEntry(
        "Added employer member",
        "employer",
        cleanName,
        `Role: ${EMPLOYER_ROLE_LABEL[input.role]} at ${input.company}`,
        input.company
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return member;
}

export function adminSetJobStatus(
  jobId: number,
  status: EmployerJobStatus
): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageRoles) return false;
  const target = state.jobs.find((j) => j.id === jobId);
  if (!target) return false;

  commit((prev) => ({
    ...prev,
    jobs: prev.jobs.map((j) =>
      j.id === jobId
        ? {
            ...j,
            status,
            badge:
              status === "paused"
                ? "paused"
                : status === "closed"
                  ? "closed"
                  : j.badge === "paused" || j.badge === "closed"
                    ? undefined
                    : j.badge,
            updatedAtIso: todayIso(),
          }
        : j
    ),
    auditLog: [
      makeAuditEntry(
        `Set role ${status}`,
        "job",
        `${target.company} · ${target.role}`,
        `Admin updated role status to ${status}.`,
        target.company
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return true;
}

export function adminToggleJobPriority(jobId: number): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageRoles) return false;
  const target = state.jobs.find((j) => j.id === jobId);
  if (!target) return false;
  const nextPriority = target.badge !== "priority";

  commit((prev) => ({
    ...prev,
    jobs: prev.jobs.map((j) =>
      j.id === jobId
        ? {
            ...j,
            badge: nextPriority
              ? "priority"
              : j.badge === "priority"
                ? undefined
                : j.badge,
            updatedAtIso: todayIso(),
          }
        : j
    ),
    auditLog: [
      makeAuditEntry(
        nextPriority ? "Enabled Priority badge" : "Removed Priority badge",
        "job",
        `${target.company} · ${target.role}`,
        `Admin override applied for ${target.company}.`,
        target.company
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return true;
}

export function adminCreateJobForEmployer(
  company: string,
  input: CreateJobInput
): MarketplaceJob | null {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageRoles) return null;
  const newId = Date.now();
  const companyProfile = state.companyProfiles[company];
  const domain = companyProfile?.website || `${company.toLowerCase()}.com`;
  const pkg = { min: input.pkgMin, max: input.pkgMax };
  const closureRange = getEstimatedClosureFeeRange(pkg.min, pkg.max);
  const commission =
    input.earningModel === "closure"
      ? formatInr(closureRange.max)
      : formatInr(input.commissionAmount);

  const newJob: MarketplaceJob = {
    id: newId,
    company,
    domain,
    companyLogoUrl: logoUrl(domain),
    role: input.role.trim(),
    pkg,
    packageLabel: formatPackage(pkg),
    commission,
    commissionAmount: input.commissionAmount,
    earningModel: input.earningModel,
    status: "active",
    badge: input.priority ? "priority" : "just-in",
    jobType: input.jobType,
    mode: input.mode,
    locations: input.locations,
    location: formatLocations(input.locations),
    locationFull: locationsTitle(input.locations),
    experience: input.experience,
    noticePeriod: input.noticePeriod,
    openings: input.openings,
    filledCount: 0,
    sourcingRecruitersCount: 1,
    teamId: input.teamId,
    teamAdminIds: input.teamAdminIds ?? [],
    reviewerIds: input.reviewerIds ?? [],
    skills: input.skills,
    aboutRole: input.aboutRole,
    responsibilities: input.responsibilities,
    mustHaves: input.mustHaves,
    requirements: input.requirements,
    niceToHave: input.niceToHave,
    compensationAndBenefits: input.compensationAndBenefits,
    companyInfo: companyProfile,
    createdAtIso: todayIso(),
    updatedAtIso: todayIso(),
  };

  commit((prev) => ({
    ...prev,
    jobs: [newJob, ...prev.jobs],
    auditLog: [
      makeAuditEntry(
        "Posted role for employer",
        "job",
        `${company} · ${newJob.role}`,
        `${newJob.packageLabel} · ${newJob.commission} ${newJob.earningModel}`,
        company
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return newJob;
}

export function switchActiveEmployerCompany(
  company: string,
  memberId?: string
): void {
  const account = selectEmployerAccounts(state).find(
    (a) => a.company.toLowerCase() === company.toLowerCase()
  );
  const nextMember =
    (memberId && state.employerMembers.find((m) => m.id === memberId)) ||
    state.employerMembers.find(
      (m) => m.company.toLowerCase() === company.toLowerCase()
    );

  if (nextMember && typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(SESSION_MEMBER_KEY, nextMember.id);
    } catch {
      // ignore
    }
  }

  commit((prev) => ({
    ...prev,
    activeEmployerCompany: company,
    ...(account
      ? {
          employerSubscription: {
            planId: account.subscription.planId,
            status: account.subscription.status,
            totalCredits: account.subscription.totalCredits,
            usedCredits: account.subscription.usedCredits,
            startDateIso: account.subscription.startDateIso,
            expiresDateIso: account.subscription.expiresDateIso,
          },
          employerBillingProfile: account.billingProfile,
          activeEmployerContact: account.primaryContact,
        }
      : {}),
    ...(nextMember ? { activeEmployerMemberId: nextMember.id } : {}),
  }));
}

export function adminUpdateRecruiterKyc(
  recruiterId: string,
  kycStatus: RecruiterKycStatus
): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageRecruiters) return false;
  const target = selectRecruiterAccounts(state).find((r) => r.id === recruiterId);
  if (!target) return false;

  commit((prev) => ({
    ...prev,
    recruiterAccounts: selectRecruiterAccounts(prev).map((r) =>
      r.id === recruiterId ? { ...r, kycStatus } : r
    ),
    auditLog: [
      makeAuditEntry(
        `Updated recruiter KYC → ${kycStatus}`,
        "recruiter",
        target.name,
        `Status changed from ${target.kycStatus} to ${kycStatus}.`
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return true;
}

export function adminSettleRecruiterPayout(
  payoutId: string,
  utrReference: string
): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageFinance) return false;
  const payout = selectRecruiterPayouts(state).find((p) => p.id === payoutId);
  if (!payout) return false;

  commit((prev) => ({
    ...prev,
    recruiterPayoutOverrides: {
      ...(prev.recruiterPayoutOverrides ?? {}),
      [payoutId]: {
        status: "paid",
        utrReference: utrReference.trim() || `UTR${Date.now().toString().slice(-8)}`,
        paidDateLabel: formatIsoDateLabel(todayIso()),
      },
    },
    notifications: [
      {
        id: `rec-pay-${Date.now()}`,
        portal: "recruiter",
        title: `Payout disbursed (${formatInr(payout.amount)})`,
        description: `${payout.candidateName} · ${payout.company} · UTR ${utrReference.trim() || "Recorded"}`,
        time: "Just now",
        unread: true,
        candidateId: payout.candidateId,
        kind: "billing",
      },
      ...prev.notifications,
    ],
    auditLog: [
      makeAuditEntry(
        "Disbursed recruiter payout",
        "finance",
        `${payout.recruiterName} · ${formatInr(payout.amount)}`,
        `${payout.candidateName} (${payout.company}) · UTR: ${utrReference.trim() || "Auto"}`,
        payout.company
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return true;
}

export function adminMarkInvoicePaid(invoiceId: string): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canManageFinance) return false;
  const inv = state.invoices.find((i) => i.id === invoiceId);
  if (!inv) return false;

  commit((prev) => ({
    ...prev,
    invoices: prev.invoices.map((i) =>
      i.id === invoiceId
        ? {
            ...i,
            status: "paid",
            paidDateLabel: formatIsoDateLabel(todayIso()),
            paymentMethod: "NEFT · Verified by Admin",
          }
        : i
    ),
    auditLog: [
      makeAuditEntry(
        "Marked invoice paid",
        "finance",
        inv.reference,
        `Total ${formatInr(inv.totalAmount)} incl. GST.`,
        prev.activeEmployerCompany
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return true;
}

export function createEscalationTicket(input: {
  category: EscalationCategory;
  severity: EscalationSeverity;
  title: string;
  description: string;
  company?: string;
  candidateId?: number;
  jobId?: number;
  recruiterId?: string;
  reportedBy: "employer" | "recruiter" | "system";
}): EscalationTicket {
  const admin = selectActiveInternalMember(state);
  const ticket: EscalationTicket = {
    id: `ESC-${Math.floor(1042 + Math.random() * 900)}`,
    category: input.category,
    severity: input.severity,
    status: "open",
    title: input.title.trim(),
    description: input.description.trim(),
    company: input.company,
    candidateId: input.candidateId,
    jobId: input.jobId,
    recruiterId: input.recruiterId,
    reportedBy: input.reportedBy,
    assignedToAdminId: admin.id,
    createdAtLabel: "Just now",
    createdAtIso: todayIso(),
  };

  commit((prev) => ({
    ...prev,
    escalations: [ticket, ...(prev.escalations ?? [])],
    auditLog: [
      makeAuditEntry(
        "Logged escalation",
        "escalation",
        `${ticket.id} · ${ticket.title}`,
        ticket.description,
        ticket.company
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return ticket;
}

export function updateEscalationStatus(
  ticketId: string,
  status: EscalationStatus
): void {
  commit((prev) => ({
    ...prev,
    escalations: (prev.escalations ?? []).map((t) =>
      t.id === ticketId ? { ...t, status } : t
    ),
  }));
}

export function resolveEscalationTicket(
  ticketId: string,
  resolutionNote: string
): boolean {
  const admin = selectActiveInternalMember(state);
  if (!getInternalPermissions(admin).canResolveEscalations) return false;
  const ticket = (state.escalations ?? []).find((t) => t.id === ticketId);
  if (!ticket) return false;

  commit((prev) => ({
    ...prev,
    escalations: (prev.escalations ?? []).map((t) =>
      t.id === ticketId
        ? {
            ...t,
            status: "resolved",
            resolutionNote: resolutionNote.trim() || "Resolved by SuperHire Admin.",
            resolvedByAdminName: admin.name,
            resolvedAtLabel: formatIsoDateLabel(todayIso()),
          }
        : t
    ),
    auditLog: [
      makeAuditEntry(
        "Resolved escalation",
        "escalation",
        `${ticket.id} · ${ticket.title}`,
        resolutionNote.trim() || "Marked resolved.",
        ticket.company
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
  return true;
}

export function updateInternalSettings(
  updates: Partial<InternalPortalSettings>
): void {
  const admin = selectActiveInternalMember(state);
  commit((prev) => ({
    ...prev,
    internalSettings: {
      ...(prev.internalSettings ?? {
        autoApproveVettingDemo: false,
        vettingSlaHours: 24,
        stalledReviewDays: 5,
      }),
      ...updates,
    },
    auditLog: [
      makeAuditEntry(
        "Updated internal settings",
        "team",
        "Portal configuration",
        `${admin.name} updated internal operations settings.`
      ),
      ...(prev.auditLog ?? []),
    ],
  }));
}
