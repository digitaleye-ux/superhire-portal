import { Fragment, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge, type BadgeVariant } from "@/components/shared/Badge";
import { IconButton } from "@/components/shared/IconButton";
import { Tab as TabButton } from "@/components/shared/Tab";
import {
  BookmarkXIcon,
  BriefcaseBusinessIcon,
  Icon,
  IndianRupeeIcon,
  MapPinIcon,
  MoreVerticalIcon,
  SquarePenIcon,
  XIcon,
} from "@/components/shared/Icon";
import type { IconName } from "@/components/shared/Icon";
import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import { formatCandidateCtc } from "@/components/recruiter/CandidateCard";
import type {
  ActivityEntry,
  CandidateDetail,
  CandidateNote,
  LatestUpdateInfo,
  TimelineStage,
} from "./data";
import s from "./panel.module.css";

/* ------------------------------ Minimal Icons ------------------------------ */

export function Ic({ name, size = 16 }: { name: "x" | "check" | "file" | "pause" | "arrowUpRight"; size?: number }) {
  const iconNameMap: Record<string, IconName> = {
    x: "x",
    check: "check",
    file: "file",
    pause: "pause",
    arrowUpRight: "arrow-up-right",
  };
  return <Icon name={iconNameMap[name]} size={size} className={s.icon} />;
}

/* ------------------------------ Minimal Status Badge ------------------------------ */

export const STATUS_LABEL: Record<CandidateStatus, string> = {
  submitted: "Submitted",
  "superhire-review": "SuperHire review",
  "employer-review": "Employer review",
  "under-review": "Employer review",
  shortlisted: "Shortlisted",
  interview: "Interview",
  offered: "Offer",
  joined: "Joined",
  "on-hold": "On hold",
  dropped: "Dropped",
  rejected: "Rejected",
};

/**
 * Formats a candidate's status label, qualifying "rejected" and "dropped" with the
 * stage (and interview round, if applicable) where the exit occurred.
 */
export function formatCandidateStatusLabel(
  status: CandidateStatus,
  atStage?: CandidateStatus,
  _atRound?: number
): string {
  if (status === "dropped") {
    return STATUS_LABEL.dropped;
  }
  if (status !== "rejected") {
    return STATUS_LABEL[status];
  }
  switch (atStage) {
    case "superhire-review":
      return "Not approved · SuperHire";
    case "employer-review":
    case "under-review":
    case "shortlisted":
    case "interview":
    case "offered":
      return "Rejected";
    default:
      return STATUS_LABEL.rejected;
  }
}

export const STATUS_TAG_VARIANT: Record<CandidateStatus, BadgeVariant> = {
  submitted: "neutral",
  "superhire-review": "brand",
  "employer-review": "info",
  "under-review": "info",
  shortlisted: "info",
  interview: "info",
  offered: "success",
  joined: "success",
  "on-hold": "warning",
  dropped: "neutral",
  rejected: "danger",
};

export function StatusTag({ status, label }: { status: CandidateStatus; label?: string }) {
  return <Badge variant={STATUS_TAG_VARIANT[status]}>{label ?? STATUS_LABEL[status]}</Badge>;
}

/* ------------------------------ 1. Candidate Overview Header ------------------------------ */

export type CandidatePanelTab = "status" | "profile";

