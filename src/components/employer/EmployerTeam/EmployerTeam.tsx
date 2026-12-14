import { useMemo, useState } from "react";
import { ActionMenu } from "@/components/shared/ActionMenu";
import { Avatar, type AvatarVariant } from "@/components/shared/Avatar";
import { Badge, type BadgeVariant } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Dropdown } from "@/components/shared/Dropdown";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  ArrowLeftRightIcon,
  BanIcon,
  EditIcon,
  MoreVerticalIcon,
  PlusIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchInput } from "@/components/shared/SearchInput";
import { Table } from "@/components/shared/Table";
import { toast } from "@/components/shared/Toast";
import {
  EMPLOYER_ROLE_LABEL,
  type EmployerMember,
  type EmployerPermissions,
  type EmployerRole,
  type EmployerTeam,
  type MarketplaceCandidate,
  type MarketplaceJob,
} from "@/store";
import { InviteMemberDrawer } from "./InviteMemberDrawer";
import { MemberAccessDrawer, TeamEditorDrawer } from "./ManageTeamDrawer";
import s from "./EmployerTeam.module.css";

export interface EmployerTeamProps {
  companyName: string;
  activeMember: EmployerMember;
  permissions: EmployerPermissions;
  teams: EmployerTeam[];
  members: EmployerMember[];
  jobs: MarketplaceJob[];
  candidates?: MarketplaceCandidate[];
  onInviteMember: (input: {
    name: string;
    email: string;
    title: string;
    role: Extract<EmployerRole, "team-admin" | "reviewer">;
    teamIds: string[];
    assignedJobIds?: number[];
  }) => void;
  onUpdateMemberAssignments: (input: {
    memberId: string;
    teamIds?: string[];
    assignedJobIds?: number[];
  }) => void;
  onRemoveMember: (memberId: string) => void;
  onCreateTeam: (input: { name: string; description: string }) => EmployerTeam | null;
  onUpdateTeam: (teamId: string, input: { name: string; description: string }) => void;
  onSwitchMember: (memberId: string) => void;
  onOpenInvite?: (ctx: {
    teamId?: string;
    role?: Extract<EmployerRole, "team-admin" | "reviewer">;
  }) => void;
  onOpenTeamEditor?: (target: EmployerTeam | "new") => void;
  onOpenMemberAccess?: (member: EmployerMember) => void;
}

const ROLE_BADGE_VARIANT: Record<EmployerRole, BadgeVariant> = {
  "super-admin": "brand",
  "team-admin": "info",
  reviewer: "neutral",
};

const AVATAR_VARIANT_ORDER: AvatarVariant[] = [
  "brand",
  "info",
  "warning",
  "success",
  "danger",
  "neutral",
];

