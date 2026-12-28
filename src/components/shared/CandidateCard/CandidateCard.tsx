import { Fragment, useState } from "react";
import type { ComponentType } from "react";
import { ActionMenu } from "@/components/shared/ActionMenu";
import type { ActionMenuItem } from "@/components/shared/ActionMenu";
import { Card } from "@/components/shared/Card";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import type { BadgeVariant } from "@/components/shared/Badge";
import { Divider } from "@/components/shared/Divider";
import {
  BookmarkXIcon,
  BriefcaseBusinessIcon,
  EyeIcon,
  IndianRupeeIcon,
  MapPinIcon,
  MoreVerticalIcon,
  SquarePenIcon,
} from "@/components/shared/Icon";
import type { IconBaseProps } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { LinkButton } from "@/components/shared/LinkButton";
import type { CandidateCardProps, CandidateStatus } from "./CandidateCard.types";
import styles from "./CandidateCard.module.css";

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

/**
 * Formats a candidate's expected CTC (single value or range) for the card meta row.
 * Shows `expectedCtc` directly without combining `currentCtc`, falling back to
 * `ctcRange` or `currentCtc` only if `expectedCtc` is absent.
 */
export function formatCandidateCtc(
  ctcRange?: string,
  currentCtc?: string,
  expectedCtc?: string
): string {
  const exp = expectedCtc?.trim().replace(/^₹\s*/, "") ?? "";
  if (exp) {
    return exp;
  }

  if (ctcRange?.trim()) {
    return ctcRange.trim().replace(/^₹\s*/, "");
  }

  return currentCtc?.trim().replace(/^₹\s*/, "") ?? "";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function CandidateCard({
  isSelected = false,
  disabled = false,
  candidateName,
  roleTitle,
  company,
  location,
  experience,
  currentCtc,
  expectedCtc,
  ctcRange,
  noticePeriod,
  status,
  rejectedAtStage,
  rejectedAtRound: _rejectedAtRound,
  droppedAtStage: _droppedAtStage,
  droppedAtRound: _droppedAtRound,
  commission = "₹2,000",
  earningModel = "shortlist",
  linkedinUrl: _linkedinUrl,
  onViewLinkedin: _onViewLinkedin,
  resumeUrl,
  onViewResume,
  actionLabel = "Add another role",
  onAction,
  onClick,
  onEditCandidate,
  onCopyLink,
  onWithdraw,
  className,
}: CandidateCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const hasAction = !disabled && typeof onAction === "function";
  const isClickable = !disabled && typeof onClick === "function";
  const isInteractive = !disabled && (hasAction || isClickable);

  const menuItems: ActionMenuItem[] = [
    {
      id: "resume",
      label: "View resume",
      icon: <EyeIcon size="sm" />,
      onSelect: () => {
        if (onViewResume) {
          onViewResume();
        } else if (resumeUrl) {
          window.open(resumeUrl, "_blank", "noopener,noreferrer");
        }
      },
    },
    ...(hasAction
      ? [
          {
            id: "action",
            label: actionLabel,
            icon: <BriefcaseBusinessIcon size="sm" />,
            onSelect: () => onAction?.({} as React.MouseEvent<HTMLButtonElement>),
          },
        ]
      : []),
    ...(onEditCandidate || onCopyLink
      ? [
          {
            id: "edit",
            label: "Edit candidate details",
            icon: <SquarePenIcon size="sm" />,
            onSelect: () => {
              if (onEditCandidate) onEditCandidate();
              else if (onCopyLink) onCopyLink();
            },
          },
        ]
      : []),
    ...(onWithdraw
      ? [
          {
            id: "withdraw",
            label: "Withdraw candidate",
            icon: <BookmarkXIcon size="sm" />,
            variant: "danger" as const,
            dividerBefore: true,
            onSelect: () => onWithdraw?.(),
          },
        ]
      : []),
  ];

  const cardClassName = [
    isInteractive ? styles.interactive : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Format CTC range or fallback to single CTC value without duplicate leading ₹
  const ctcText = formatCandidateCtc(ctcRange, currentCtc, expectedCtc);

  const metaItems = [
    ctcText ? { key: "ctc", icon: IndianRupeeIcon, text: ctcText } : null,
    experience?.trim() ? { key: "exp", icon: BriefcaseBusinessIcon, text: experience.trim() } : null,
    noticePeriod?.trim() ? { key: "notice", text: `${noticePeriod.trim()} notice` } : null,
    location?.trim() ? { key: "loc", icon: MapPinIcon, text: location.trim() } : null,
  ].filter(Boolean) as { key: string; icon?: ComponentType<IconBaseProps>; text: string }[];

  return (
    <Card
      as="div"
      variant="compact"
      padding="none"
      interactive={isInteractive}
      selected={isSelected}
      disabled={disabled}
      menuOpen={menuOpen}
      overflow="clip"
      className={cardClassName}
      tabIndex={isInteractive ? 0 : undefined}
      role={isInteractive ? "group" : undefined}
      aria-label={isInteractive ? `${candidateName}, applied for ${roleTitle} at ${company}` : undefined}
      onClick={isClickable ? () => onClick?.() : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onClick?.();
            }
          }
          : undefined
      }
    >
      {/* Header: Avatar initials + Candidate Name + LinkedIn icon | Status Tag & Kebab menu */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Avatar
            initials={getInitials(candidateName)}
            size="sm"
            variant={getAvatarVariant(candidateName)}
          />
          <span className={styles.candidateHeaderName} title={candidateName}>
            {candidateName}
          </span>
        </div>

        <div className={styles.headerRight}>
          <Badge variant={STATUS_TAG_VARIANT[status]}>
            {status === "dropped"
              ? STATUS_LABEL[status]
              : status === "rejected"
              ? rejectedAtStage === "superhire-review"
                ? "Not approved · SuperHire"
                : rejectedAtStage === "employer-review" ||
                    rejectedAtStage === "under-review" ||
                    rejectedAtStage === "shortlisted" ||
                    rejectedAtStage === "interview" ||
                    rejectedAtStage === "offered"
                  ? "Rejected"
                      : STATUS_LABEL[status]
              : STATUS_LABEL[status]}
          </Badge>

          <div className={styles.menuContainer}>
            <IconButton
              icon={<MoreVerticalIcon size="sm" />}
              ariaLabel={`Options for ${candidateName}`}
              size="sm"
              active={menuOpen}
              aria-expanded={menuOpen}
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              }}
            />

            <ActionMenu
              open={menuOpen}
              onOpenChange={setMenuOpen}
              items={menuItems}
              ariaLabel={`Options for ${candidateName}`}
            />
          </div>
        </div>
      </div>

      {/* Body:
          1. Role and company details (text-style-label-2):
             "for {role} at {company}" ('for'/'at' tertiary, 'role'/'company' primary)
          2. Meta description with 8px gap:
             Expected CTC (with Rupee icon) · Experience · Notice · Location */}
      <div className={styles.body}>
        <div className={styles.main}>
          <p
            className={styles.roleAndCompany}
            title={`Applied for ${roleTitle} at ${company}`}
          >
            <span className={styles.conjunction}>for </span>
            <span className={styles.entityText}>{roleTitle}</span>
            <span className={styles.conjunction}> at </span>
            <span className={styles.entityText}>{company}</span>
          </p>

          {metaItems.length > 0 && (
            <div
              className={styles.meta}
              title={metaItems.map((m) => m.text).join(" · ")}
            >
              {metaItems.map((m, i) => (
                <Fragment key={m.key}>
                  {i > 0 && (
                    <span className={styles.metaSeparator} aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span className={styles.metaItem}>
                    {m.icon && <m.icon size="sm" className={styles.icon} />}
                    <span className={styles.metaText}>{m.text}</span>
                  </span>
                </Fragment>
              ))}
            </div>
          )}
        </div>

        <Divider className={styles.divider} />

        {/* Footer: Hand-Coins Commission + Hover "Add another role" */}
        <div className={styles.footer}>
          <span
            className={styles.commission}
            title={
              earningModel === "closure"
                ? "Earn per closure · Paid when candidate joins and completes one month"
                : "Earn per shortlist · Paid when candidate is shortlisted by employer"
            }
          >
            <span className={styles.commissionUnit}>Earn</span>
            <span className={styles.commissionAmount}>{commission}</span>
            <span className={styles.commissionUnit}>
              {earningModel === "closure" ? "per closure" : "per shortlist"}
            </span>
          </span>
          {hasAction && (
            <LinkButton
              variant="brand"
              size="md"
              arrow
              className={styles.action}
              onClick={(e) => {
                e.stopPropagation();
                onAction?.(e);
              }}
            >
              {actionLabel}
            </LinkButton>
          )}
        </div>
      </div>
    </Card>
  );
}

export default CandidateCard;