export function CandidateOverviewHeader({
  detail,
  onClose,
  showJobInline = true,
  activeTab,
  onTabChange,
  onEditCandidate,
  onWithdraw,
  onAddAnotherRole,
}: {
  detail: CandidateDetail;
  onClose: () => void;
  showJobInline?: boolean;
  activeTab?: CandidatePanelTab;
  onTabChange?: (tab: CandidatePanelTab) => void;
  onEditCandidate?: () => void;
  onWithdraw?: () => void;
  onAddAnotherRole?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close kebab dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const ctcText = formatCandidateCtc(
    detail.item.ctcRange,
    detail.currentCtc,
    detail.expectedCtc
  );
  const noticeText = detail.noticePeriod?.trim()
    ? detail.noticePeriod.toLowerCase().includes("notice")
      ? detail.noticePeriod.trim()
      : `${detail.noticePeriod.trim()} notice`
    : "";

  const metaItems = [
    ctcText ? { key: "ctc", icon: IndianRupeeIcon, text: ctcText } : null,
    detail.experience?.trim() ? { key: "exp", icon: BriefcaseBusinessIcon, text: detail.experience.trim() } : null,
    noticeText ? { key: "notice", text: noticeText } : null,
    detail.location?.trim() ? { key: "loc", icon: MapPinIcon, text: detail.location.trim() } : null,
  ].filter(Boolean) as { key: string; icon?: typeof IndianRupeeIcon; text: string }[];

  const hasTabs = Boolean(activeTab && onTabChange);

  const initials =
    detail.initials ||
    detail.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

  return (
    <header className={`${s.header} ${hasTabs ? s.headerWithTabs : ""}`}>
      <div className={s.headMain}>
        {/* Top row: Avatar + Candidate Name + LinkedIn on left | Status tag + Close button on right */}
        <div className={s.topRow}>
          <div className={s.candidateRow}>
            <Avatar
              initials={initials}
              size="md"
              variant={getAvatarVariant(detail.name)}
            />
            <h2 className={s.candidateTitle} title={detail.name}>
              {detail.name}
            </h2>
          </div>

          <div className={s.topRowRight}>
            {(() => {
              const itemMeta = detail.item as CandidateDetail["item"] & {
                rejectedAtStage?: CandidateStatus;
                rejectedAtRound?: number;
                droppedAtStage?: CandidateStatus;
                droppedAtRound?: number;
              };
              const label = formatCandidateStatusLabel(
                detail.item.status,
                detail.item.status === "dropped"
                  ? itemMeta.droppedAtStage
                  : itemMeta.rejectedAtStage,
                detail.item.status === "dropped"
                  ? itemMeta.droppedAtRound
                  : itemMeta.rejectedAtRound
              );
              return <StatusTag status={detail.item.status} label={label} />;
            })()}
            <div className={s.menuContainer} ref={menuRef}>
              <IconButton
                icon={<MoreVerticalIcon size="md" />}
                ariaLabel={`Options for ${detail.name}`}
                title="More options"
                size="md"
                active={menuOpen}
                aria-expanded={menuOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
              />

              {menuOpen && (
                <div
                  className={s.dropdown}
                  role="menu"
                  aria-orientation="vertical"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    role="menuitem"
                    className={s.dropdownItem}
                    onClick={() => {
                      setMenuOpen(false);
                      if (onEditCandidate) {
                        onEditCandidate();
                      } else {
                        toast("Edit candidate", {
                          description: `Editing details for ${detail.name}`,
                        });
                      }
                    }}
                  >
                    <SquarePenIcon size={16} />
                    <span>Edit candidate details</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    className={s.dropdownItem}
                    onClick={() => {
                      setMenuOpen(false);
                      if (onAddAnotherRole) {
                        onAddAnotherRole();
                      } else {
                        toast("Add to another role", {
                          description: `Submitting ${detail.name} for another position`,
                        });
                      }
                    }}
                  >
                    <BriefcaseBusinessIcon size={16} />
                    <span>Add to another role</span>
                  </button>

                  <hr className={s.dropdownDivider} />

                  <button
                    type="button"
                    role="menuitem"
                    className={`${s.dropdownItem} ${s.dropdownItemDanger}`}
                    onClick={() => {
                      setMenuOpen(false);
                      if (onWithdraw) {
                        onWithdraw();
                      } else {
                        toast.error("Candidate withdrawn", {
                          description: `${detail.name}'s application withdrawn`,
                        });
                      }
                    }}
                  >
                    <BookmarkXIcon size={16} />
                    <span>Withdraw candidate</span>
                  </button>
                </div>
              )}
            </div>

            <IconButton
              icon={<XIcon size="md" />}
              ariaLabel="Close candidate panel"
              title="Close"
              size="md"
              onClick={onClose}
            />
          </div>
        </div>

        {/* Subtitle: for Role at Company & Meta row matching CandidateCard */}
        <div className={s.headTitle}>
          {showJobInline && (
            <p
              className={s.roleAndCompany}
              title={`Applied for ${detail.jobTitle} at ${detail.company}`}
            >
              <span className={s.conjunction}>for </span>
              <span className={s.entityText}>{detail.jobTitle}</span>{" "}
              <span className={s.companyLine}>
                <span className={s.conjunction}>at </span>
                <span className={s.entityText}>{detail.company}</span>
              </span>
            </p>
          )}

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

      {activeTab && onTabChange && (
        <nav
          className={s.tabs}
          role="tablist"
          aria-label="Candidate status and profile"
        >
          <TabButton
            label="Candidate status"
            active={activeTab === "status"}
            onClick={() => onTabChange("status")}
          />
          <TabButton
            label="Candidate profile"
            active={activeTab === "profile"}
            onClick={() => onTabChange("profile")}
          />
        </nav>
      )}
    </header>
  );
}

/* ------------------------------ 2. Job Details ------------------------------ */

export function JobDetailsRow({ detail }: { detail: CandidateDetail }) {
  return (
    <div className={s.jobDetailsRow}>
      <div className={s.jobCell}>
        <span className={s.metaLabel}>Company</span>
        <span className={s.metaValue}>{detail.company}</span>
      </div>
      <div className={s.jobCell}>
        <span className={s.metaLabel}>Job title</span>
        <span className={s.metaValue} title={detail.jobTitle}>
          {detail.jobTitle}
        </span>
      </div>
      <div className={s.jobCellRight}>
        <span className={s.metaLabel}>Commission</span>
        <span className={s.commissionValue}>{detail.commission}</span>
        {detail.commissionNote && (
          <span className={s.commissionNote}>{detail.commissionNote}</span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ 3. Hiring Progress (6-Stage Vertical Timeline) ------------------------------ */

export function HiringTimeline({
  stages,
  embeddedLatest,
}: {
  stages: TimelineStage[];
  embeddedLatest?: LatestUpdateInfo;
}) {
  return (
    <ol className={s.vTimeline} aria-label="Hiring progress">
      {stages.map((st, idx) => {
        const isLast = idx === stages.length - 1;
        const isDone = st.state === "done";
        const isCurrent = st.state === "current";
        const isRejected =
          st.state === "interview-unsuccessful" ||
          st.state === "not-approved" ||
          st.state === "not-shortlisted" ||
          st.state === "offer-declined" ||
          st.state === "withdrawn" ||
          (st.state as string) === "rejected";
        const isHold = st.state === "on-hold";
        const isUpcoming = st.state === "upcoming";
        const isActiveNode = isCurrent || isRejected || isHold;

        return (
          <li
            key={st.key}
            className={`${s.vStep} ${isDone ? s.vStepDone : ""} ${
              isCurrent ? s.vStepCurrent : ""
            } ${isRejected ? s.vStepRejected : ""} ${isHold ? s.vStepHold : ""} ${
              isUpcoming ? s.vStepUpcoming : ""
            } ${isLast ? s.vStepLast : ""}`}
          >
            <div className={s.vRail}>
              <span className={s.vDot}>
                {isDone && <Ic name="check" size={11} />}
                {isRejected && <Ic name="x" size={11} />}
                {isHold && <Ic name="pause" size={9} />}
              </span>
              {!isLast && <span className={s.vLine} aria-hidden="true" />}
            </div>

            <div className={s.vContent}>
              <div className={s.vHead}>
                <span className={s.vLabel}>{st.label}</span>
                {st.date && <span className={s.vDate}>{st.date}</span>}
              </div>

              {st.update && !embeddedLatest && <p className={s.vUpdate}>{st.update}</p>}

              {embeddedLatest && isDone && st.update && (
                <p className={s.vUpdate}>{st.update}</p>
              )}

              {embeddedLatest && isActiveNode && (
                <div className={s.embeddedUpdateBox}>
                  <div className={s.embeddedUpdateHead}>
                    <span className={s.embeddedStatus}>{embeddedLatest.statusLabel}</span>
                    <span
                      className={`${s.durationText} ${
                        embeddedLatest.isOverdue ? s.durationOverdue : ""
                      }`}
                    >
                      {embeddedLatest.waitingDuration}
                    </span>
                  </div>
                  <p className={s.embeddedBody}>{embeddedLatest.updateText}</p>
                  {embeddedLatest.nextAction && (
                    <p className={s.embeddedNext}>
                      <span className={s.nextPrefix}>Next: </span>
                      {embeddedLatest.nextAction}
                    </p>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------ 4. Latest Update ------------------------------ */

export function LatestUpdateSection({ latest }: { latest: LatestUpdateInfo }) {
  return (
    <div className={`${s.latestBox} ${latest.isOverdue ? s.latestBoxOverdue : ""}`}>
      <div className={s.latestHead}>
        <span className={s.latestStatus}>{latest.statusLabel}</span>
        <span className={`${s.durationText} ${latest.isOverdue ? s.durationOverdue : ""}`}>
          {latest.waitingDuration}
        </span>
      </div>
      <p className={s.latestBody}>{latest.updateText}</p>
      {latest.nextAction && (
        <div className={s.latestNextRow}>
          <span className={s.nextPrefix}>Next step</span>
          <span className={s.nextText}>{latest.nextAction}</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ 5. Activity History ------------------------------ */

export function ActivityHistoryList({ activities }: { activities: ActivityEntry[] }) {
  return (
    <ul className={s.activityList} aria-label="Activity history">
      {activities.map((a) => (
        <li key={a.id} className={s.activityItem}>
          <div className={s.activityTop}>
            <span className={s.activityTitle}>{a.title}</span>
            <span className={s.activityDate}>
              {a.date} · {a.time}
            </span>
          </div>
          <p className={s.activityDetail}>{a.detail}</p>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------ 6. Recruiter & Employer Notes ------------------------------ */

function NoteGroup({
  notes,
  role,
}: {
  notes: CandidateNote[];
  role: "recruiter" | "employer";
}) {
  const badgeClass =
    role === "recruiter" ? s.noteBadgeRecruiter : s.noteBadgeEmployer;
  const label = role === "recruiter" ? "Recruiter notes" : "Employer notes";
  if (notes.length === 0) {
    return (
      <div className={s.noteGroupEmpty}>
        <span className={s.noteGroupLabel}>{label}</span>
        <span className={s.noteGroupHint}>No notes yet</span>
      </div>
    );
  }
  return (
    <div className={s.noteGroup}>
      <span className={s.noteGroupLabel}>
        <span className={badgeClass} aria-hidden="true" />
        {label}
      </span>
      <ul className={s.noteList}>
        {notes.map((n) => (
          <li key={n.id} className={s.noteItem}>
            <div className={s.noteHead}>
              <span className={s.noteAuthor}>{n.author}</span>
              <span className={s.noteDate}>{n.date}</span>
            </div>
            <p className={s.noteBody}>{n.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NotesSection({
  recruiterNotes,
  employerNotes,
}: {
  recruiterNotes: CandidateNote[];
  employerNotes: CandidateNote[];
}) {
  return (
    <div className={s.notesSection}>
      <div className={s.notesSectionHead}>
        <h3 className={s.notesSectionTitle}>Notes</h3>
        <span className={s.notesSectionHint}>
          {recruiterNotes.length + employerNotes.length}
        </span>
      </div>
      <NoteGroup notes={recruiterNotes} role="recruiter" />
      <NoteGroup notes={employerNotes} role="employer" />
    </div>
  );
}