export function EmployerTeam({
  companyName,
  activeMember,
  permissions,
  teams,
  members,
  jobs,
  candidates = [],
  onInviteMember,
  onUpdateMemberAssignments,
  onRemoveMember,
  onCreateTeam,
  onUpdateTeam,
  onSwitchMember,
  onOpenInvite,
  onOpenTeamEditor,
  onOpenMemberAccess,
}: EmployerTeamProps) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [teamFilter, setTeamFilter] = useState<string[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [inviteContext, setInviteContext] = useState<{
    teamId?: string;
    role?: Extract<EmployerRole, "team-admin" | "reviewer">;
  } | null>(null);
  const [teamEditorTarget, setTeamEditorTarget] = useState<
    EmployerTeam | "new" | null
  >(null);
  const [accessTarget, setAccessTarget] = useState<EmployerMember | null>(null);

  const openInvite = (ctx: {
    teamId?: string;
    role?: Extract<EmployerRole, "team-admin" | "reviewer">;
  }) => {
    if (onOpenInvite) {
      onOpenInvite(ctx);
    } else {
      setInviteContext(ctx);
    }
  };

  const openTeamEditor = (target: EmployerTeam | "new") => {
    if (onOpenTeamEditor) {
      onOpenTeamEditor(target);
    } else {
      setTeamEditorTarget(target);
    }
  };

  const openMemberAccess = (member: EmployerMember) => {
    if (onOpenMemberAccess) {
      onOpenMemberAccess(member);
    } else {
      setAccessTarget(member);
    }
  };

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      if (roleFilter !== "all" && m.role !== roleFilter) return false;
      if (
        teamFilter.length > 0 &&
        !m.teamIds.some((tid) => teamFilter.includes(tid))
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [members, roleFilter, teamFilter, query]);

  const memberVariantById = useMemo(() => {
    const map = new Map<string, AvatarVariant>();
    members.forEach((m, idx) => {
      map.set(m.id, AVATAR_VARIANT_ORDER[idx % AVATAR_VARIANT_ORDER.length]);
    });
    return map;
  }, [members]);

  return (
    <div className={s.page}>
      <PageHeader
        title="Teams & Access"
        actions={
          <Button
            variant="primary"
            size="md"
            leadingIcon={<PlusIcon size="sm" />}
            onClick={() =>
              openInvite({
                role: permissions.canInviteTeamAdmins ? "team-admin" : "reviewer",
              })
            }
          >
            {permissions.canInviteTeamAdmins ? "Invite member" : "Invite reviewer"}
          </Button>
        }
      />

      <div className={s.body}>
        {permissions.canManageTeams && (
          <div className={s.surfaceCard}>
            <div className={s.ledgerToolbar}>
              <h2 className={s.sectionTitle}>Teams</h2>
              <div className={s.ledgerRightControls}>
                <Button
                  variant="secondary"
                  size="sm"
                  leadingIcon={<PlusIcon size="xs" />}
                  onClick={() => openTeamEditor("new")}
                >
                  New team
                </Button>
              </div>
            </div>
            <Table<EmployerTeam>
              embedded
              ariaLabel={`${companyName} teams`}
              minWidth="860px"
              data={teams}
              getRowKey={(team) => team.id}
              onRowClick={(team) => openTeamEditor(team)}
              columns={[
                {
                  key: "team",
                  header: "Team",
                  width: "220px",
                  render: (team) => (
                    <span className={`${s.memberName} text-style-label-2`}>
                      {team.name}
                    </span>
                  ),
                },
                {
                  key: "admins",
                  header: "Team Admins",
                  width: "180px",
                  render: (team) => {
                    const teamAdmins = members.filter(
                      (m) => m.role === "team-admin" && m.teamIds.includes(team.id)
                    );
                    return teamAdmins.length > 0 ? (
                      <span className="text-style-label-2">
                        {teamAdmins.map((ta) => ta.name).join(", ")}
                      </span>
                    ) : (
                      <span className={`${s.memberSub} text-style-label-3`}>
                        No Team Admin
                      </span>
                    );
                  },
                },
                {
                  key: "reviewers",
                  header: "Reviewers",
                  render: (team) => {
                    const teamReviewers = members.filter(
                      (m) => m.role === "reviewer" && m.teamIds.includes(team.id)
                    );
                    return teamReviewers.length > 0 ? (
                      <span className="text-style-label-2">
                        {teamReviewers.map((rev) => rev.name).join(", ")}
                      </span>
                    ) : (
                      <span className={`${s.memberSub} text-style-label-3`}>
                        No reviewers
                      </span>
                    );
                  },
                },
                {
                  key: "roles",
                  header: "Active roles",
                  width: "110px",
                  numeric: true,
                  render: (team) => {
                    const activeCount = jobs.filter(
                      (j) => j.teamId === team.id && j.status === "active"
                    ).length;
                    return <span className="text-style-label-2">{activeCount}</span>;
                  },
                },
                {
                  key: "toReview",
                  header: "To review",
                  width: "100px",
                  numeric: true,
                  render: (team) => {
                    const teamJobIds = new Set(
                      jobs.filter((j) => j.teamId === team.id).map((j) => j.id)
                    );
                    const pendingCount = candidates.filter(
                      (c) =>
                        teamJobIds.has(c.jobId) &&
                        (c.status === "employer-review" || c.status === "under-review")
                    ).length;
                    return (
                      <span
                        className={
                          pendingCount > 0
                            ? `${s.memberName} text-style-label-2`
                            : `${s.memberSub} text-style-label-2`
                        }
                      >
                        {pendingCount}
                      </span>
                    );
                  },
                },
                {
                  key: "actions",
                  header: "",
                  width: "148px",
                  align: "right",
                  render: (team) => (
                    <div
                      className={s.rowActions}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {permissions.canAssignReviewers && (
                        <Button
                          variant="tertiary"
                          size="sm"
                          leadingIcon={<PlusIcon size="xs" />}
                          onClick={() =>
                            openInvite({
                              teamId: team.id,
                              role: permissions.canInviteTeamAdmins
                                ? "team-admin"
                                : "reviewer",
                            })
                          }
                        >
                          Invite
                        </Button>
                      )}
                      <IconButton
                        icon={<EditIcon size="sm" />}
                        ariaLabel={`Edit ${team.name}`}
                        size="sm"
                        onClick={() => openTeamEditor(team)}
                      />
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}

        <div className={s.surfaceCard}>
          <div className={s.ledgerToolbar}>
            <h2 className={s.sectionTitle}>Team members</h2>
            <div className={s.ledgerRightControls}>
              <Dropdown
                variant="filter"
                size="sm"
                label="All roles"
                options={[
                  { value: "all", label: "All roles" },
                  ...(permissions.canInviteTeamAdmins
                    ? [{ value: "team-admin", label: "Team Admins" }]
                    : []),
                  { value: "reviewer", label: "Reviewers" },
                ]}
                selected={[roleFilter]}
                multiple={false}
                singleShowsValue
                allowDeselect
                defaultValue="all"
                align="right"
                onChange={(vals) => setRoleFilter(vals[0] || "all")}
              />
              {teams.length > 1 && (
                <Dropdown
                  variant="filter"
                  size="sm"
                  label="All teams"
                  align="right"
                  options={teams.map((t) => ({ value: t.id, label: t.name }))}
                  selected={teamFilter}
                  multiple
                  onChange={setTeamFilter}
                />
              )}
              <SearchInput
                className={s.ledgerSearch}
                placeholder="Search members"
                ariaLabel="Search team members"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onClear={() => setQuery("")}
              />
            </div>
          </div>

          {filteredMembers.length === 0 ? (
            <EmptyState
              icon={<UsersRoundIcon size="lg" />}
              title="No matching team members"
              description="Invite a Team Admin or Reviewer, or clear your search and team filters."
              action={
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => openInvite({ role: "reviewer" })}
                >
                  {permissions.canInviteTeamAdmins
                    ? "Invite member"
                    : "Invite reviewer"}
                </Button>
              }
            />
          ) : (
            <Table<EmployerMember>
              embedded
              ariaLabel={`${companyName} team members`}
              minWidth="760px"
              data={filteredMembers}
              getRowKey={(m) => m.id}
              onRowClick={(m) => {
                const canEditTarget =
                  m.role !== "super-admin" &&
                  (permissions.canManageTeams || m.role === "reviewer");
                if (canEditTarget) openMemberAccess(m);
              }}
              columns={[
                {
                  key: "member",
                  header: "Member",
                  width: "210px",
                  render: (m) => (
                    <div className={s.memberCell}>
                      <Avatar
                        initials={m.initials}
                        size="sm"
                        variant={memberVariantById.get(m.id) ?? "brand"}
                      />
                      <span className={`${s.memberName} text-style-label-2`}>
                        {m.name}
                        {m.id === activeMember.id ? " (You)" : ""}
                        {m.status === "invited" && (
                          <>
                            {" "}
                            <Badge variant="warning" size="sm">
                              Invited
                            </Badge>
                          </>
                        )}
                      </span>
                    </div>
                  ),
                },
                {
                  key: "role",
                  header: "Role",
                  width: "130px",
                  render: (m) => (
                    <Badge variant={ROLE_BADGE_VARIANT[m.role]} size="md">
                      {EMPLOYER_ROLE_LABEL[m.role]}
                    </Badge>
                  ),
                },
                {
                  key: "access",
                  header: "Access",
                  render: (m) => {
                    if (m.role === "super-admin") {
                      return (
                        <span className="text-style-label-2">
                          All company roles ({jobs.length})
                        </span>
                      );
                    }
                    if (m.role === "team-admin") {
                      const teamJobs = jobs.filter(
                        (j) => j.teamId && m.teamIds.includes(j.teamId)
                      );
                      const roleNames = teamJobs.map((j) => j.role).join(", ");
                      return teamJobs.length > 0 ? (
                        <span
                          className={`${s.memberName} text-style-label-2`}
                          title={roleNames}
                        >
                          {roleNames}
                        </span>
                      ) : (
                        <span className={`${s.memberSub} text-style-label-3`}>
                          No team roles
                        </span>
                      );
                    }
                    const assignedJobs = jobs.filter((j) =>
                      j.reviewerIds?.includes(m.id)
                    );
                    const roleNames = assignedJobs.map((j) => j.role).join(", ");
                    return assignedJobs.length > 0 ? (
                      <span
                        className={`${s.memberName} text-style-label-2`}
                        title={roleNames}
                      >
                        {roleNames}
                      </span>
                    ) : (
                      <span className={`${s.memberSub} text-style-label-3`}>
                        No roles assigned
                      </span>
                    );
                  },
                },
                {
                  key: "toReview",
                  header: "To review",
                  width: "100px",
                  numeric: true,
                  render: (m) => {
                    const accessibleJobIds = new Set(
                      m.role === "super-admin"
                        ? jobs.map((j) => j.id)
                        : m.role === "team-admin"
                          ? jobs
                              .filter((j) => j.teamId && m.teamIds.includes(j.teamId))
                              .map((j) => j.id)
                          : jobs
                              .filter((j) => j.reviewerIds?.includes(m.id))
                              .map((j) => j.id)
                    );
                    const pendingCount = candidates.filter(
                      (c) =>
                        accessibleJobIds.has(c.jobId) &&
                        (c.status === "employer-review" || c.status === "under-review")
                    ).length;
                    return (
                      <span
                        className={
                          pendingCount > 0
                            ? `${s.memberName} text-style-label-2`
                            : `${s.memberSub} text-style-label-2`
                        }
                      >
                        {pendingCount}
                      </span>
                    );
                  },
                },
                {
                  key: "shortlisted",
                  header: "Shortlisted",
                  width: "108px",
                  numeric: true,
                  render: (m) => {
                    const count = candidates.filter(
                      (c) => c.shortlistedByName === m.name
                    ).length;
                    return (
                      <span
                        className={
                          count > 0
                            ? `${s.memberName} text-style-label-2`
                            : `${s.memberSub} text-style-label-2`
                        }
                      >
                        {count}
                      </span>
                    );
                  },
                },
                {
                  key: "actions",
                  header: "",
                  width: "64px",
                  align: "right",
                  render: (m) => {
                    const canEditTarget =
                      m.role !== "super-admin" &&
                      (permissions.canManageTeams || m.role === "reviewer");
                    const canRemoveTarget =
                      m.role !== "super-admin" &&
                      m.id !== activeMember.id &&
                      (permissions.canInviteTeamAdmins || m.role === "reviewer");

                    return (
                      <div
                        className={s.rowActions}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <IconButton
                          icon={<MoreVerticalIcon size="sm" />}
                          ariaLabel={`Actions for ${m.name}`}
                          size="sm"
                          active={openMenuId === m.id}
                          onClick={() =>
                            setOpenMenuId((prev) => (prev === m.id ? null : m.id))
                          }
                        />
                        <ActionMenu
                          open={openMenuId === m.id}
                          onOpenChange={(open) => setOpenMenuId(open ? m.id : null)}
                          ariaLabel={`Actions for ${m.name}`}
                          items={[
                            ...(canEditTarget
                              ? [
                                {
                                  id: "edit",
                                  label: "Edit access",
                                  icon: <ShieldCheckIcon size="sm" />,
                                  onSelect: () => openMemberAccess(m),
                                },
                              ]
                              : []),
                            ...(m.id !== activeMember.id
                              ? [
                                {
                                  id: "switch",
                                  label: "Preview as member",
                                  icon: <ArrowLeftRightIcon size="sm" />,
                                  onSelect: () => onSwitchMember(m.id),
                                },
                              ]
                              : []),
                            ...(canRemoveTarget
                              ? [
                                {
                                  id: "remove",
                                  label: "Remove member",
                                  icon: <BanIcon size="sm" />,
                                  variant: "danger" as const,
                                  dividerBefore: true,
                                  onSelect: () => {
                                    onRemoveMember(m.id);
                                    toast.info(`${m.name} removed`);
                                  },
                                },
                              ]
                              : []),
                          ]}
                        />
                      </div>
                    );
                  },
                },
              ]}
            />
          )}
        </div>
      </div>

      {inviteContext && (
        <div className={s.drawerBackdrop} onClick={() => setInviteContext(null)}>
          <div className={s.drawerPanel} onClick={(e) => e.stopPropagation()}>
            <InviteMemberDrawer
              companyName={companyName}
              permissions={permissions}
              teams={teams}
              jobs={jobs}
              defaultTeamId={inviteContext.teamId}
              defaultRole={inviteContext.role}
              onClose={() => setInviteContext(null)}
              onInvite={(input) => {
                onInviteMember(input);
                toast.success(`Invitation sent to ${input.name}`, {
                  description: `${EMPLOYER_ROLE_LABEL[input.role]} · Use "Switch member" in the sidebar to preview their view.`,
                });
                setInviteContext(null);
              }}
            />
          </div>
        </div>
      )}

      {teamEditorTarget && (
        <div className={s.drawerBackdrop} onClick={() => setTeamEditorTarget(null)}>
          <div className={s.drawerPanel} onClick={(e) => e.stopPropagation()}>
            <TeamEditorDrawer
              editingTeam={teamEditorTarget === "new" ? null : teamEditorTarget}
              members={members}
              onClose={() => setTeamEditorTarget(null)}
              onSave={(input, existingId) => {
                let targetTeamId = existingId;
                if (existingId) {
                  onUpdateTeam(existingId, {
                    name: input.name,
                    description: input.description,
                  });
                  toast.success("Team updated");
                } else {
                  const created = onCreateTeam({
                    name: input.name,
                    description: input.description,
                  });
                  targetTeamId = created?.id;
                  toast.success(`Team "${input.name}" created`);
                }
                if (targetTeamId) {
                  const selectedSet = new Set([
                    ...input.teamAdminIds,
                    ...input.reviewerIds,
                  ]);
                  for (const m of members) {
                    if (m.role === "super-admin") continue;
                    const hadTeam = m.teamIds.includes(targetTeamId);
                    const shouldHaveTeam = selectedSet.has(m.id);
                    if (hadTeam !== shouldHaveTeam) {
                      const nextTeamIds = shouldHaveTeam
                        ? [...m.teamIds, targetTeamId]
                        : m.teamIds.filter((id) => id !== targetTeamId);
                      onUpdateMemberAssignments({
                        memberId: m.id,
                        teamIds: nextTeamIds,
                      });
                    }
                  }
                }
                setTeamEditorTarget(null);
              }}
            />
          </div>
        </div>
      )}

      {accessTarget && (
        <div className={s.drawerBackdrop} onClick={() => setAccessTarget(null)}>
          <div className={s.drawerPanel} onClick={(e) => e.stopPropagation()}>
            <MemberAccessDrawer
              member={accessTarget}
              permissions={permissions}
              teams={teams}
              jobs={jobs}
              onClose={() => setAccessTarget(null)}
              onSave={(input) => {
                onUpdateMemberAssignments(input);
                toast.success(`Access updated for ${accessTarget.name}`);
                setAccessTarget(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployerTeam;
