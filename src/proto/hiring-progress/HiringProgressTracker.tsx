import { Milestone, MilestoneTimeline, type MilestoneVariant } from "@/components/shared/Milestone";
import type { CandidateDetail, TimelineStage } from "@/proto/candidate-panel/data";
import s from "./HiringProgressTracker.module.css";

interface HiringProgressTrackerProps {
  detail: CandidateDetail;
  /** When true, every stage renders its description regardless of state, and
   *  all rows stay the same height. Used by the dev-only cover reel so the
   *  tracker reads complete and keeps a fixed height through the walk-up. */
  alwaysExpanded?: boolean;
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

export function HiringProgressTracker({ detail, alwaysExpanded = false }: HiringProgressTrackerProps) {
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
              outcome={!alwaysExpanded && isDone && !isExpanded ? stage.outcome : undefined}
              description={alwaysExpanded ? text : isExpanded ? stage.updateText : undefined}
              connectorDone={isDone}
              isLast={isLast}
            />
          );
        })}
      </MilestoneTimeline>
    </div>
  );
}

export default HiringProgressTracker;
