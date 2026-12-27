import { Fragment, useEffect, useState } from "react";
import type { CandidateStatus } from "@/components/shared/CandidateCard";
import { formatCandidateCtc } from "@/components/shared/CandidateCard";
import { ActionMenu } from "@/components/shared/ActionMenu";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Divider } from "@/components/shared/Divider";
import { Drawer } from "@/components/shared/Drawer";
import {
  BriefcaseBusinessIcon,
  CheckCircle2Icon,
  CheckIcon,
  IndianRupeeIcon,
  LogOutIcon,
  MapPinIcon,
  MoreVerticalIcon,
  PauseIcon,
  ShieldCheckIcon,
  XCircleIcon,
  XIcon,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Tab, TabList } from "@/components/shared/Tab";
import type { CandidateDetail as CandidateDetailData } from "@/proto/candidate-panel/data";
import { formatCandidateStatusLabel, STATUS_TAG_VARIANT } from "@/components/shared/CandidateCard";
import { ProfileHorizontalPills } from "@/components/shared/ProfileHorizontalPills";
import { HiringProgressTracker } from "@/components/shared/HiringProgressTracker";
import { NotesPrivateScratchpad } from "@/components/shared/NotesPrivateScratchpad";
import { StageCompactBar } from "@/components/shared/StageCompactBar";
import type { MarketplaceCandidate } from "@/store";
import s from "./EmployerCandidateDetail.module.css";

