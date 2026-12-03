import type { ReactNode } from "react";
import type { CandidateItem } from "@/proto/candidate-cards/data";

export interface UniqueCandidateOption {
  id: number;
  name: string;
  initials: string;
  currentRole: string;
  company: string;
  skills: string[];
  alreadySubmittedToCurrentJob: boolean;
  candidate: CandidateItem;
}

export interface PrefillVariantProps {
  options: UniqueCandidateOption[];
  selectedCandidateId: number | null;
  onSelect: (option: UniqueCandidateOption) => void;
  onClear: () => void;
  children?: ReactNode;
}
