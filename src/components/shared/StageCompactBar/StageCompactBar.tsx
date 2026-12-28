import { useEffect, useState } from "react";
import type { CandidateStatus } from "@/components/shared/CandidateCard";
import { Button } from "@/components/shared/Button";
import { CheckCircle2Icon } from "@/components/shared/Icon";
import { Dropdown, type DropdownOption } from "@/components/shared/Dropdown";
import { Input } from "@/components/shared/Input";
import { Textarea } from "@/components/shared/Textarea";
import s from "./ShortlistDecision.module.css";
import {
  NEXT_PRIMARY_STAGE,
  STAGE_LABEL_MAP,
  type StagePrototypeProps,
} from "./types";

interface PendingTransition {
  kind?: "stage" | "note";
  noteId?: string;
  nextStatus?: CandidateStatus;
  round?: number;
  title: string;
  cta: string;
  placeholder: string;
  chips: string[];
}

const CUSTOM_ROUND_VALUE = "__custom__";

const ROUND_TYPE_OPTIONS: DropdownOption[] = [
  // Screening
  { value: "Recruiter screening", label: "Recruiter screening" },
  { value: "Technical screening", label: "Technical screening" },
  // Technical
  { value: "Coding & problem solving", label: "Coding & problem solving" },
  { value: "System design & architecture", label: "System design & architecture" },
  { value: "Take-home / portfolio review", label: "Take-home / portfolio review" },
  // Non-technical / craft
  { value: "Case study / assignment", label: "Case study / assignment" },
  { value: "Portfolio deep-dive", label: "Portfolio deep-dive" },
  { value: "Domain / functional round", label: "Domain / functional round" },
  { value: "Sales / client simulation", label: "Sales / client simulation" },
  // People & leadership
  { value: "Hiring manager round", label: "Hiring manager round" },
  { value: "Culture & team fit", label: "Culture & team fit" },
  { value: "Behavioral / values round", label: "Behavioral / values round" },
  { value: "Final leadership round", label: "Final leadership round" },
  { value: "Founder / bar raiser round", label: "Founder / bar raiser round" },
  // Custom
  { value: CUSTOM_ROUND_VALUE, label: "Other — name this round" },
];

const ACTION_TAKEN_OPTIONS: DropdownOption[] = [
  { value: "Sent email to candidate", label: "Sent email to candidate" },
  { value: "Scheduled interview invite", label: "Scheduled interview invite" },
  { value: "Coordinating availability", label: "Coordinating availability" },
  { value: "Awaiting panel feedback", label: "Awaiting panel feedback" },
];

const OFFER_CHIPS = [
  "Formal offer shared with candidate",
  "Compensation & joining date aligned",
];

