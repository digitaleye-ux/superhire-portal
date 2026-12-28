import { Fragment, useState } from "react";
import type { ComponentType } from "react";
import { formatCandidateCtc, formatCandidateStatusLabel, STATUS_TAG_VARIANT } from "@/components/shared/CandidateCard";
import { CommissionInfoIcon } from "@/components/shared/JobCard";
import { Card } from "@/components/shared/Card";
import { ActionMenu } from "@/components/shared/ActionMenu";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Divider } from "@/components/shared/Divider";
import {
  BriefcaseBusinessIcon,
  CheckIcon,
  EyeIcon,
  IndianRupeeIcon,
  MapPinIcon,
  MoreVerticalIcon,
  PauseIcon,
  XIcon,
  type IconBaseProps,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { LinkButton } from "@/components/shared/LinkButton";
import type { EmployerCandidateCardProps } from "./EmployerCandidateCard.types";
import s from "./EmployerCandidateCard.module.css";

export function EmployerCandidateCard({
  candidate,
  canViewFeeAmounts = true,
  canAdvancePostShortlist = true,
  isSelected,
  onSelect,
  onQuickShortlist,
  onQuickHold,
  onQuickReject,
  onViewResume,
  className,
}: EmployerCandidateCardProps & {
  canViewFeeAmounts?: boolean;
  canAdvancePostShortlist?: boolean;
  onQuickShortlist?: () => void;
  onQuickHold?: () => void;
  onQuickReject?: () => void;
  onViewResume?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const needsReview =
    candidate.status === "employer-review" || candidate.status === "under-review";
  const badgeLabel = needsReview
    ? "Needs review"
    : formatCandidateStatusLabel(
      candidate.status,
      candidate.status === "dropped"
        ? candidate.droppedAtStage
        : candidate.rejectedAtStage,
      candidate.status === "dropped"
        ? candidate.droppedAtRound
        : candidate.rejectedAtRound
    );

  const ctcText = formatCandidateCtc(
    candidate.ctcRange,
    candidate.currentCtc,
    candidate.expectedCtc
  );

  const metaItems = [
    ctcText ? { key: "ctc", icon: IndianRupeeIcon, text: ctcText } : null,
    candidate.experience?.trim()
      ? { key: "exp", icon: BriefcaseBusinessIcon, text: candidate.experience.trim() }
      : null,
    candidate.noticePeriod?.trim()
      ? { key: "notice", text: `${candidate.noticePeriod.trim()} notice` }
      : null,
    candidate.location?.trim()
      ? { key: "loc", icon: MapPinIcon, text: candidate.location.trim() }
      : null,
  ].filter(Boolean) as {
    key: string;
    icon?: ComponentType<IconBaseProps>;
    text: string;
  }[];

  return (
    <Card
      as="div"
      variant="compact"
      padding="none"
      interactive
      selected={isSelected}
      menuOpen={menuOpen}
      overflow="clip"
      className={[s.card, className].filter(Boolean).join(" ")}
      tabIndex={0}
      role="group"
      aria-label={`${candidate.name} for ${candidate.role}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className={s.header}>
        <div className={s.headerLeft}>
          <Avatar
            initials={candidate.initials}
            size="sm"
            variant={getAvatarVariant(candidate.name)}
          />
          <span className={s.candidateHeaderName} title={candidate.name}>
            {candidate.name}
          </span>
        </div>

        <div className={s.headerRight}>
          <Badge variant={needsReview ? "brand" : STATUS_TAG_VARIANT[candidate.status]}>
            {badgeLabel}
          </Badge>

          <div
            className={s.menuContainer}
            onClick={(e) => e.stopPropagation()}
          >
            <IconButton
              icon={<MoreVerticalIcon size="sm" />}
              ariaLabel={`Options for ${candidate.name}`}
              size="sm"
              active={menuOpen}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            />
            <ActionMenu
              open={menuOpen}
              onOpenChange={setMenuOpen}
              ariaLabel={`Options for ${candidate.name}`}
              items={[
                {
                  id: "resume",
                  label: "View resume",
                  icon: <EyeIcon size="sm" />,
                  onSelect: () => onViewResume?.(),
                },
                ...(needsReview && onQuickShortlist
                  ? [
                    {
                      id: "shortlist",
                      label: "Shortlist candidate",
                      icon: <CheckIcon size="sm" />,
                      onSelect: onQuickShortlist,
                    },
                  ]
                  : []),
                ...((needsReview || canAdvancePostShortlist) && onQuickHold
                  ? [
                    {
                      id: "hold",
                      label: "Put on hold",
                      icon: <PauseIcon size="sm" />,
                      onSelect: onQuickHold,
                    },
                  ]
                  : []),
                ...((needsReview || canAdvancePostShortlist) && onQuickReject
                  ? [
                    {
                      id: "reject",
                      label: "Reject candidate",
                      icon: <XIcon size="sm" />,
                      variant: "danger" as const,
                      dividerBefore: true,
                      onSelect: onQuickReject,
                    },
                  ]
                  : []),
              ]}
            />
          </div>
        </div>
      </div>

      <div className={s.body}>
        <div className={s.main}>
          <p className={s.roleAndCompany} title={candidate.role}>
            <span className={s.conjunction}>for </span>
            <span className={s.entityText}>{candidate.role}</span>
          </p>

          {metaItems.length > 0 && (
            <div className={s.meta}>
              {metaItems.map((m, i) => (
                <Fragment key={m.key}>
                  {i > 0 && (
                    <span className={s.metaSeparator} aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span className={s.metaItem}>
                    {m.icon && <m.icon size="sm" className={s.icon} />}
                    <span className={s.metaText}>{m.text}</span>
                  </span>
                </Fragment>
              ))}
            </div>
          )}
        </div>

        <Divider className={s.divider} />

        <div className={s.footer}>
          {canViewFeeAmounts ? (
            <span className={s.commission}>
              {candidate.earningModel === "closure" && (
                <span className={s.commissionUnit}>Up to</span>
              )}
              <span className={s.commissionAmount}>{candidate.commission}</span>
              <span className={s.commissionUnit}>
                {candidate.earningModel === "closure"
                  ? "closure fee"
                  : "shortlist fee"}
              </span>
              <CommissionInfoIcon earningModel={candidate.earningModel} />
            </span>
          ) : (
            <span className={s.commissionUnit}>{candidate.stageDuration}</span>
          )}

          <LinkButton
            variant="brand"
            size="md"
            arrow
            className={s.action}
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          >
            Review candidate
          </LinkButton>
        </div>
      </div>
    </Card>
  );
}

export default EmployerCandidateCard;
