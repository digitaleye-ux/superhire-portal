import { Fragment, useState } from "react";
import type { ComponentType } from "react";
import { Card } from "@/components/shared/Card";
import { ActionMenu } from "@/components/shared/ActionMenu";
import { Badge, PriorityBadge } from "@/components/shared/Badge";
import { Divider } from "@/components/shared/Divider";
import {
  BriefcaseBusinessIcon,
  EditIcon,
  IndianRupeeIcon,
  MapPinIcon,
  MoreVerticalIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  UsersRoundIcon,
  XIcon,
  type IconBaseProps,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { LinkButton } from "@/components/shared/LinkButton";
import { Tag } from "@/components/shared/Tag";
import type { EmployerJobCardProps } from "./EmployerJobCard.types";
import s from "./EmployerJobCard.module.css";

interface MetaEntry {
  key: string;
  icon?: ComponentType<IconBaseProps>;
  text: string;
  title?: string;
}

export function EmployerJobCard({
  job,
  teamName,
  canManageJob = true,
  isSelected,
  onSelect,
  onViewCandidates,
  onEdit,
  onTogglePause,
  onCloseRole,
  onReopenRole,
  className,
}: EmployerJobCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isClosed =
    job.status === "closed" ||
    (job.openings > 0 && job.filledCount >= job.openings);

  const statusBadge =
    job.status === "paused"
      ? { variant: "warning" as const, label: "Paused" }
      : isClosed
        ? { variant: "danger" as const, label: "Closed" }
        : job.badge === "priority"
          ? { variant: "brand" as const, label: "Priority" }
          : null;

  const locationText = job.location?.trim() ?? "";
  const modeText = job.mode?.trim() ?? "";
  const modeDuplicates = locationText.toLowerCase() === modeText.toLowerCase();

  const metaEntries: MetaEntry[] = [
    {
      key: "package",
      icon: IndianRupeeIcon,
      text: (job.packageLabel?.trim() ?? "").replace(/^₹\s*/, ""),
    },
    {
      key: "experience",
      icon: BriefcaseBusinessIcon,
      text: job.experience?.trim() ?? "",
    },
    {
      key: "location",
      icon: MapPinIcon,
      text: locationText,
      title: job.locationFull || locationText,
    },
    { key: "mode", text: modeDuplicates ? "" : modeText },
  ].filter((e) => e.text.length > 0);

  return (
    <Card
      as="div"
      variant="compact"
      padding="none"
      interactive
      selected={isSelected}
      menuOpen={menuOpen}
      overflow="visible"
      className={[s.card, className].filter(Boolean).join(" ")}
      tabIndex={0}
      role="group"
      aria-label={`${job.role} at ${job.company}`}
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
          {teamName && (
            <span className={`${s.teamName} text-style-label-3`} title={teamName}>
              {teamName}
            </span>
          )}
        </div>

        <div className={s.headerRight}>
          {statusBadge &&
            (job.status === "active" && job.badge === "priority" ? (
              <PriorityBadge
                size="md"
                tooltip="Highlighted for faster recruiter turnaround."
              />
            ) : (
              <Badge variant={statusBadge.variant} size="md">
                {statusBadge.label}
              </Badge>
            ))}

          <div
            className={s.menuContainer}
            onClick={(e) => e.stopPropagation()}
          >
            <IconButton
              icon={<MoreVerticalIcon size="sm" />}
              ariaLabel={`Actions for ${job.role}`}
              size="sm"
              active={menuOpen}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            />
            <ActionMenu
              open={menuOpen}
              onOpenChange={setMenuOpen}
              ariaLabel={`Actions for ${job.role}`}
              items={[
                {
                  id: "candidates",
                  label: "View candidates",
                  icon: <UsersRoundIcon size="sm" />,
                  onSelect: onViewCandidates,
                },
                ...(canManageJob
                  ? [
                      {
                        id: "edit",
                        label: "Edit role",
                        icon: <EditIcon size="sm" />,
                        onSelect: onEdit,
                      },
                      ...(job.status !== "closed"
                        ? [
                            {
                              id: "toggle-pause",
                              label: job.status === "paused" ? "Resume role" : "Pause role",
                              icon:
                                job.status === "paused" ? (
                                  <PlayIcon size="sm" />
                                ) : (
                                  <PauseIcon size="sm" />
                                ),
                              onSelect: onTogglePause,
                            },
                            {
                              id: "close-role",
                              label: "Close role",
                              icon: <XIcon size="sm" />,
                              variant: "danger" as const,
                              dividerBefore: true,
                              onSelect: onCloseRole,
                            },
                          ]
                        : [
                            {
                              id: "reopen-role",
                              label: "Reopen role",
                              icon: <RotateCcwIcon size="sm" />,
                              onSelect: onReopenRole ?? onTogglePause,
                            },
                          ]),
                    ]
                  : []),
              ]}
            />
          </div>
        </div>
      </div>

      <div className={s.body}>
        <div className={s.main}>
          <h3 className={s.roleTitle} title={job.role}>
            {job.role}
          </h3>

          {metaEntries.length > 0 && (
            <div className={s.meta}>
              {metaEntries.map((entry, idx) => (
                <Fragment key={entry.key}>
                  {idx > 0 && (
                    <span className={s.metaSeparator} aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span className={s.metaItem} title={entry.title}>
                    {entry.icon && <entry.icon size="sm" className={s.icon} />}
                    <span className={s.metaText}>{entry.text}</span>
                  </span>
                </Fragment>
              ))}
            </div>
          )}
        </div>

        <Divider className={s.divider} />

        <div className={s.footer}>
          <div className={s.commission}>
            <Tag variant="neutral" size="md">
              {job.filledCount}/{job.openings} hired
            </Tag>
          </div>

          <LinkButton
            variant="brand"
            size="md"
            arrow
            className={s.action}
            onClick={(e) => {
              e.stopPropagation();
              onViewCandidates();
            }}
          >
            View candidates
          </LinkButton>
        </div>
      </div>
    </Card>
  );
}

export default EmployerJobCard;
