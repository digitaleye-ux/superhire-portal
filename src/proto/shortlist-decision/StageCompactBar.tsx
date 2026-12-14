import { Button } from "@/components/shared/Button";
import { ArrowRightIcon, CheckCircle2Icon, PlusIcon } from "@/components/shared/Icon";
import { LinkButton } from "@/components/shared/LinkButton";
import s from "./ShortlistDecision.module.css";
import {
  NEXT_PRIMARY_STAGE,
  STAGE_LABEL_MAP,
  type StagePrototypeProps,
} from "./types";

/**
 * Compact Action Bar — Consistent 2-button drawer footer across stages.
 * - Needs review: Reject candidate + Shortlist candidate
 * - Interview: Round N + "Move to Round N+1" on the left; Reject candidate + Extend Offer on the right
 * - Shortlisted / Offer / On Hold: Reject candidate + Next stage CTA
 * - Rejected: Reopen candidate
 * - Joined: 30-day retention confirmation (closure) or verified status
 */
export function StageCompactBar({
  status,
  interviewRound = 1,
  earningModel,
  commissionLabel,
  candidateName,
  canAdvancePostShortlist,
  retentionVerified,
  onTransitionStage,
  onConfirmRetention,
}: StagePrototypeProps) {
  const needsInitialDecision =
    status === "employer-review" || status === "under-review";
  const nextStep = NEXT_PRIMARY_STAGE[status];
  const canReject = status !== "rejected" && status !== "joined";

  return (
    <section className={s.compactBar} aria-label="Stage advancement">
      {needsInitialDecision ? (
        <div className={s.actionRowBetween}>
          <div className={s.compactMeta} />

          <div className={s.actionRow}>
            <Button
              variant="secondary"
              size="md"
              onClick={() => onTransitionStage("rejected")}
            >
              Reject candidate
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => onTransitionStage("shortlisted")}
            >
              Shortlist candidate
            </Button>
          </div>
        </div>
      ) : canAdvancePostShortlist ? (
        <>
          {status === "joined" ? (
            earningModel === "closure" && !retentionVerified ? (
              <div className={s.retentionBanner}>
                <div className={s.retentionText}>
                  <span className={`${s.retentionTitle} text-style-body-2`}>
                    30-day retention verification pending
                  </span>
                  <span className={`${s.retentionSub} text-style-caption`}>
                    Confirm once {candidateName} completes 1 month to finalize {commissionLabel}.
                  </span>
                </div>
                <Button variant="primary" size="md" onClick={onConfirmRetention}>
                  Confirm 30-day retention
                </Button>
              </div>
            ) : (
              <div className={s.actionRowBetween}>
                <span className={`${s.retentionVerified} text-style-caption`}>
                  <CheckCircle2Icon size="sm" />
                  {earningModel === "closure"
                    ? `30-day retention verified · ${commissionLabel} finalized`
                    : `${candidateName} joined`}
                </span>
              </div>
            )
          ) : (
            <div className={s.actionRowBetween}>
              <div className={s.compactMeta}>
                {status === "interview" && (
                  <>
                    <span className={`${s.footerNote} text-style-label-2`}>
                      <strong>Round {interviewRound}</strong>
                    </span>
                    <LinkButton
                      variant="brand"
                      size="sm"
                      leadingIcon={<PlusIcon size="xs" />}
                      onClick={() =>
                        onTransitionStage("interview", undefined, interviewRound + 1)
                      }
                    >
                      Move to Round {interviewRound + 1}
                    </LinkButton>
                  </>
                )}
              </div>

              <div className={s.actionRow}>
                {canReject && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => onTransitionStage("rejected")}
                  >
                    Reject candidate
                  </Button>
                )}
                {nextStep && (
                  <Button
                    variant="primary"
                    size="md"
                    trailingIcon={<ArrowRightIcon size="sm" />}
                    onClick={() => onTransitionStage(nextStep.next)}
                  >
                    {nextStep.cta}
                  </Button>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <p className={`${s.hint} text-style-caption`}>
          Stage: {STAGE_LABEL_MAP[status]} · Post-shortlist progression is managed by your Team Admin.
        </p>
      )}
    </section>
  );
}
