import { useEffect, useState } from "react";
import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import { Button } from "@/components/shared/Button";
import { Dropdown } from "@/components/shared/Dropdown";
import { CheckCircle2Icon } from "@/components/shared/Icon";
import { Input } from "@/components/shared/Input";
import { Tag } from "@/components/shared/Tag";
import s from "./ShortlistDecision.module.css";
import {
  QUICK_NOTES_BY_STAGE,
  STAGE_LABEL_MAP,
  STAGE_OPTIONS,
  type StagePrototypeProps,
} from "./types";

/**
 * Variant 3 — Split Stage Command + Quick-Note Chips
 *
 * Refines the current stage selector layout with:
 * - Current stage pill + fee model pill
 * - 1-click stage-relevant note chips so admins rarely need to type
 * - Disabled Update button until stage or note changes
 */
export function StageSplitCommand({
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
  const [selectedStage, setSelectedStage] = useState<CandidateStatus>(
    needsInitialDecision ? "shortlisted" : status
  );
  const [note, setNote] = useState("");

  useEffect(() => {
    setSelectedStage(
      status === "employer-review" || status === "under-review"
        ? "shortlisted"
        : status
    );
    setNote("");
  }, [status]);

  const quickNotes = QUICK_NOTES_BY_STAGE[selectedStage] ?? [];
  const canUpdate = selectedStage !== status || note.trim().length > 0;

  return (
    <section className={s.card} aria-label="Stage advancement">
      <div className={s.headerRow}>
        <div className={s.titleGroup}>
          <h3 className={`${s.title} text-style-heading-4`}>
            {needsInitialDecision
              ? "Shortlist decision"
              : canAdvancePostShortlist
                ? "Update hiring stage"
                : "Hiring stage"}
          </h3>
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
                ? `Shortlisting accrues the ${commissionLabel} shortlist fee on Round 1.`
                : `${commissionLabel} closure fee applies only after joining + 30-day retention.`}
            </p>
          )}
          <Input
            id="split-initial-note"
            label="Stage note (optional)"
            placeholder="e.g. Shortlisted for Round 1 technical screen"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          {quickNotes.length > 0 && (
            <div className={s.chipsRow}>
              {quickNotes.map((q) => (
                <button
                  key={q}
                  type="button"
                  className={`${s.chip} ${note === q ? s.chipActive : ""}`}
                  onClick={() => setNote(note === q ? "" : q)}
                >
                  {q}
                </button>
              ))}
            </div>
          )}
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
          <div className={s.controlsGrid}>
            <Dropdown
              variant="form"
              size="md"
              fullWidth
              label="Hiring stage"
              options={STAGE_OPTIONS}
              selected={[selectedStage]}
              multiple={false}
              singleShowsValue
              onChange={(vals) => {
                if (vals[0]) setSelectedStage(vals[0] as CandidateStatus);
              }}
            />
            <Button
              variant="primary"
              size="md"
              disabled={!canUpdate}
              onClick={() => {
                onTransitionStage(selectedStage, note.trim() || undefined);
                setNote("");
              }}
            >
              Update stage
            </Button>
          </div>

          <Input
            id="split-stage-note"
            label="Stage note (optional)"
            placeholder="Add context for the recruiter tracker"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          {quickNotes.length > 0 && (
            <div className={s.chipsRow}>
              {quickNotes.map((q) => (
                <button
                  key={q}
                  type="button"
                  className={`${s.chip} ${note === q ? s.chipActive : ""}`}
                  onClick={() => setNote(note === q ? "" : q)}
                >
                  {q}
                </button>
              ))}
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
