import { useEffect, useState } from "react";
import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import { Button } from "@/components/shared/Button";
import { CheckCircle2Icon, CheckIcon } from "@/components/shared/Icon";
import { Input } from "@/components/shared/Input";
import { Tag } from "@/components/shared/Tag";
import s from "./ShortlistDecision.module.css";
import {
  ACTIVE_PIPELINE_STAGES,
  STAGE_LABEL_MAP,
  type StagePrototypeProps,
} from "./types";

const PIPELINE_ORDER: CandidateStatus[] = [
  "shortlisted",
  "interview",
  "offered",
  "joined",
];

/**
 * Variant 2 — Interactive Pipeline Rail + Contextual Confirm
 *
 * Shows the 4 active post-shortlist stages as a clickable segmented rail.
 * Clicking a target stage lets the Team Admin confirm with an optional note;
 * Hold and Not Moving Forward stay accessible as secondary actions.
 */
export function StageSegmentedRail({
  status,
  earningModel,
  commissionLabel,
  candidateName,
  canAdvancePostShortlist,
  canViewFeeAmounts,
  retentionVerified,
  onTransitionStage,
  onConfirmRetention,
}: StagePrototypeProps) {
  const needsInitialDecision =
    status === "employer-review" || status === "under-review";
  const [targetStage, setTargetStage] = useState<CandidateStatus>(status);
  const [note, setNote] = useState("");

  useEffect(() => {
    setTargetStage(status);
    setNote("");
  }, [status]);

  const currentIdx = PIPELINE_ORDER.indexOf(status);
  const hasStageChange = !needsInitialDecision && targetStage !== status;

  return (
    <section className={s.card} aria-label="Stage advancement">
      <div className={s.headerRow}>
        <div className={s.titleGroup}>
          <h3 className={`${s.title} text-style-heading-4`}>
            {needsInitialDecision ? "Shortlist decision" : "Hiring pipeline"}
          </h3>
          {!needsInitialDecision && (
            <Tag variant="neutral" size="sm">
              {STAGE_LABEL_MAP[status]}
            </Tag>
          )}
        </div>
        {canViewFeeAmounts && (
          <Tag variant="neutral" size="sm">
            {commissionLabel} / {earningModel}
          </Tag>
        )}
      </div>

      {needsInitialDecision ? (
        <>
          {canViewFeeAmounts && (
            <p className={`${s.hint} text-style-caption`}>
              {earningModel === "shortlist"
                ? `Shortlisting moves ${candidateName} into Round 1 (${commissionLabel} shortlist fee).`
                : `Shortlisting starts interviews. ${commissionLabel} applies only after joining + 30-day retention.`}
            </p>
          )}
          <Input
            id="rail-initial-note"
            label="Optional note"
            placeholder="e.g. Shortlisted for Round 1 technical screen"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className={s.actionRow}>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                onTransitionStage("shortlisted", note.trim() || undefined);
                setNote("");
              }}
            >
              Shortlist candidate
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                onTransitionStage("on-hold", note.trim() || undefined);
                setNote("");
              }}
            >
              Put on hold
            </Button>
            <Button
              variant="danger"
              size="md"
              onClick={() => {
                onTransitionStage("rejected", note.trim() || undefined);
                setNote("");
              }}
            >
              Not moving forward
            </Button>
          </div>
        </>
      ) : canAdvancePostShortlist ? (
        <>
          <div className={s.rail} role="radiogroup" aria-label="Select hiring stage">
            {ACTIVE_PIPELINE_STAGES.map((step, idx) => {
              const isCurrent = status === step.value;
              const isSelected = targetStage === step.value && !isCurrent;
              const isDone = currentIdx > idx;
              return (
                <button
                  key={step.value}
                  type="button"
                  role="radio"
                  aria-checked={targetStage === step.value}
                  className={[
                    s.railStep,
                    isCurrent ? s.railStepCurrent : "",
                    isSelected ? s.railStepSelected : "",
                    isDone && !isSelected ? s.railStepDone : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => setTargetStage(step.value)}
                >
                  {isDone && <CheckIcon size="xs" />}
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>

          {hasStageChange ? (
            <>
              <Input
                id="rail-stage-note"
                label={`Note for moving to ${STAGE_LABEL_MAP[targetStage]}`}
                placeholder="Optional context for recruiter tracker"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className={s.actionRow}>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    onTransitionStage(targetStage, note.trim() || undefined);
                    setNote("");
                  }}
                >
                  Move to {STAGE_LABEL_MAP[targetStage]}
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setTargetStage(status);
                    setNote("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </>
          ) : (
            <div className={s.actionRowBetween}>
              <span className={`${s.hint} text-style-caption`}>
                Select a stage above to advance {candidateName}.
              </span>
              <div className={s.secondaryGroup}>
                {status !== "on-hold" && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onTransitionStage("on-hold")}
                  >
                    Put on hold
                  </Button>
                )}
                {status !== "rejected" && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onTransitionStage("rejected")}
                  >
                    Not moving forward
                  </Button>
                )}
              </div>
            </div>
          )}

          {status === "joined" && earningModel === "closure" && !retentionVerified && (
            <div className={s.retentionBanner}>
              <div className={s.retentionText}>
                <span className={`${s.retentionTitle} text-style-body-2`}>
                  30-day retention verification pending
                </span>
                <span className={`${s.retentionSub} text-style-caption`}>
                  Confirm once {candidateName} completes 1 month to finalize {commissionLabel}.
                </span>
              </div>
              <Button variant="primary" size="sm" onClick={onConfirmRetention}>
                Confirm 30-day retention
              </Button>
            </div>
          )}

          {status === "joined" && earningModel === "closure" && retentionVerified && (
            <span className={`${s.retentionVerified} text-style-caption`}>
              <CheckCircle2Icon size="sm" />
              30-day retention verified · {commissionLabel} finalized
            </span>
          )}
        </>
      ) : (
        <p className={`${s.hint} text-style-caption`}>
          Current stage: {STAGE_LABEL_MAP[status]}. Post-shortlist progression is managed by your Team Admin.
        </p>
      )}
    </section>
  );
}
