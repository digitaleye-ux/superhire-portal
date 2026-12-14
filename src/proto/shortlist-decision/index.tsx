import { useState } from "react";
import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import { Button } from "@/components/shared/Button";
import { Toaster, toast } from "@/components/shared/Toast";
import s from "./ShortlistDecision.module.css";
import { ShortlistDecisionHarness } from "./ShortlistDecisionHarness";
import { STAGE_LABEL_MAP } from "./types";
import "@/index.css";

const ALL_DEMO_STAGES: CandidateStatus[] = [
  "employer-review",
  "shortlisted",
  "interview",
  "offered",
  "joined",
  "on-hold",
  "rejected",
];

export default function ShortlistDecisionProtoStandalone() {
  const [status, setStatus] = useState<CandidateStatus>("employer-review");
  const [interviewRound, setInterviewRound] = useState(1);
  const [earningModel, setEarningModel] = useState<"shortlist" | "closure">("closure");
  const [isReviewer, setIsReviewer] = useState(false);
  const [retentionVerified, setRetentionVerified] = useState(false);

  const commissionLabel = earningModel === "closure" ? "1.33% CTC" : "₹1,500";

  return (
    <div className={s.harnessPage}>
      <Toaster />
      <div className={s.harnessWrap}>
        <header className={s.harnessHeader}>
          <h1 className="text-style-heading-2">Hiring Stage & Shortlist Decision</h1>
          <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)" }}>
            Switch between all candidate stages, fee models, and employer roles using the controls below, and switch prototype variants with the bottom picker.
          </p>
        </header>

        <div className={s.harnessControls}>
          <div className={s.controlGroup}>
            <span className={`${s.controlLabel} text-style-label-3`}>Stage</span>
            {ALL_DEMO_STAGES.map((st) => (
              <Button
                key={st}
                size="sm"
                variant={status === st ? "primary" : "secondary"}
                onClick={() => {
                  setStatus(st);
                  setInterviewRound(1);
                  setRetentionVerified(false);
                }}
              >
                {STAGE_LABEL_MAP[st]}
              </Button>
            ))}
          </div>

          <div className={s.controlGroup}>
            <span className={`${s.controlLabel} text-style-label-3`}>Commission</span>
            <Button
              size="sm"
              variant={earningModel === "closure" ? "primary" : "secondary"}
              onClick={() => setEarningModel("closure")}
            >
              Pay per Closure (1.33%)
            </Button>
            <Button
              size="sm"
              variant={earningModel === "shortlist" ? "primary" : "secondary"}
              onClick={() => setEarningModel("shortlist")}
            >
              Pay per Shortlist (₹1,500)
            </Button>
          </div>

          <div className={s.controlGroup}>
            <span className={`${s.controlLabel} text-style-label-3`}>Employer role</span>
            <Button
              size="sm"
              variant={!isReviewer ? "primary" : "secondary"}
              onClick={() => setIsReviewer(false)}
            >
              Super Admin / Team Admin
            </Button>
            <Button
              size="sm"
              variant={isReviewer ? "primary" : "secondary"}
              onClick={() => setIsReviewer(true)}
            >
              Reviewer
            </Button>
          </div>
        </div>

        <div className={s.previewShell}>
          <ShortlistDecisionHarness
            status={status}
            interviewRound={interviewRound}
            earningModel={earningModel}
            commissionLabel={commissionLabel}
            candidateName="Aarav Mehta"
            canAdvancePostShortlist={!isReviewer}
            canViewFeeAmounts={!isReviewer}
            retentionVerified={retentionVerified}
            onTransitionStage={(next, note, nextRound) => {
              setStatus(next);
              if (next === "interview") {
                setInterviewRound(nextRound ?? 1);
              }
              setRetentionVerified(false);
              toast.success(
                next === "interview"
                  ? `Moved to ${STAGE_LABEL_MAP[next]} · Round ${nextRound ?? 1}`
                  : `Moved to ${STAGE_LABEL_MAP[next]}`,
                {
                  description: note || "Synced with Recruiter Tracker.",
                }
              );
            }}
            onConfirmRetention={() => {
              setRetentionVerified(true);
              toast.success("30-day retention confirmed", {
                description: "Closure fee finalized.",
              });
            }}
          />
        </div>
      </div>
    </div>
  );
}
