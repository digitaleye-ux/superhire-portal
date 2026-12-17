import type { CandidateStatus } from "@/components/recruiter/CandidateCard";

export interface StagePrototypeProps {
  status: CandidateStatus;
  interviewRound?: number;
  previousStatus?: CandidateStatus;
  previousInterviewRound?: number;
  rejectedAtStage?: CandidateStatus;
  rejectedAtRound?: number;
  droppedAtStage?: CandidateStatus;
  droppedAtRound?: number;
  earningModel: "shortlist" | "closure";
  commissionLabel: string;
  candidateName: string;
  canAdvancePostShortlist: boolean;
  canViewFeeAmounts: boolean;
  retentionVerified: boolean;
  updateRequest?: { round: number; key: number } | null;
  rejectRequest?: { key: number } | null;
  noteRequest?: {
    mode: "add" | "edit";
    noteId?: string;
    initialText?: string;
    key: number;
  } | null;
  onTransitionStage: (
    nextStatus: CandidateStatus,
    note?: string,
    interviewRound?: number,
    finalCtcLpa?: number
  ) => void;
  onConfirmRetention: () => void;
  onAddNote?: (text: string) => void;
  onUpdateNote?: (noteId: string, text: string) => void;
}

export const STAGE_OPTIONS: { value: CandidateStatus; label: string }[] = [
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offered", label: "Offer Extended" },
  { value: "joined", label: "Joined" },
  { value: "on-hold", label: "On Hold" },
  { value: "dropped", label: "Dropped" },
  { value: "rejected", label: "Not Moving Forward" },
];

export const ACTIVE_PIPELINE_STAGES: { value: CandidateStatus; label: string }[] = [
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offered", label: "Offer" },
  { value: "joined", label: "Joined" },
];

export const NEXT_PRIMARY_STAGE: Partial<
  Record<CandidateStatus, { next: CandidateStatus; cta: string }>
> = {
  shortlisted: { next: "interview", cta: "Move to Interview" },
  interview: { next: "offered", cta: "Extend Offer" },
  offered: { next: "joined", cta: "Mark as Joined" },
  "on-hold": { next: "shortlisted", cta: "Resume to Shortlisted" },
  dropped: { next: "shortlisted", cta: "Reopen candidate" },
  rejected: { next: "shortlisted", cta: "Reopen candidate" },
};

export const STAGE_LABEL_MAP: Record<CandidateStatus, string> = {
  submitted: "Submitted",
  "superhire-review": "SuperHire Review",
  "employer-review": "Needs review",
  "under-review": "Needs review",
  shortlisted: "Shortlisted",
  interview: "Interview",
  offered: "Offer Extended",
  joined: "Joined",
  "on-hold": "On Hold",
  dropped: "Dropped",
  rejected: "Not Moving Forward",
};

export const QUICK_NOTES_BY_STAGE: Partial<Record<CandidateStatus, string[]>> = {
  "employer-review": [
    "Strong system design, proceed to Round 1",
    "Good fit on core stack",
  ],
  shortlisted: [
    "Round 1 scheduled",
    "Sent calendar invite",
  ],
  interview: [
    "Cleared Round 1, moving to HM round",
    "Strong technical bar",
  ],
  offered: [
    "Offer rolled out, awaiting sign-off",
    "Negotiating joining date",
  ],
  joined: [
    "Joined on schedule",
    "Completed onboarding",
  ],
  "on-hold": [
    "Paused pending headcount approval",
    "Comparing final panelists",
  ],
  rejected: [
    "Missing production scale experience",
    "Compensation expectations out of band",
  ],
};
