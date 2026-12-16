import { useEffect, useState } from "react";
import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import { Button } from "@/components/shared/Button";
import { CheckCircle2Icon } from "@/components/shared/Icon";
import { Dropdown, type DropdownOption } from "@/components/shared/Dropdown";
import { Input } from "@/components/shared/Input";
import s from "./ShortlistDecision.module.css";
import {
  NEXT_PRIMARY_STAGE,
  STAGE_LABEL_MAP,
  type StagePrototypeProps,
} from "./types";

interface PendingTransition {
  nextStatus: CandidateStatus;
  round?: number;
  title: string;
  cta: string;
  placeholder: string;
  chips: string[];
}

const ROUND_TYPE_OPTIONS: DropdownOption[] = [
  { value: "Technical screening", label: "Technical screening" },
  { value: "Coding & problem solving", label: "Coding & problem solving" },
  { value: "System design & architecture", label: "System design & architecture" },
  { value: "Hiring manager round", label: "Hiring manager round" },
  { value: "Culture & team fit", label: "Culture & team fit" },
  { value: "Final leadership round", label: "Final leadership round" },
];

const ACTION_TAKEN_OPTIONS: DropdownOption[] = [
  { value: "Sent email to candidate", label: "Sent email to candidate" },
  { value: "Scheduled interview invite", label: "Scheduled interview invite" },
  { value: "Coordinating availability", label: "Coordinating availability" },
  { value: "Awaiting panel feedback", label: "Awaiting panel feedback" },
  { value: "Cleared previous round", label: "Cleared previous round" },
];

const OFFER_CHIPS = [
  "Formal offer shared with candidate",
  "Compensation & joining date aligned",
];

function defaultRoundTypeFor(round: number): string {
  if (round === 1) return "Technical screening";
  if (round === 2) return "System design & architecture";
  if (round === 3) return "Hiring manager round";
  return "Final leadership round";
}

/**
 * Compact Action Bar — Drawer footer with inline note/round composer for
 * Interview rounds & Offer transitions, plus smart On-Hold resume.
 */
