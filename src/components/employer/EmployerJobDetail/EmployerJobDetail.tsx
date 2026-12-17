import { Fragment, useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { ActionMenu } from "@/components/shared/ActionMenu";
import { CommissionInfoIcon } from "@/components/recruiter/JobCard";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge, PriorityBadge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import {
  BriefcaseBusinessIcon,
  CheckCircle2Icon,
  EditIcon,
  IndianRupeeIcon,
  MapPinIcon,
  MoreVerticalIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RotateCcwIcon,
  XIcon,
  type IconBaseProps,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Tag } from "@/components/shared/Tag";
import type { EmployerMember, MarketplaceJob } from "@/store";
import s from "./EmployerJobDetail.module.css";

interface MetaEntry {
  key: string;
  icon?: ComponentType<IconBaseProps>;
  text: string;
  title?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface EmployerJobDetailProps {
  job: MarketplaceJob;
  teamName?: string;
  teamAdmins?: EmployerMember[];
  teamReviewers?: EmployerMember[];
  canManageJob?: boolean;
  canAssignReviewers?: boolean;
  canViewFeeAmounts?: boolean;
  needsReviewCount: number;
  interviewingCount: number;
  offeredCount?: number;
  onClose: () => void;
  onEdit: () => void;
  onTogglePause: () => void;
  onCloseRole?: () => void;
  onReopenRole?: () => void;
  onUpdateTeamAdmins?: (teamAdminIds: string[]) => void;
  onUpdateReviewers?: (reviewerIds: string[]) => void;
  onViewCandidates: () => void;
}

export function EmployerJobDetail({
  job,
  teamName,
  teamAdmins = [],
  teamReviewers = [],
  canManageJob = true,
  canAssignReviewers = true,
  canViewFeeAmounts = true,
  needsReviewCount,
  interviewingCount,
  offeredCount = 0,
  onClose,
  onEdit,
  onTogglePause,
  onCloseRole,
  onReopenRole,
  onUpdateTeamAdmins,
  onUpdateReviewers,
  onViewCandidates,
}: EmployerJobDetailProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [reviewerMenuOpen, setReviewerMenuOpen] = useState(false);
  const adminMenuRef = useRef<HTMLDivElement>(null);
  const reviewerMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!adminMenuOpen && !reviewerMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (!adminMenuRef.current?.contains(e.target as Node)) {
        setAdminMenuOpen(false);
      }
      if (!reviewerMenuRef.current?.contains(e.target as Node)) {
        setReviewerMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAdminMenuOpen(false);
        setReviewerMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [adminMenuOpen, reviewerMenuOpen]);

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
    { key: "experience", icon: BriefcaseBusinessIcon, text: job.experience?.trim() ?? "" },
    {
      key: "location",
      icon: MapPinIcon,
      text: locationText,
      title: job.locationFull?.trim() || locationText,
    },
    { key: "mode", text: modeDuplicates ? "" : modeText },
  ].filter((entry) => entry.text.length > 0);

  return (
    <section className={s.panel} aria-label={`Role details for ${job.role}`}>
      <header className={s.header}>
        <div className={s.headMain}>
          <div className={s.topRow}>
            <div className={s.titleCol}>
              {teamName && (
                <span className={`${s.teamName} text-style-label-2`}>
                  {teamName}
                </span>
              )}
              <h2 className={s.role} title={job.role}>
                {job.role}
              </h2>
            </div>

            <div className={s.headerRight}>
              {statusBadge &&
                (job.status === "active" && job.badge === "priority" ? (
                  <PriorityBadge
                    size="md"
                    className={s.badge}
                    tooltip="Highlighted for faster recruiter turnaround."
                  />
                ) : (
                  <Badge
                    className={s.badge}
                    variant={statusBadge.variant}
                    size="md"
                  >
                    {statusBadge.label}
                  </Badge>
                ))}

            <div className={s.headerActions}>
              {canManageJob && (
                <div className={s.menuContainer}>
                  <IconButton
                    icon={<MoreVerticalIcon size="md" />}
                    ariaLabel="Role options"
                    size="md"
                    active={menuOpen}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((prev) => !prev)}
                  />
                  <ActionMenu
                    open={menuOpen}
                    onOpenChange={setMenuOpen}
                    ariaLabel="Role options"
                    items={[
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
                            ...(onCloseRole
                              ? [
                                  {
                                    id: "close-role",
                                    label: "Close role",
                                    icon: <XIcon size="sm" />,
                                    variant: "danger" as const,
                                    dividerBefore: true,
                                    onSelect: onCloseRole,
                                  },
                                ]
                              : []),
                          ]
                        : [
                            {
                              id: "reopen-role",
                              label: "Reopen role",
                              icon: <RotateCcwIcon size="sm" />,
                              onSelect: onReopenRole ?? onTogglePause,
                            },
                          ]),
                    ]}
                  />
                </div>
              )}
              <IconButton
                icon={<XIcon size="md" />}
                ariaLabel="Close role details"
                title="Close"
                size="md"
                onClick={onClose}
              />
            </div>
            </div>
          </div>

          {metaEntries.length > 0 && (
            <div
              className={s.meta}
              title={metaEntries.map((e) => e.title ?? e.text).join(" · ")}
            >
              {metaEntries.map((entry, i) => (
                <Fragment key={entry.key}>
                  {i > 0 && (
                    <span className={s.metaSeparator} aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span className={s.metaItem} title={entry.title}>
                    {entry.icon && <entry.icon size="sm" className={s.iconSm} />}
                    <span className={s.metaText}>{entry.text}</span>
                  </span>
                </Fragment>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className={s.body}>
        <div className={s.funnelBlock}>
          {(() => {
            const total = needsReviewCount + interviewingCount + offeredCount + job.filledCount;
            return (
              <div className={s.funnelBar} aria-hidden="true">
                {total > 0 && (
                  <>
                    {needsReviewCount > 0 && (
                      <span
                        className={`${s.funnelSegment} ${s.dotBrand}`}
                        style={{ flexGrow: needsReviewCount }}
                      />
                    )}
                    {interviewingCount + offeredCount > 0 && (
                      <span
                        className={`${s.funnelSegment} ${s.dotInfo}`}
                        style={{ flexGrow: interviewingCount + offeredCount }}
                      />
                    )}
                    {job.filledCount > 0 && (
                      <span
                        className={`${s.funnelSegment} ${s.dotSuccess}`}
                        style={{ flexGrow: job.filledCount }}
                      />
                    )}
                  </>
                )}
              </div>
            );
          })()}

          <div className={s.funnelStrip}>
            <div className={s.funnelCell}>
              <span className={s.funnelLabelRow}>
                <span className={`${s.funnelDot} ${s.dotBrand}`} aria-hidden="true" />
                <span className={`${s.funnelLabel} text-style-overline`}>
                  Needs review
                </span>
              </span>
              <div className={s.funnelFigure}>
                <span className={`${s.funnelValue} text-style-heading-2`}>
                  {needsReviewCount}
                </span>
              </div>
            </div>
            <div className={s.funnelCell}>
              <span className={s.funnelLabelRow}>
                <span className={`${s.funnelDot} ${s.dotInfo}`} aria-hidden="true" />
                <span className={`${s.funnelLabel} text-style-overline`}>
                  In interview
                </span>
              </span>
              <div className={s.funnelFigure}>
                <span className={`${s.funnelValue} text-style-heading-2`}>
                  {interviewingCount}
                </span>
                {offeredCount > 0 && (
                  <span className={`${s.funnelUnit} text-style-body-2`}>
                    · {offeredCount} {offeredCount === 1 ? "offer" : "offers"}
                  </span>
                )}
              </div>
            </div>
            <div className={s.funnelCell}>
              <span className={s.funnelLabelRow}>
                <span className={`${s.funnelDot} ${s.dotSuccess}`} aria-hidden="true" />
                <span className={`${s.funnelLabel} text-style-overline`}>
                  Hired
                </span>
              </span>
              <div className={s.funnelFigure}>
                <span className={`${s.funnelValue} text-style-heading-2`}>
                  {job.filledCount}
                </span>
                <span className={`${s.funnelUnit} text-style-body-2`}>
                  / {job.openings} {job.openings === 1 ? "opening" : "openings"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {(teamAdmins.length > 0 ||
          canManageJob ||
          canAssignReviewers ||
          (job.reviewerIds && job.reviewerIds.length > 0)) && (() => {
          const resolvedAdminIds =
            job.teamAdminIds !== undefined
              ? job.teamAdminIds
              : teamAdmins
                  .filter((a) => !job.teamId || a.teamIds.includes(job.teamId))
                  .map((a) => a.id);
          const assignedAdmins = resolvedAdminIds
            .map((id) => teamAdmins.find((a) => a.id === id))
            .filter((a): a is EmployerMember => Boolean(a));
          const availableAdmins = teamAdmins.filter(
            (a) => !resolvedAdminIds.includes(a.id)
          );
          const assignedReviewerIds = job.reviewerIds ?? [];
          const assignedReviewers = assignedReviewerIds
            .map((id) => teamReviewers.find((r) => r.id === id))
            .filter((r): r is EmployerMember => Boolean(r));
          const availableReviewers = teamReviewers.filter(
            (r) =>
              !assignedReviewerIds.includes(r.id) &&
              (!job.teamId || r.teamIds.includes(job.teamId))
          );

          return (
            <section className={`${s.section} ${s.ownershipGrid}`} aria-label="Role ownership">
              {(assignedAdmins.length > 0 || (canManageJob && onUpdateTeamAdmins)) && (
                <div className={s.ownershipRow}>
                  <span className={`${s.ownershipLabel} text-style-label-2`}>
                    Team admin
                  </span>
                  <div className={s.chipFlow}>
                    {assignedAdmins.map((admin) => (
                      <span
                        key={admin.id}
                        className={`${s.personChip} text-style-label-2`}
                      >
                        <Avatar
                          initials={getInitials(admin.name)}
                          size="sm"
                          variant={getAvatarVariant(admin.name)}
                          className={s.chipAvatar}
                        />
                        <span>{admin.name}</span>
                        {canManageJob && onUpdateTeamAdmins && (
                          <button
                            type="button"
                            className={s.chipRemove}
                            aria-label={`Remove ${admin.name}`}
                            onClick={() =>
                              onUpdateTeamAdmins(
                                resolvedAdminIds.filter((id) => id !== admin.id)
                              )
                            }
                          >
                            <XIcon size="xs" />
                          </button>
                        )}
                      </span>
                    ))}

                    {assignedAdmins.length === 0 &&
                      !(canManageJob && onUpdateTeamAdmins && availableAdmins.length > 0) && (
                        <span className={`${s.emptyReviewers} text-style-caption`}>
                          No team admin assigned
                        </span>
                      )}

                    {canManageJob && onUpdateTeamAdmins && availableAdmins.length > 0 && (
                      <div ref={adminMenuRef} className={s.addPopoverWrap}>
                        <button
                          type="button"
                          className={`${s.addChipBtn} text-style-label-2`}
                          aria-expanded={adminMenuOpen}
                          aria-haspopup="menu"
                          onClick={() => {
                            setReviewerMenuOpen(false);
                            setAdminMenuOpen((prev) => !prev);
                          }}
                        >
                          <PlusIcon size="xs" />
                          <span>Add</span>
                        </button>
                        {adminMenuOpen && (
                          <div
                            className={s.addPopover}
                            role="menu"
                            aria-label="Add team admin"
                          >
                            {availableAdmins.map((admin) => (
                              <button
                                key={admin.id}
                                type="button"
                                role="menuitem"
                                className={s.addOption}
                                onClick={() => {
                                  onUpdateTeamAdmins([...resolvedAdminIds, admin.id]);
                                  setAdminMenuOpen(false);
                                }}
                              >
                                <Avatar
                                  initials={getInitials(admin.name)}
                                  size="sm"
                                  variant={getAvatarVariant(admin.name)}
                                />
                                <div className={s.addOptionText}>
                                  <span className={`${s.addOptionName} text-style-label-2`}>
                                    {admin.name}
                                  </span>
                                  <span className={`${s.addOptionTitle} text-style-caption`}>
                                    {admin.title}
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {(canAssignReviewers || assignedReviewers.length > 0) && (
                <div className={s.ownershipRow}>
                  <span className={`${s.ownershipLabel} text-style-label-2`}>
                    Reviewers
                  </span>
                  <div className={s.chipFlow}>
                    {assignedReviewers.map((rev) => (
                      <span
                        key={rev.id}
                        className={`${s.personChip} text-style-label-2`}
                      >
                        <Avatar
                          initials={getInitials(rev.name)}
                          size="sm"
                          variant={getAvatarVariant(rev.name)}
                          className={s.chipAvatar}
                        />
                        <span>{rev.name}</span>
                        {canAssignReviewers && onUpdateReviewers && (
                          <button
                            type="button"
                            className={s.chipRemove}
                            aria-label={`Remove ${rev.name}`}
                            onClick={() =>
                              onUpdateReviewers(
                                assignedReviewerIds.filter((id) => id !== rev.id)
                              )
                            }
                          >
                            <XIcon size="xs" />
                          </button>
                        )}
                      </span>
                    ))}

                    {assignedReviewers.length === 0 &&
                      !(canAssignReviewers && onUpdateReviewers && availableReviewers.length > 0) && (
                        <span className={`${s.emptyReviewers} text-style-caption`}>
                          No reviewers assigned yet
                        </span>
                      )}

                    {canAssignReviewers &&
                      onUpdateReviewers &&
                      availableReviewers.length > 0 && (
                        <div ref={reviewerMenuRef} className={s.addPopoverWrap}>
                          <button
                            type="button"
                            className={`${s.addChipBtn} text-style-label-2`}
                            aria-expanded={reviewerMenuOpen}
                            aria-haspopup="menu"
                            onClick={() => {
                              setAdminMenuOpen(false);
                              setReviewerMenuOpen((prev) => !prev);
                            }}
                          >
                            <PlusIcon size="xs" />
                            <span>Add</span>
                          </button>
                          {reviewerMenuOpen && (
                            <div
                              className={s.addPopover}
                              role="menu"
                              aria-label="Add reviewer"
                            >
                              {availableReviewers.map((rev) => (
                                <button
                                  key={rev.id}
                                  type="button"
                                  role="menuitem"
                                  className={s.addOption}
                                  onClick={() => {
                                    onUpdateReviewers([...assignedReviewerIds, rev.id]);
                                    setReviewerMenuOpen(false);
                                  }}
                                >
                                  <Avatar
                                    initials={getInitials(rev.name)}
                                    size="sm"
                                    variant={getAvatarVariant(rev.name)}
                                  />
                                  <div className={s.addOptionText}>
                                    <span className={`${s.addOptionName} text-style-label-2`}>
                                      {rev.name}
                                    </span>
                                    <span className={`${s.addOptionTitle} text-style-caption`}>
                                      {rev.title}
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                  </div>
                </div>
              )}
            </section>
          );
        })()}

        {job.mustHaves && job.mustHaves.length > 0 && (
          <section className={s.section}>
            <h3 className={`${s.sectionTitle} text-style-heading-4`}>
              Must have requirements
            </h3>
            <ul className={s.mustHaveList}>
              {job.mustHaves.map((item) => (
                <li key={item} className={`${s.mustHaveItem} text-style-body-2`}>
                  <CheckCircle2Icon
                    size="sm"
                    className={s.mustHaveIcon}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {job.aboutRole && (
          <section className={s.section}>
            <h3 className={`${s.sectionTitle} text-style-heading-4`}>About the role</h3>
            <p className={`${s.paragraph} text-style-body-2`}>{job.aboutRole}</p>
          </section>
        )}

        {job.responsibilities && job.responsibilities.length > 0 && (
          <section className={s.section}>
            <h3 className={`${s.sectionTitle} text-style-heading-4`}>What you'll do</h3>
            <ul className={`${s.list} text-style-body-2`}>
              {job.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {job.requirements && job.requirements.length > 0 && (
          <section className={s.section}>
            <h3 className={`${s.sectionTitle} text-style-heading-4`}>What we're looking for</h3>
            <ul className={`${s.list} text-style-body-2`}>
              {job.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {job.skills && job.skills.length > 0 && (
          <section className={s.section}>
            <h3 className={`${s.sectionTitle} text-style-heading-4`}>Skills</h3>
            <div className={s.tags}>
              {job.skills.map((skill) => (
                <Tag key={skill} variant="neutral" size="md">
                  {skill}
                </Tag>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className={s.footer}>
        {canViewFeeAmounts && (
          <span className={`${s.commissionFooter} text-style-label-2`}>
            {job.earningModel === "closure" ? "Pay up to " : "Pay "}
            <strong>{job.commission}</strong>{" "}
            {job.earningModel === "closure" ? "per closure" : "per shortlist"}
            <CommissionInfoIcon earningModel={job.earningModel} />
          </span>
        )}
        <Button
          variant="primary"
          size="md"
          className={s.footerAction}
          onClick={onViewCandidates}
        >
          View candidates
        </Button>
      </footer>
    </section>
  );
}

export default EmployerJobDetail;
