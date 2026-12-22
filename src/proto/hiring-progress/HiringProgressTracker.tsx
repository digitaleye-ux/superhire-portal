import { LinkButton } from "@/components/shared/LinkButton";
import { Milestone, MilestoneTimeline, type MilestoneVariant } from "@/components/shared/Milestone";
import type { CandidateDetail, TimelineStage } from "@/proto/candidate-panel/data";
import s from "./HiringProgressTracker.module.css";

interface HiringProgressTrackerProps {
  detail: CandidateDetail;
  /** When true, every stage renders its description regardless of state, and
   *  all rows stay the same height. Used by the dev-only cover reel so the
   *  tracker reads complete and keeps a fixed height through the walk-up. */
  alwaysExpanded?: boolean;
  /** Current interview round number (used when only 1 round exists). */
  currentInterviewRound?: number;
  /** Employer-only callback to open the mid-round update composer for a round. */
  onUpdateRound?: (round: number) => void;
}

function resolveMilestoneVariant(state: TimelineStage["state"]): MilestoneVariant {
  if (state === "done") return "completed";
  if (state === "current") return "current";
  if (state === "on-hold") return "warning";
  if (
    state === "not-approved" ||
    state === "not-shortlisted" ||
    state === "interview-unsuccessful" ||
    state === "offer-declined" ||
    state === "withdrawn"
  ) {
    return "danger";
  }
  return "upcoming";
}

export function HiringProgressTracker({
  detail,
  alwaysExpanded = false,
  currentInterviewRound = 1,
  onUpdateRound,
}: HiringProgressTrackerProps) {
  return (
    <div className={s.tracker} aria-label="Candidate hiring journey progress">
      {/* Tracker Header */}
      <div className={s.header}>
        <h3 className={s.title}>Hiring progress</h3>
      </div>

      {/* 6 Milestones Vertical Timeline using Bolt Milestone component */}
      <MilestoneTimeline>
        {detail.stages.map((stage, idx) => {
          const isLast = idx === detail.stages.length - 1;
          const variant = resolveMilestoneVariant(stage.state);
          const isDone = variant === "completed";
          const isCurrent = variant === "current";
          const isAlert = variant === "danger" || variant === "warning";

          // Expand description for current active milestone, terminal alert outcome, or final Joined outcome
          const isExpanded =
            alwaysExpanded ||
            isCurrent ||
            isAlert ||
            (isDone && stage.step === detail.stages.length && Boolean(stage.updateText));

          const hasMultipleRounds =
            Array.isArray(stage.roundUpdates) && stage.roundUpdates.length > 1;

          // In alwaysExpanded mode every stage renders its text as a
          // description (which the Milestone component shows for any variant),
          // so rows never change height as stages advance.
          const text = stage.updateText ?? stage.outcome;

          return (
            <Milestone
              key={stage.step}
              step={stage.step}
              title={stage.label}
              variant={variant}
              date={stage.date}
              outcome={
                !hasMultipleRounds && !alwaysExpanded && isDone && !isExpanded
                  ? stage.outcome
                  : undefined
              }
              description={
                hasMultipleRounds
                  ? undefined
                  : alwaysExpanded
                    ? text
                    : isExpanded
                      ? stage.updateText
                      : undefined
              }
              connectorDone={isDone}
              isLast={isLast}
            >
              {hasMultipleRounds && stage.roundUpdates && (
                <ul className={s.roundList} aria-label="Interview rounds">
                  {stage.roundUpdates.map((roundItem) => {
                    const withoutPrefix = roundItem.updateText.replace(
                      new RegExp(`^Round\\s+${roundItem.round}\\s*[-·—:]?\\s*`, "i"),
                      ""
                    );
                    // On the recruiter portal (no onUpdateRound), keep employer free-text notes private
                    const cleanText = onUpdateRound
                      ? withoutPrefix
                      : withoutPrefix.split(/\s+—\s+/)[0].trim();
                    const formattedText = cleanText
                      ? cleanText.charAt(0).toUpperCase() + cleanText.slice(1)
                      : withoutPrefix;
                    return (
                      <li key={roundItem.round} className={s.roundItem}>
                        <div className={s.roundTextCol}>
                          <p className={s.roundText}>
                            <span className={s.roundLabel}>
                              Round {roundItem.round}
                            </span>
                            {" · "}
                            {formattedText}
                          </p>
                          {onUpdateRound &&
                            stage.key === "interview" &&
                            stage.state === "current" &&
                            roundItem.state === "current" && (
                              <LinkButton
                                variant="brand"
                                size="md"
                                onClick={() => onUpdateRound(roundItem.round)}
                              >
                                Update Round {roundItem.round}
                              </LinkButton>
                            )}
                        </div>
                        {roundItem.date && (
                          <span className={s.roundDate}>{roundItem.date}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {!hasMultipleRounds &&
                onUpdateRound &&
                stage.key === "interview" &&
                stage.state === "current" && (
                  <div className={s.singleRoundAction}>
                    <LinkButton
                      variant="brand"
                      size="md"
                      onClick={() => onUpdateRound(currentInterviewRound)}
                    >
                      Update Round {currentInterviewRound}
                    </LinkButton>
                  </div>
                )}
            </Milestone>
          );
        })}
      </MilestoneTimeline>
    </div>
  );
}

export default HiringProgressTracker;