export function StageCompactBar({
  status,
  interviewRound = 1,
  previousStatus,
  previousInterviewRound,
  earningModel,
  commissionLabel,
  candidateName,
  canAdvancePostShortlist,
  retentionVerified,
  updateRequest,
  onTransitionStage,
  onConfirmRetention,
}: StagePrototypeProps) {
  const [pending, setPending] = useState<PendingTransition | null>(null);
  const [roundType, setRoundType] = useState<string>("Technical screening");
  const [actionTaken, setActionTaken] = useState<string>("Sent email to candidate");
  const [noteInput, setNoteInput] = useState("");

  useEffect(() => {
    setPending(null);
    setNoteInput("");
  }, [candidateName, status, interviewRound]);

  useEffect(() => {
    if (updateRequest) {
      openInterviewComposer(updateRequest.round, true);
    }
  }, [updateRequest]);

  const needsInitialDecision =
    status === "employer-review" || status === "under-review";

  const resumeStatus: CandidateStatus =
    previousStatus && previousStatus !== "on-hold"
      ? previousStatus
      : "shortlisted";
  const resumeLabel =
    resumeStatus === "interview"
      ? `Interview · Round ${previousInterviewRound ?? 1}`
      : STAGE_LABEL_MAP[resumeStatus];

  const nextStep =
    status === "on-hold"
      ? { next: resumeStatus, cta: `Resume to ${resumeLabel}` }
      : NEXT_PRIMARY_STAGE[status];

  const openInterviewComposer = (targetRound: number, isUpdate = false) => {
    setNoteInput("");
    setRoundType(defaultRoundTypeFor(targetRound));
    setActionTaken(isUpdate ? "Scheduled interview invite" : "Sent email to candidate");
    setPending({
      nextStatus: "interview",
      round: targetRound,
      title: isUpdate
        ? `Update Interview · Round ${targetRound}`
        : `Move to Interview · Round ${targetRound}`,
      cta: isUpdate ? `Save Round ${targetRound}` : `Confirm Round ${targetRound}`,
      placeholder: `Add optional note (e.g. Thu 3 PM with panel)…`,
      chips: [],
    });
  };

  const openOfferComposer = () => {
    setNoteInput("");
    setPending({
      nextStatus: "offered",
      title: "Extend Offer",
      cta: "Confirm Offer",
      placeholder: "Add offer details or expected decision date (optional)…",
      chips: OFFER_CHIPS,
    });
  };

  const confirmPending = () => {
    if (!pending) return;
    let finalNote = noteInput.trim() || undefined;
    if (pending.nextStatus === "interview") {
      const summary = [roundType, actionTaken].filter(Boolean).join(" · ");
      finalNote = finalNote ? `${summary} — ${finalNote}` : summary || undefined;
    }
    onTransitionStage(pending.nextStatus, finalNote, pending.round);
    setPending(null);
    setNoteInput("");
  };

  return (
    <section className={s.compactBar} aria-label="Stage advancement">
      {pending ? (
        <div className={s.composerBox} role="region" aria-label={pending.title}>
          <p className={s.composerTitle}>{pending.title}</p>

          {pending.nextStatus === "interview" ? (
            <div className={s.composerSelectors}>
              <div className={s.composerField}>
                <span className={s.composerFieldLabel}>Round</span>
                <Dropdown
                  label="Select round"
                  options={ROUND_TYPE_OPTIONS}
                  selected={roundType ? [roundType] : []}
                  onChange={(next) => setRoundType(next[0] ?? "")}
                  variant="form"
                  size="sm"
                  multiple={false}
                  singleShowsValue
                  fullWidth
                  menuPlacement="top"
                />
              </div>
              <div className={s.composerField}>
                <span className={s.composerFieldLabel}>Action taken</span>
                <Dropdown
                  label="Select action"
                  options={ACTION_TAKEN_OPTIONS}
                  selected={actionTaken ? [actionTaken] : []}
                  onChange={(next) => setActionTaken(next[0] ?? "")}
                  variant="form"
                  size="sm"
                  multiple={false}
                  singleShowsValue
                  fullWidth
                  align="right"
                  menuPlacement="top"
                />
              </div>
            </div>
          ) : (
            <div className={s.composerChips}>
              {pending.chips.map((chip) => {
                const active = noteInput.trim() === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    className={`${s.composerChip} ${active ? s.composerChipActive : ""}`}
                    onClick={() => setNoteInput(active ? "" : chip)}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          )}

          <Input
            size="sm"
            value={noteInput}
            placeholder={pending.placeholder}
            aria-label="Stage update note"
            onChange={(e) => setNoteInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                confirmPending();
              } else if (e.key === "Escape") {
                e.preventDefault();
                setPending(null);
                setNoteInput("");
              }
            }}
          />

          <div className={s.composerFooter}>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setPending(null);
                setNoteInput("");
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={confirmPending}>
              {pending.cta}
            </Button>
          </div>
        </div>
      ) : needsInitialDecision ? (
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
                  <span className={`${s.footerNote} text-style-label-2`}>
                    <strong>Round {interviewRound}</strong>
                  </span>
                )}
                {status === "on-hold" && previousStatus && previousStatus !== "on-hold" && (
                  <span className={`${s.footerNote} text-style-caption`}>
                    Paused from <strong>{resumeLabel}</strong>
                  </span>
                )}
              </div>

              <div className={s.actionRow}>
                {status === "interview" && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => openInterviewComposer(interviewRound + 1)}
                  >
                    Move to Round {interviewRound + 1}
                  </Button>
                )}
                {nextStep && (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      if (nextStep.next === "interview") {
                        openInterviewComposer(
                          status === "on-hold" ? previousInterviewRound ?? 1 : 1
                        );
                      } else if (nextStep.next === "offered" && status === "interview") {
                        openOfferComposer();
                      } else {
                        onTransitionStage(nextStep.next);
                      }
                    }}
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
