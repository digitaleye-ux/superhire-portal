import type { ClaimedRoleItem } from "@/components/recruiter/SelectRoleForCandidate";
import type { CandidateItem } from "@/proto/candidate-cards/data";

export interface RoleOption extends ClaimedRoleItem {
  alreadySubmitted: boolean;
  closed: boolean;
  disabled: boolean;
}

export interface AddAnotherRoleVariantProps {
  candidate: CandidateItem;
  options: RoleOption[];
  onSelect: (job: ClaimedRoleItem) => void;
  onExploreJobs: () => void;
  onClose: () => void;
}
