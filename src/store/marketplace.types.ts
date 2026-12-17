import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import type { JobDetailCompany, JobDetailData } from "@/components/recruiter/JobDetail";
import type { CandidateItem } from "@/proto/candidate-cards/data";
import type {
  ActivityEntry,
  CandidateNote,
  TimelineStage,
} from "@/proto/candidate-panel/data";
import type { CandidateProfileData } from "@/proto/candidate-profile/profileData";

export type PortalMode = "recruiter" | "employer";
export type EmployerJobStatus = "active" | "paused" | "closed";
export type EarningModel = "shortlist" | "closure";
export type EmployerRole = "super-admin" | "team-admin" | "reviewer";
export type EmployerMemberStatus = "active" | "invited";
export type EmployerSubscriptionPlanId =
  | "sprint-1m"
  | "quarterly-3m"
  | "growth-6m"
  | "enterprise-1y";

export interface EmployerSubscription {
  planId: EmployerSubscriptionPlanId;
  status: "active" | "expired";
  totalCredits: number;
  usedCredits: number;
  startDateIso: string;
  expiresDateIso: string;
}

export interface EmployerTeam {
  id: string;
  company: string;
  name: string;
  description: string;
  createdAtIso: string;
}

export interface EmployerMember {
  id: string;
  company: string;
  name: string;
  initials: string;
  email: string;
  title: string;
  role: EmployerRole;
  teamIds: string[];
  status: EmployerMemberStatus;
  invitedByMemberId?: string;
  createdAtIso: string;
}
export type BadgeKind =
  | "trending"
  | "priority"
  | "spotlight"
  | "just-in"
  | "paused"
  | "closed";

export interface MarketplaceJob extends JobDetailData {
  id: number;
  domain: string;
  pkg: { min: number; max: number };
  locations: string[];
  commissionAmount: number;
  earningModel: EarningModel;
  status: EmployerJobStatus;
  badge?: BadgeKind;
  filledCount: number;
  sourcingRecruitersCount: number;
  teamId?: string;
  teamAdminIds?: string[];
  reviewerIds?: string[];
  createdByMemberId?: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface MarketplaceCandidate extends CandidateItem {
  jobId: number;
  recruiterId?: string;
  email: string;
  phone: string;
  designation: string;
  resumeName: string;
  resumeSize: string;
  commissionAmount: number;
  earningModel: EarningModel;
  stages: TimelineStage[];
  activities: ActivityEntry[];
  verifiedRequirements: string[];
  missingRequirements?: string[];
  superhireFeedback?: string;
  submissionRemarks: string;
  recruiterPrivateNotes: CandidateNote[];
  employerPrivateNotes: CandidateNote[];
  submittedDateIso: string;
  shortlistedDateIso?: string;
  shortlistedByName?: string;
  shortlistedByRole?: string;
  joinedDateIso?: string;
  interviewRound?: number;
  previousStatus?: CandidateStatus;
  previousInterviewRound?: number;
  rejectedAtStage?: CandidateStatus;
  rejectedAtRound?: number;
  droppedAtStage?: CandidateStatus;
  droppedAtRound?: number;
  retentionVerified?: boolean;
  retentionVerifiedDateIso?: string;
  invoiceId?: string;
  creditConsumed?: boolean;
  finalCtcLpa?: number;
  profile?: CandidateProfileData;
}

export type EmployerBillableStatus =
  | "in-retention"
  | "unbilled"
  | "invoiced"
  | "paid";

export interface EmployerBillableRecord {
  id: string;
  candidateId: number;
  candidateName: string;
  initials: string;
  jobId: number;
  roleTitle: string;
  commissionModel: EarningModel;
  amount: number;
  gstAmount: number;
  totalAmount: number;
  status: EmployerBillableStatus;
  triggerLabel: string;
  triggeredDateIso: string;
  triggeredDateLabel: string;
  invoiceId?: string;
  invoiceReference?: string;
}

export interface EmployerInvoiceRecord {
  id: string;
  reference: string;
  billingPeriodLabel: string;
  issuedDateIso: string;
  issuedDateLabel: string;
  dueDateLabel: string;
  paidDateLabel?: string;
  status: "paid" | "due" | "processing";
  subtotalAmount: number;
  gstAmount: number;
  totalAmount: number;
  paymentMethod: string;
  lineItemIds: string[];
}

export interface EmployerBillingProfile {
  legalEntityName: string;
  gstin: string;
  billingAddress: string;
  billingEmail: string;
  paymentTerms: string;
  defaultPaymentMethod: string;
}

export interface EmployerNotificationSettings {
  notifyNewVetted: boolean;
  notifyRetentionDue: boolean;
  notifyInvoiceIssued: boolean;
  notifyRolePaused: boolean;
}

export interface RecruiterSettingsState {
  payoutMethod: "bank" | "upi";
  fullName: string;
  email: string;
  phone: string;
  recruiterType: string;
  accountHolder: string;
  accountNumber: string;
  ifsc: string;
  bankName: string;
  upiId: string;
  pan: string;
  gstin: string;
  notifyShortlist: boolean;
  notifyInterview: boolean;
  notifyPayout: boolean;
  notifyPriority: boolean;
}

export interface PortalNotification {
  id: string;
  portal: PortalMode;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  candidateId?: number;
  jobId?: number;
  kind: "candidate" | "job" | "billing";
  avatarInitials?: string;
  avatarUrl?: string;
}

export interface MarketplaceState {
  version: number;
  activeEmployerCompany: string;
  activeEmployerContact: {
    name: string;
    role: string;
    email: string;
  };
  companyProfiles: Record<string, JobDetailCompany>;
  employerBillingProfile: EmployerBillingProfile;
  employerNotificationSettings: EmployerNotificationSettings;
  recruiterSettings?: RecruiterSettingsState;
  employerSubscription: EmployerSubscription;
  employerTeams: EmployerTeam[];
  employerMembers: EmployerMember[];
  activeEmployerMemberId: string;
  jobs: MarketplaceJob[];
  claimedJobIds: number[];
  candidates: MarketplaceCandidate[];
  invoices: EmployerInvoiceRecord[];
  notifications: PortalNotification[];
}

export interface CreateJobInput {
  role: string;
  jobType: string;
  mode: string;
  locations: string[];
  pkgMin: number;
  pkgMax: number;
  experience: string;
  noticePeriod: string;
  openings: number;
  earningModel: EarningModel;
  commissionAmount: number;
  priority: boolean;
  skills: string[];
  aboutRole: string;
  responsibilities: string[];
  requirements: string[];
  mustHaves: string[];
  niceToHave: string[];
  compensationAndBenefits: string[];
  teamId?: string;
  teamAdminIds?: string[];
  reviewerIds?: string[];
}

export interface StageTransitionInput {
  candidateId: number;
  nextStatus: CandidateStatus;
  note?: string;
  interviewRound?: number;
  finalCtcLpa?: number;
}