function getRejectChipsFor(
  status: CandidateStatus,
  interviewRound = 1
): string[] {
  if (status === "interview") {
    // Early rounds: screening-level reasons that hold for any round type,
    // technical or not.
    if (interviewRound === 1) {
      return [
        "Did not clear this round",
        "Core skills below bar for the role",
        "Communication below expectations",
        "Role expectations misaligned",
        "Stronger candidates in pipeline",
      ];
    }
    // Mid rounds: depth / craft reasons, phrased without assuming the round
    // was technical.
    if (interviewRound === 2) {
      return [
        "Depth below bar for this round",
        "Problem-solving / craft gaps",
        "Did not clear the panel",
        "Portfolio / work samples below bar",
        "Stronger candidates in pipeline",
      ];
    }
    // Later rounds: people, leadership, compensation.
    return [
      "Did not clear this round",
      "Team & leadership fit mismatch",
      "Values / culture misalignment",
      "Compensation expectations above band",
      "Role priorities shifted",
    ];
  }
  if (status === "offered") {
    return [
      "Offer terms not aligned",
      "Compensation negotiation fell through",
      "Position filled / headcount closed",
    ];
  }
  return [
    "Insufficient experience for role",
    "Skillset mismatch",
    "Compensation expectations above budget",
    "Notice period too long",
  ];
}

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
  rejectedAtStage,
  rejectedAtRound,
  droppedAtStage,
  droppedAtRound,
  earningModel,
  commissionLabel,
  candidateName,
  canAdvancePostShortlist,
  retentionVerified,
  updateRequest,
  rejectRequest,
  noteRequest,
  onTransitionStage,
  onConfirmRetention,
  onAddNote,
  onUpdateNote,
}: StagePrototypeProps) {
  const [pending, setPending] = useState<PendingTransition | null>(null);
  const [roundType, setRoundType] = useState<string>("Technical screening");
  const [customRoundName, setCustomRoundName] = useState<string>("");
  const [actionTaken, setActionTaken] = useState<string>("Sent email to candidate");
  const [rejectReason, setRejectReason] = useState<string>("");
  const [noteInput, setNoteInput] = useState("");
  const [offerCtcLpa, setOfferCtcLpa] = useState("");

  useEffect(() => {
    setPending(null);
    setRejectReason("");
    setCustomRoundName("");
    setNoteInput("");
    setOfferCtcLpa("");
  }, [candidateName, status, interviewRound]);

  useEffect(() => {
    if (updateRequest) {
      openInterviewComposer(updateRequest.round, true);
    }
  }, [updateRequest]);

  useEffect(() => {
    if (rejectRequest) {
      openRejectComposer();
    }
  }, [rejectRequest]);

  useEffect(() => {
    if (noteRequest) {
      openNoteComposer(noteRequest);
    }
  }, [noteRequest]);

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

  const terminalStage = status === "rejected" ? rejectedAtStage : droppedAtStage;
  const terminalRound = status === "rejected" ? rejectedAtRound : droppedAtRound;
  const reopenStatus: CandidateStatus =
    terminalStage &&
    terminalStage !== "rejected" &&
    terminalStage !== "dropped" &&
    terminalStage !== "superhire-review"
      ? terminalStage
      : "shortlisted";

  const nextStep =
    status === "on-hold"
      ? { next: resumeStatus, cta: `Resume to ${resumeLabel}` }
      : status === "rejected" || status === "dropped"
        ? { next: reopenStatus, cta: "Reopen candidate" }
        : NEXT_PRIMARY_STAGE[status];

  const openInterviewComposer = (targetRound: number, isUpdate = false) => {
    setNoteInput("");
    setCustomRoundName("");
    setRoundType(defaultRoundTypeFor(targetRound));
    setActionTaken(isUpdate ? "Scheduled interview invite" : "Sent email to candidate");
    setPending({
      nextStatus: "interview",
      round: targetRound,
      title: isUpdate
        ? `Update Round ${targetRound}`
        : `Move to Round ${targetRound}`,
      cta: isUpdate ? `Save Round ${targetRound}` : `Confirm Round ${targetRound}`,
      placeholder: "Optional note (e.g. Thu 3 PM with panel)",
      chips: [],
    });
  };

  const openOfferComposer = () => {
    setNoteInput("");
    setOfferCtcLpa("");
    setPending({
      nextStatus: "offered",
      title: "Extend Offer",
      cta: "Confirm Offer",
      placeholder: "Add offer details or expected decision date (optional)…",
      chips: OFFER_CHIPS,
    });
  };

  const openRejectComposer = () => {
    setRejectReason("");
    setNoteInput("");
    setPending({
      nextStatus: "rejected",
      title: `Reject ${candidateName}`,
      cta: "Confirm rejection",
      placeholder: "Add panel feedback or specific notes…",
      chips: getRejectChipsFor(status, interviewRound),
    });
  };

  const openNoteComposer = (req: NonNullable<StagePrototypeProps["noteRequest"]>) => {
    const isEdit = req.mode === "edit" && Boolean(req.noteId);
    setNoteInput(isEdit ? (req.initialText ?? "") : "");
    setPending({
      kind: "note",
      noteId: isEdit ? req.noteId : undefined,
      title: isEdit ? "Edit hiring team note" : "Add hiring team note",
      cta: isEdit ? "Save changes" : "Save note",
      placeholder: "Add feedback from hiring manager or interview panel…",
      chips: [],
    });
  };

  const isRejectOther = rejectReason === "Other";
  const isCustomRound = roundType === CUSTOM_ROUND_VALUE;
  const isConfirmDisabled =
    pending?.kind === "note"
      ? !noteInput.trim()
      : pending?.nextStatus === "interview"
        ? isCustomRound && !customRoundName.trim()
        : pending?.nextStatus === "rejected" &&
          (isRejectOther ? !noteInput.trim() : !rejectReason);

  const confirmPending = () => {
    if (!pending || isConfirmDisabled) return;
    if (pending.kind === "note") {
      if (pending.noteId) {
        onUpdateNote?.(pending.noteId, noteInput.trim());
      } else {
        onAddNote?.(noteInput.trim());
      }
      setPending(null);
      setNoteInput("");
      return;
    }
    if (!pending.nextStatus) return;
    let finalNote = noteInput.trim() || undefined;
    if (pending.nextStatus === "interview") {
      const resolvedRoundType = isCustomRound
        ? customRoundName.trim()
        : roundType;
      const summary = [resolvedRoundType, actionTaken].filter(Boolean).join(" · ");
      finalNote = finalNote ? `${summary} — ${finalNote}` : summary || undefined;
    } else if (pending.nextStatus === "rejected") {
      finalNote = isRejectOther
        ? noteInput.trim()
        : noteInput.trim()
          ? `${rejectReason} — ${noteInput.trim()}`
          : rejectReason;
    }
    const parsedCtcLpa = parseFloat(offerCtcLpa);
    const resolvedFinalCtcLpa =
      pending.nextStatus === "offered" &&
      earningModel === "closure" &&
      Number.isFinite(parsedCtcLpa) &&
      parsedCtcLpa > 0
        ? parsedCtcLpa
        : undefined;
    if (resolvedFinalCtcLpa && finalNote) {
      finalNote = `${finalNote} · Offered CTC ₹${resolvedFinalCtcLpa} LPA`;
    } else if (resolvedFinalCtcLpa) {
      finalNote = `Offered CTC ₹${resolvedFinalCtcLpa} LPA`;
    }
    onTransitionStage(pending.nextStatus, finalNote, pending.round, resolvedFinalCtcLpa);
    setPending(null);
    setRejectReason("");
    setCustomRoundName("");
    setNoteInput("");
    setOfferCtcLpa("");
  };

  return (
    <div className={s.compactBar} role="group" aria-label="Stage advancement">
      {pending ? (
        <div className={s.composerBox} role="region" aria-label={pending.title}>
          <div className={s.composerHeader}>
            <p className={s.composerTitle}>{pending.title}</p>
          </div>

          <div className={s.composerBody}>
            {pending.kind === "note" ? (
              <Textarea
                rows={3}
                autoFocus
                value={noteInput}
                placeholder={pending.placeholder}
                aria-label="Hiring team note"
                onChange={(e) => setNoteInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    confirmPending();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    setPending(null);
                    setNoteInput("");
                  }
                }}
              />
            ) : pending.nextStatus === "interview" ? (
              <>
                <div className={s.composerSelectors}>
                  <div className={s.composerField}>
                    <span className={s.composerFieldLabel}>Interview type</span>
                    <Dropdown
                      label="Select interview type"
                      options={ROUND_TYPE_OPTIONS}
                      selected={roundType ? [roundType] : []}
                      onChange={(next) => setRoundType(next[0] ?? "")}
                      variant="form"
                      size="md"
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
                      size="md"
                      multiple={false}
                      singleShowsValue
                      fullWidth
                      align="right"
                      menuPlacement="top"
                    />
                  </div>
                </div>
                {isCustomRound && (
                  <Input
                    size="md"
                    autoFocus
                    label="Round name"
                    value={customRoundName}
                    placeholder="e.g. Portfolio deep-dive, Bar raiser"
                    aria-label="Custom round name"
                    onChange={(e) => setCustomRoundName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        confirmPending();
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        setPending(null);
                        setNoteInput("");
                        setCustomRoundName("");
                      }
                    }}
                  />
                )}
                <Input
                  size="md"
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
                      setOfferCtcLpa("");
                    }
                  }}
                />
              </>
            ) : pending.nextStatus === "rejected" ? (
              <>
                <div className={s.composerField}>
                  <span className={s.composerFieldLabel}>Primary reason</span>
                  <Dropdown
                    label="Primary reason"
                    placeholder="Select rejection reason"
                    options={[
                      ...pending.chips.map((r) => ({ value: r, label: r })),
                      { value: "Other", label: "Other reason" },
                    ]}
                    selected={rejectReason ? [rejectReason] : []}
                    onChange={(next) => setRejectReason(next[0] ?? "")}
                    variant="form"
                    size="lg"
                    multiple={false}
                    singleShowsValue
                    fullWidth
                    menuPlacement="top"
                  />
                </div>
                <Textarea
                  label={isRejectOther ? "Specify reason" : "Additional context"}
                  optional={!isRejectOther}
                  rows={3}
                  value={noteInput}
                  placeholder={
                    isRejectOther
                      ? "Describe why the candidate isn't moving forward…"
                      : pending.placeholder
                  }
                  onChange={(e) => setNoteInput(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      confirmPending();
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setPending(null);
                      setRejectReason("");
                      setNoteInput("");
                    }
                  }}
                />
              </>
            ) : (
              <>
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
                <Input
                  size="md"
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
                      setOfferCtcLpa("");
                    }
                  }}
                />
                {pending.nextStatus === "offered" && earningModel === "closure" && (
                  <Input
                    size="md"
                    mono
                    label="Offered CTC in LPA (updates 1.33% closure fee)"
                    placeholder="e.g. 48"
                    value={offerCtcLpa}
                    onChange={(e) => setOfferCtcLpa(e.target.value)}
                    hint={
                      (() => {
                        const val = parseFloat(offerCtcLpa);
                        return Number.isFinite(val) && val > 0
                          ? `Closure fee: ₹${Math.round(val * 100000 * 0.0133).toLocaleString("en-IN")}`
                          : "Optional — leave blank to keep the role estimate";
                      })()
                    }
                  />
                )}
              </>
            )}
          </div>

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
            <Button
              variant={pending.nextStatus === "rejected" ? "danger" : "primary"}
              size="md"
              disabled={isConfirmDisabled}
              onClick={confirmPending}
            >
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
              onClick={openRejectComposer}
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
                      if (status === "rejected" || status === "dropped") {
                        onTransitionStage(
                          nextStep.next,
                          undefined,
                          nextStep.next === "interview"
                            ? terminalRound ?? interviewRound ?? 1
                            : undefined
                        );
                      } else if (nextStep.next === "interview") {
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
    </div>
  );
}
