import type { ClaimedRoleItem } from "@/components/recruiter/SelectRoleForCandidate";
import type { CandidateItem } from "@/proto/candidate-cards/data";

export interface AddAnotherRolePopoverProps {
  /** Candidate being added to another claimed role. */
  candidate: CandidateItem;
  /** Bounding rect of the trigger button to anchor the popover to. */
  anchorRect: DOMRect;
  /** Pool of claimed roles the recruiter can submit to. */
  claimedJobs: ClaimedRoleItem[];
  /** Existing submissions for this candidate (used to mark already-submitted roles). */
  existingSubmissions: { company: string; role: string }[];
  /** Called when the recruiter picks a role. */
  onSelectJob: (job: ClaimedRoleItem) => void;
  /** Called when there are no claimed roles and the recruiter clicks Explore roles. */
  onExploreJobs: () => void;
  /** Called when the popover is dismissed (outside click or Escape). */
  onClose: () => void;
  className?: string;
}
