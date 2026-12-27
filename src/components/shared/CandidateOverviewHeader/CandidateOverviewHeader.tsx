import { Fragment, useEffect, useRef, useState } from "react";
import { toast } from "@/components/shared/Toast";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import {
  formatCandidateCtc,
  formatCandidateStatusLabel,
  STATUS_LABEL,
  STATUS_TAG_VARIANT,
} from "@/components/shared/CandidateCard";
import type { CandidateStatus } from "@/components/shared/CandidateCard";
import {
  BookmarkXIcon,
  BriefcaseBusinessIcon,
  IndianRupeeIcon,
  MapPinIcon,
  MoreVerticalIcon,
  SquarePenIcon,
  XIcon,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Tab as TabButton } from "@/components/shared/Tab";
import type { CandidateDetail } from "@/proto/candidate-panel/data";
import s from "./CandidateOverviewHeader.module.css";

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
    detail.experience?.trim()
      ? { key: "exp", icon: BriefcaseBusinessIcon, text: detail.experience.trim() }
      : null,
    noticeText ? { key: "notice", text: noticeText } : null,
    detail.location?.trim()
      ? { key: "loc", icon: MapPinIcon, text: detail.location.trim() }
      : null,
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
              return (
                <Badge variant={STATUS_TAG_VARIANT[detail.item.status]}>
                  {label ?? STATUS_LABEL[detail.item.status]}
                </Badge>
              );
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

export default CandidateOverviewHeader;
