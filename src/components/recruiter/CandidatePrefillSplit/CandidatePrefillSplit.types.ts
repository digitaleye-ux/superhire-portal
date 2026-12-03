import type { ReactNode } from "react";
import type { CandidateItem } from "@/proto/candidate-cards/data";

export interface UniqueCandidateOption {
  id: number;
  name: string;
  email: string;
  initials: string;
  currentRole: string;
  company: string;
  skills: string[];
  alreadySubmittedToCurrentJob: boolean;
  candidate: CandidateItem;
}

export interface CandidatePrefillSplitProps {
  /** Pool of candidates submitted by the recruiter across jobs. */
  existingCandidates: CandidateItem[];
  /** Company name for the target job, used to mark already-submitted candidates. */
  currentJobCompany: string;
  /** Role title for the target job, used to mark already-submitted candidates. */
  currentJobRole: string;
  /** Currently selected candidate ID, if any. */
  selectedCandidateId: number | null;
  /** Called when the recruiter picks an existing candidate to prefill from. */
  onSelectCandidate: (candidate: CandidateItem) => void;
  /** Called when the recruiter clears the selected existing candidate. */
  onClearCandidate: () => void;
  /** Left-side primary slot (typically the Resume FileField dropzone). */
  children: ReactNode;
  className?: string;
}
