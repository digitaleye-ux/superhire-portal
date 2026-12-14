import type { MarketplaceJob } from "@/store";

export interface EmployerJobCardProps {
  job: MarketplaceJob;
  teamName?: string;
  canManageJob?: boolean;
  needsReviewCount: number;
  activePipelineCount: number;
  isSelected?: boolean;
  onSelect: () => void;
  onViewCandidates: () => void;
  onEdit: () => void;
  onTogglePause: () => void;
  onCloseRole: () => void;
  onReopenRole?: () => void;
  className?: string;
}
