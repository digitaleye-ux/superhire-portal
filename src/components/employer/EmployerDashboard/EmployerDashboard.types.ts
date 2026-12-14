import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import type {
  EmployerBillingProfile,
  EmployerMember,
  EmployerPermissions,
  EmployerSubscription,
  MarketplaceCandidate,
  MarketplaceJob,
} from "@/store";

export interface EmployerDashboardProps {
  companyName: string;
  contactName: string;
  activeMember: EmployerMember;
  permissions: EmployerPermissions;
  teamNameById: Record<string, string>;
  jobs: MarketplaceJob[];
  vettedCandidates: MarketplaceCandidate[];
  subscription?: EmployerSubscription;
  billingSummary: {
    totalBilledSpend: number;
    paidSpend: number;
    unbilledAccruals: number;
    inRetentionAmount: number;
    inRetentionCount: number;
    shortlistSpend: number;
    closureSpend: number;
  };
  billingProfile: EmployerBillingProfile;
  onPostRole: () => void;
  onSelectRole: (jobId: number) => void;
  onSelectCandidate: (candidateId: number) => void;
  onNavigateToCandidates: (statuses?: CandidateStatus[], jobId?: number) => void;
  onNavigateToRoles: () => void;
  onNavigateToBilling: () => void;
}