export interface EmployerCandidateDetailProps {
  candidate: MarketplaceCandidate;
  canAdvancePostShortlist?: boolean;
  canViewFeeAmounts?: boolean;
  /** Keep every milestone's description visible (used by the dev-only cover reel). */
  alwaysShowMilestoneDescriptions?: boolean;
  initialRejectRequest?: { candidateId: number; key: number } | null;
  onClose: () => void;
  onTransitionStage: (
    nextStatus: CandidateStatus,
    note?: string,
    interviewRound?: number,
    finalCtcLpa?: number
  ) => void;
  onConfirmRetention: () => void;
  onAddNote: (text: string) => void;
  onUpdateNote: (noteId: string, text: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export function EmployerCandidateDetail({
  candidate,
  canAdvancePostShortlist = true,
  canViewFeeAmounts = true,
  alwaysShowMilestoneDescriptions = false,
  initialRejectRequest,
  onClose,
  onTransitionStage,
  onConfirmRetention,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: EmployerCandidateDetailProps) {
  const needsInitialDecision =
    candidate.status === "employer-review" || candidate.status === "under-review";
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [roundUpdateRequest, setRoundUpdateRequest] = useState<{
    round: number;
    key: number;
  } | null>(null);
  const [rejectRequest, setRejectRequest] = useState<{ key: number } | null>(
    initialRejectRequest?.candidateId === candidate.id
      ? { key: initialRejectRequest.key }
      : null
  );
  const [noteRequest, setNoteRequest] = useState<{
    mode: "add" | "edit";
    noteId?: string;
    initialText?: string;
    key: number;
  } | null>(null);

  useEffect(() => {
    setRoundUpdateRequest(null);
    setNoteRequest(null);
    if (initialRejectRequest?.candidateId === candidate.id) {
      setRejectRequest({ key: initialRejectRequest.key });
    } else {
      setRejectRequest(null);
    }
  }, [candidate.id, initialRejectRequest]);

  const isShortlistedOrBeyond =
    candidate.status === "shortlisted" ||
    candidate.status === "interview" ||
    candidate.status === "offered" ||
    candidate.status === "joined" ||
    Boolean(candidate.shortlistedDateIso);

  const hasReachedShortlist =
    isShortlistedOrBeyond ||
    candidate.status === "rejected" ||
    candidate.status === "dropped";

  const effectiveInterviewRound = (() => {
    if (candidate.interviewRound !== undefined) return candidate.interviewRound;
    const interviewStage = candidate.stages.find((st) => st.key === "interview");
    if (interviewStage?.roundUpdates?.length) {
      return Math.max(...interviewStage.roundUpdates.map((r) => r.round));
    }
    return 1;
  })();

  const [activeTab, setActiveTab] = useState<"status" | "profile">(
    hasReachedShortlist ? "status" : "profile"
  );

  useEffect(() => {
    setActiveTab(hasReachedShortlist ? "status" : "profile");
  }, [candidate.id, hasReachedShortlist]);

  const activityShortlister = candidate.activities
    ?.find((a) => a.title.toLowerCase().includes("shortlisted") && a.detail?.includes("Updated by "))
    ?.detail?.split("Updated by ")[1]
    ?.replace(/\s*\([^)]+\)\s*$/, "")
    .trim();

  const shortlistedByText = candidate.shortlistedByName
    ? `Shortlisted by ${candidate.shortlistedByName}`
    : activityShortlister
      ? `Shortlisted by ${activityShortlister}`
      : isShortlistedOrBeyond
        ? "Shortlisted by Kiran Nair"
        : undefined;

  const employerStages = candidate.stages
    .filter((st) => st.step >= 3)
    .map((st, idx) => {
      if (idx === 0 && shortlistedByText) {
        const lowerUpdate = st.updateText?.toLowerCase() ?? "";
        const isGeneric =
          !st.updateText ||
          lowerUpdate.includes("hiring team") ||
          lowerUpdate.startsWith(`shortlisted by ${candidate.company.toLowerCase()}`);
        return {
          ...st,
          step: idx + 1,
          outcome: shortlistedByText,
          updateText: isGeneric ? shortlistedByText : st.updateText,
        };
      }
      return { ...st, step: idx + 1 };
    });

  const detailForSubcomponents: CandidateDetailData = {
    item: candidate,
    name: candidate.name,
    initials: candidate.initials,
    designation: candidate.designation,
    experience: candidate.experience,
    location: candidate.location,
    resumeName: candidate.resumeName,
    resumeSize: candidate.resumeSize,
    company: candidate.company,
    domain: candidate.domain,
    jobTitle: candidate.role,
    commission: candidate.commission,
    commissionNote: "",
    earningModel: candidate.earningModel,
    progressHeadline: "",
    milestonesReached: employerStages.filter((st) => st.state === "done").length,
    totalMilestones: employerStages.length,
    stages: employerStages,
    latest: {
      statusLabel: candidate.stageName,
      waitingDuration: candidate.stageDuration,
      updateText: candidate.stageSubtext,
    },
    activities: candidate.activities,
    recruiterNotes: [],
    employerNotes: candidate.employerPrivateNotes,
    currentCtc: candidate.currentCtc,
    expectedCtc: candidate.expectedCtc,
    noticePeriod: candidate.noticePeriod,
    email: candidate.email,
    phone: candidate.phone,
  };

  const ctcText = formatCandidateCtc(
    candidate.ctcRange,
    candidate.currentCtc,
    candidate.expectedCtc
  );
  const noticeText = candidate.noticePeriod?.trim()
    ? candidate.noticePeriod.toLowerCase().includes("notice")
      ? candidate.noticePeriod.trim()
      : `${candidate.noticePeriod.trim()} notice`
    : "";

  const metaItems = [
    ctcText ? { key: "ctc", icon: IndianRupeeIcon, text: ctcText } : null,
    candidate.experience?.trim()
      ? { key: "exp", icon: BriefcaseBusinessIcon, text: candidate.experience.trim() }
      : null,
    noticeText ? { key: "notice", text: noticeText } : null,
    candidate.location?.trim()
      ? { key: "loc", icon: MapPinIcon, text: candidate.location.trim() }
      : null,
  ].filter(Boolean) as { key: string; icon?: typeof IndianRupeeIcon; text: string }[];

  const verifiedReqs = candidate.verifiedRequirements ?? [];
  const missingReqs = candidate.missingRequirements ?? [];
  const superhireFeedback = candidate.superhireFeedback?.trim() ?? "";
  const hasVettingProof =
    verifiedReqs.length > 0 || missingReqs.length > 0 || Boolean(superhireFeedback);

  const vettingNav = hasVettingProof
    ? { id: "vetting", label: "Vetting", icon: <ShieldCheckIcon size="sm" /> }
    : undefined;

  const vettingSection = hasVettingProof ? (
    <section
      className={s.vettingSection}
      aria-label="SuperHire vetting and must-have verification"
    >
      <div className={s.vettingHeader}>
        <h3 className={`${s.vettingTitle} text-style-heading-4`}>
          SuperHire vetting
        </h3>
      </div>
      {(verifiedReqs.length > 0 || missingReqs.length > 0) && (
        <ul className={s.mustHaveList}>
          {verifiedReqs.map((req) => (
            <li key={req} className={`${s.mustHaveItem} text-style-body-2`}>
              <CheckCircle2Icon size="sm" className={s.mustHaveIcon} aria-hidden="true" />
              <span>{req}</span>
            </li>
          ))}
          {missingReqs.map((req, idx) => (
            <li key={req} className={s.gapBlock}>
              <div className={`${s.mustHaveItem} text-style-body-2`}>
                <XCircleIcon size="sm" className={s.missingIcon} aria-hidden="true" />
                <span>{req}</span>
              </div>
              {superhireFeedback && idx === missingReqs.length - 1 && (
                <div className={s.gapRationale}>
                  <p className={`${s.gapRationaleText} text-style-body-2`}>
                    {superhireFeedback}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {superhireFeedback && missingReqs.length === 0 && (
        <div className={s.gapRationaleStandalone}>
          <p className={`${s.gapRationaleText} text-style-body-2`}>
            {superhireFeedback}
          </p>
        </div>
      )}
    </section>
  ) : undefined;

  const isTerminal =
    candidate.status === "rejected" || candidate.status === "dropped";

  return (
    <Drawer aria-label={`Evaluate ${candidate.name}`}>
      <header className={`${s.header} ${hasReachedShortlist ? s.headerWithTabs : ""}`}>
        <div className={s.headMain}>
          <div className={s.topRow}>
            <div className={s.candidateRow}>
              <Avatar
                initials={candidate.initials}
                size="md"
                variant={getAvatarVariant(candidate.name)}
              />
              <h2 className={s.candidateTitle} title={candidate.name}>
                {candidate.name}
              </h2>
            </div>

            <div className={s.topRowRight}>
              <Badge variant={needsInitialDecision ? "brand" : STATUS_TAG_VARIANT[candidate.status]}>
                {needsInitialDecision
                  ? "Needs review"
                  : formatCandidateStatusLabel(
                    candidate.status,
                    candidate.status === "dropped"
                      ? candidate.droppedAtStage
                      : candidate.rejectedAtStage,
                    candidate.status === "dropped"
                      ? candidate.droppedAtRound
                      : candidate.rejectedAtRound
                  )}
              </Badge>

              {(needsInitialDecision || canAdvancePostShortlist) && !isTerminal && (
                <div className={s.menuContainer}>
                  <IconButton
                    icon={<MoreVerticalIcon size="md" />}
                    ariaLabel={`Options for ${candidate.name}`}
                    title="More options"
                    size="md"
                    active={headerMenuOpen}
                    aria-expanded={headerMenuOpen}
                    onClick={() => setHeaderMenuOpen((prev) => !prev)}
                  />
                  <ActionMenu
                    open={headerMenuOpen}
                    onOpenChange={setHeaderMenuOpen}
                    ariaLabel={`Options for ${candidate.name}`}
                    items={[
                      ...(needsInitialDecision
                        ? [
                          {
                            id: "shortlist",
                            label: "Shortlist candidate",
                            icon: <CheckIcon size="sm" />,
                            onSelect: () => onTransitionStage("shortlisted"),
                          },
                        ]
                        : []),
                      ...(candidate.status !== "on-hold"
                        ? [
                          {
                            id: "hold",
                            label: "Put on hold",
                            icon: <PauseIcon size="sm" />,
                            onSelect: () => onTransitionStage("on-hold"),
                          },
                        ]
                        : []),
                      ...(candidate.status === "interview" ||
                        candidate.status === "offered"
                        ? [
                          {
                            id: "dropped",
                            label: "Candidate dropped",
                            icon: <LogOutIcon size="sm" />,
                            variant: "danger" as const,
                            dividerBefore: true,
                            onSelect: () => onTransitionStage("dropped"),
                          },
                        ]
                        : []),
                      {
                        id: "reject",
                        label: "Reject candidate",
                        icon: <XIcon size="sm" />,
                        variant: "danger",
                        dividerBefore:
                          candidate.status !== "interview" &&
                          candidate.status !== "offered",
                        onSelect: () => setRejectRequest({ key: Date.now() }),
                      },
                    ]}
                  />
                </div>
              )}

              <IconButton
                icon={<XIcon size="md" />}
                ariaLabel="Close candidate evaluation"
                title="Close"
                size="md"
                onClick={onClose}
              />
            </div>
          </div>

          <div className={s.headTitle}>
            <p
              className={s.roleAndCompany}
              title={candidate.role}
            >
              <span className={s.conjunction}>for </span>
              <span className={s.entityText}>{candidate.role}</span>
            </p>

            {metaItems.length > 0 && (
              <div
                className={s.meta}
                title={metaItems.map((m) => m.text).join(" · ")}
              >
                {metaItems.map((m, i) => (
                  <Fragment key={m.key}>
                    {i > 0 && (
                      <span className={s.metaSeparator} aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span className={s.metaItem}>
                      {m.icon && <m.icon size="sm" className={s.iconSm} />}
                      <span className={s.metaText}>{m.text}</span>
                    </span>
                  </Fragment>
                ))}
              </div>
            )}
          </div>
        </div>

        {hasReachedShortlist && (
          <TabList
            className={s.tabs}
            ariaLabel="Candidate evaluation tabs"
          >
            <Tab
              label="Candidate status"
              active={activeTab === "status"}
              onClick={() => setActiveTab("status")}
            />
            <Tab
              label="Candidate profile"
              active={activeTab === "profile"}
              onClick={() => setActiveTab("profile")}
            />
          </TabList>
        )}
      </header>

      {hasReachedShortlist ? (
        activeTab === "status" ? (
          <Drawer.Body key="status" className={s.tabPanelFade} role="tabpanel" aria-label="Candidate status">
            <section className={s.section}>
              <HiringProgressTracker
                detail={detailForSubcomponents}
                alwaysExpanded={alwaysShowMilestoneDescriptions}
                currentInterviewRound={effectiveInterviewRound}
                onUpdateRound={
                  canAdvancePostShortlist && candidate.status === "interview"
                    ? (round) => setRoundUpdateRequest({ round, key: Date.now() })
                    : undefined
                }
              />
            </section>

            <Divider tone="subtle" />

            <section
              className={s.section}
              aria-label={`${candidate.company} hiring team private notes`}
            >
              <NotesPrivateScratchpad
                detail={detailForSubcomponents}
                title="Hiring team notes"
                description={`Internal notes · Visible only to your ${candidate.company} hiring team.`}
                emptyText="No hiring team notes yet. Record panel feedback, compensation alignment, or follow-up items."
                placeholder="Add feedback from hiring manager or interview panel…"
                notes={candidate.employerPrivateNotes}
                onRequestAddNote={() => setNoteRequest({ mode: "add", key: Date.now() })}
                onRequestEditNote={(note) =>
                  setNoteRequest({
                    mode: "edit",
                    noteId: note.id,
                    initialText: note.text,
                    key: Date.now(),
                  })
                }
                onAddNote={onAddNote}
                onUpdateNote={onUpdateNote}
                onDeleteNote={onDeleteNote}
              />
            </section>
          </Drawer.Body>
        ) : (
          <div key="profile" className={`${s.profileTabPanel} ${s.tabPanelFade}`} role="tabpanel" aria-label="Candidate profile">
            <ProfileHorizontalPills
              detail={detailForSubcomponents}
              beforeSections={vettingSection}
              beforeSectionNav={vettingNav}
            />
          </div>
        )
      ) : (
        <div className={s.profileTabPanel}>
          <ProfileHorizontalPills
            detail={detailForSubcomponents}
            beforeSections={vettingSection}
            beforeSectionNav={vettingNav}
            afterSections={
              <div className={s.afterSectionsStack}>
                <section
                  className={s.section}
                  aria-label={`${candidate.company} hiring team private notes`}
                >
                  <NotesPrivateScratchpad
                    detail={detailForSubcomponents}
                    title="Hiring team notes"
                    description={`Internal notes · Visible only to your ${candidate.company} hiring team.`}
                    emptyText="No hiring team notes yet. Record panel feedback, compensation alignment, or follow-up items."
                    placeholder="Add feedback from hiring manager or interview panel…"
                    notes={candidate.employerPrivateNotes}
                    onRequestAddNote={() => setNoteRequest({ mode: "add", key: Date.now() })}
                    onRequestEditNote={(note) =>
                      setNoteRequest({
                        mode: "edit",
                        noteId: note.id,
                        initialText: note.text,
                        key: Date.now(),
                      })
                    }
                    onAddNote={onAddNote}
                    onUpdateNote={onUpdateNote}
                    onDeleteNote={onDeleteNote}
                  />
                </section>
              </div>
            }
          />
        </div>
      )}

      <Drawer.Footer className={s.footerDecisionStrip}>
        <StageCompactBar
          status={candidate.status}
          interviewRound={effectiveInterviewRound}
          previousStatus={candidate.previousStatus}
          previousInterviewRound={candidate.previousInterviewRound}
          rejectedAtStage={candidate.rejectedAtStage}
          rejectedAtRound={candidate.rejectedAtRound}
          droppedAtStage={candidate.droppedAtStage}
          droppedAtRound={candidate.droppedAtRound}
          updateRequest={roundUpdateRequest}
          rejectRequest={rejectRequest}
          noteRequest={noteRequest}
          earningModel={candidate.earningModel}
          commissionLabel={candidate.commission}
          candidateName={candidate.name}
          canAdvancePostShortlist={canAdvancePostShortlist}
          canViewFeeAmounts={canViewFeeAmounts}
          retentionVerified={Boolean(candidate.retentionVerified)}
          onTransitionStage={onTransitionStage}
          onConfirmRetention={onConfirmRetention}
          onAddNote={onAddNote}
          onUpdateNote={onUpdateNote}
        />
      </Drawer.Footer>
    </Drawer>
  );
}

export default EmployerCandidateDetail;
