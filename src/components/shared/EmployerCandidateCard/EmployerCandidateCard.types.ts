import type { MarketplaceCandidate } from "@/store";

export interface EmployerCandidateCardProps {
  candidate: MarketplaceCandidate;
  isSelected?: boolean;
  onSelect: () => void;
  className?: string;
}
