import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import type {
  EmployerMember,
  EmployerRole,
  EmployerSubscription,
  EmployerSubscriptionPlanId,
  MarketplaceCandidate,
  MarketplaceJob,
} from "./marketplace.types";

export interface EmployerSubscriptionPlanConfig {
  id: EmployerSubscriptionPlanId;
  name: string;
  shortLabel: string;
  durationLabel: string;
  totalCredits: number;
  maxActiveJobs: number | null;
  prioritySlots: number;
  allowsClosure: boolean;
  closureMinCtcLpa: number | null;
  consolidatedGstInvoicing: boolean;
}

export const EMPLOYER_SUBSCRIPTION_PLANS: Record<
  EmployerSubscriptionPlanId,
  EmployerSubscriptionPlanConfig
> = {
  "sprint-1m": {
    id: "sprint-1m",
    name: "Sprint (1 Month)",
    shortLabel: "Sprint · 1M",
    durationLabel: "30 days",
    totalCredits: 5,
    maxActiveJobs: 2,
    prioritySlots: 0,
    allowsClosure: false,
    closureMinCtcLpa: null,
    consolidatedGstInvoicing: false,
  },
  "quarterly-3m": {
    id: "quarterly-3m",
    name: "Quarterly (3 Months)",
    shortLabel: "Quarterly · 3M",
    durationLabel: "90 days",
    totalCredits: 15,
    maxActiveJobs: 4,
    prioritySlots: 1,
    allowsClosure: true,
    closureMinCtcLpa: 40,
    consolidatedGstInvoicing: false,
  },
  "growth-6m": {
    id: "growth-6m",
    name: "Growth (6 Months)",
    shortLabel: "Growth · 6M",
    durationLabel: "180 days",
    totalCredits: 30,
    maxActiveJobs: 8,
    prioritySlots: 3,
    allowsClosure: true,
    closureMinCtcLpa: 30,
    consolidatedGstInvoicing: false,
  },
  "enterprise-1y": {
    id: "enterprise-1y",
    name: "Enterprise (1 Year)",
    shortLabel: "Enterprise · 1Y",
    durationLabel: "365 days",
    totalCredits: 75,
    maxActiveJobs: null,
    prioritySlots: 8,
    allowsClosure: true,
    closureMinCtcLpa: 0,
    consolidatedGstInvoicing: true,
  },
};

export function getSubscriptionPlanConfig(
  subscription: Pick<EmployerSubscription, "planId">
): EmployerSubscriptionPlanConfig {
  return EMPLOYER_SUBSCRIPTION_PLANS[subscription.planId];
}

export const CLOSURE_FEE_RATE = 0.0133;

export function getSuperHireShortlistFee(maxCtcInr: number): number {
  if (maxCtcInr < 2_000_000) return 1500;
  if (maxCtcInr <= 4_000_000) return 2000;
  return 2500;
}

export function getEstimatedClosureFeeRange(
  minCtcInr: number,
  maxCtcInr: number
): { min: number; max: number; midpoint: number } {
  const min = Math.round(minCtcInr * CLOSURE_FEE_RATE);
  const max = Math.round(maxCtcInr * CLOSURE_FEE_RATE);
  const midpoint = Math.round(((minCtcInr + maxCtcInr) / 2) * CLOSURE_FEE_RATE);
  return { min, max, midpoint };
}

export interface EmployerPermissions {
  role: EmployerRole;
  canManageTeams: boolean;
  canInviteTeamAdmins: boolean;
  canInviteReviewers: boolean;
  canManageJobs: boolean;
  canAssignReviewers: boolean;
  canViewBillingAndSpend: boolean;
  canViewFeeAmounts: boolean;
  canManageCompanySettings: boolean;
  canAdvancePostShortlist: boolean;
  canAccessTeamDirectory: boolean;
}

export const EMPLOYER_ROLE_LABEL: Record<EmployerRole, string> = {
  "super-admin": "Super Admin",
  "team-admin": "Team Admin",
  reviewer: "Reviewer",
};

export function getEmployerPermissions(member: EmployerMember): EmployerPermissions {
  const isSuperAdmin = member.role === "super-admin";
  const isTeamAdmin = member.role === "team-admin";
  const isReviewer = member.role === "reviewer";

  return {
    role: member.role,
    canManageTeams: isSuperAdmin,
    canInviteTeamAdmins: isSuperAdmin,
    canInviteReviewers: isSuperAdmin || isTeamAdmin,
    canManageJobs: isSuperAdmin || isTeamAdmin,
    canAssignReviewers: isSuperAdmin || isTeamAdmin,
    canViewBillingAndSpend: isSuperAdmin,
    canViewFeeAmounts: !isReviewer,
    canManageCompanySettings: isSuperAdmin,
    canAdvancePostShortlist: isSuperAdmin || isTeamAdmin,
    canAccessTeamDirectory: isSuperAdmin || isTeamAdmin,
  };
}

export function canMemberAccessJob(
  member: EmployerMember,
  job: Pick<MarketplaceJob, "company" | "teamId" | "teamAdminIds" | "reviewerIds">
): boolean {
  if (job.company.toLowerCase() !== member.company.toLowerCase()) {
    return false;
  }
  if (member.role === "super-admin") {
    return true;
  }
  if (member.role === "team-admin") {
    if (job.teamAdminIds && job.teamAdminIds.length > 0) {
      return job.teamAdminIds.includes(member.id);
    }
    return Boolean(job.teamId && member.teamIds.includes(job.teamId));
  }
  return Boolean(job.reviewerIds?.includes(member.id));
}

export function canMemberManageJob(
  member: EmployerMember,
  job: Pick<MarketplaceJob, "company" | "teamId" | "teamAdminIds">
): boolean {
  if (job.company.toLowerCase() !== member.company.toLowerCase()) {
    return false;
  }
  if (member.role === "super-admin") return true;
  if (member.role === "team-admin") {
    if (job.teamAdminIds && job.teamAdminIds.length > 0) {
      return job.teamAdminIds.includes(member.id);
    }
    return Boolean(job.teamId && member.teamIds.includes(job.teamId));
  }
  return false;
}

const REVIEWER_ALLOWED_TRANSITIONS: CandidateStatus[] = [
  "shortlisted",
  "on-hold",
  "rejected",
];

export function canMemberTransitionCandidate(
  member: EmployerMember,
  candidate: Pick<MarketplaceCandidate, "status" | "jobId">,
  job: Pick<MarketplaceJob, "company" | "teamId" | "reviewerIds"> | undefined,
  nextStatus: CandidateStatus
): boolean {
  if (!job || !canMemberAccessJob(member, job)) {
    return false;
  }
  if (member.role === "super-admin" || member.role === "team-admin") {
    return true;
  }
  const isInitialScreening =
    candidate.status === "employer-review" || candidate.status === "under-review";
  return isInitialScreening && REVIEWER_ALLOWED_TRANSITIONS.includes(nextStatus);
}
