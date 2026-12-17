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
  onSelectTeam?: (team: EmployerTeam) => void;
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
  onSelectTeam,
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
    const ROLE_ORDER: Record<EmployerRole, number> = {
      "super-admin": 0,
      "team-admin": 1,
      reviewer: 2,
    };
    return members
      .filter((m) => {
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
      })
      .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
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
        title="Teams & Members"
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
              onRowClick={(team) => onSelectTeam?.(team)}
              columns={[
                {
                  key: "team",
                  header: "Team",
                  width: "240px",
                  render: (team) => (
                    <span className={`${s.memberName} text-style-label-2`}>
                      {team.name}
                    </span>
                  ),
                },
                {
                  key: "members",
                  header: "Members",
                  width: "260px",
                  render: (team) => {
                    const adminCount = members.filter(
                      (m) => m.role === "team-admin" && m.teamIds.includes(team.id)
                    ).length;
                    const reviewerCount = members.filter(
                      (m) => m.role === "reviewer" && m.teamIds.includes(team.id)
                    ).length;
                    if (adminCount === 0 && reviewerCount === 0) {
                      return (
                        <span className={`${s.memberSub} text-style-label-2`}>—</span>
                      );
                    }
                    return (
                      <div className={s.tagsWrap}>
                        {adminCount > 0 && (
                          <Badge
                            variant={ROLE_BADGE_VARIANT["team-admin"]}
                            size="md"
                            count={adminCount}
                          >
                            {adminCount === 1 ? "Team Admin" : "Team Admins"}
                          </Badge>
                        )}
                        {reviewerCount > 0 && (
                          <Badge
                            variant={ROLE_BADGE_VARIANT.reviewer}
                            size="md"
                            count={reviewerCount}
                          >
                            {reviewerCount === 1 ? "Reviewer" : "Reviewers"}
                          </Badge>
                        )}
                      </div>
                    );
                  },
                },
                {
                  key: "roles",
                  header: "Active roles",
                  render: (team) => {
                    const teamActiveJobs = jobs.filter(
                      (j) => j.teamId === team.id && j.status === "active"
                    );
                    if (teamActiveJobs.length === 0) {
                      return (
                        <span className={`${s.memberSub} text-style-label-2`}>—</span>
                      );
                    }
                    const roleNames = teamActiveJobs.map((j) => j.role).join(", ");
                    return (
                      <span
                        className={`${s.memberName} ${s.cellTruncate} text-style-label-2`}
                        title={roleNames}
                      >
                        {roleNames}
                      </span>
                    );
                  },
                },
                {
                  key: "toReview",
                  header: "To review",
                  width: "148px",
                  render: (team) => {
                    const teamJobs = jobs.filter((j) => j.teamId === team.id);
                    const teamJobIds = new Set(teamJobs.map((j) => j.id));
                    const pendingCount = candidates.filter(
                      (c) =>
                        teamJobIds.has(c.jobId) &&
                        (c.status === "employer-review" || c.status === "under-review")
                    ).length;
                    if (pendingCount > 0) {
                      return (
                        <Badge variant="brand" size="md" count={pendingCount}>
                          Needs review
                        </Badge>
                      );
                    }
                    return teamJobs.length > 0 ? (
                      <Badge variant="neutral" size="md">
                        All reviewed
                      </Badge>
                    ) : (
                      <span className={`${s.memberSub} text-style-label-2`}>—</span>
                    );
                  },
                },
                {
                  key: "pipeline",
                  header: "Pipeline",
                  width: "148px",
                  render: (team) => {
                    const teamJobIds = new Set(
                      jobs.filter((j) => j.teamId === team.id).map((j) => j.id)
                    );
                    const inPipelineCount = candidates.filter(
                      (c) =>
                        teamJobIds.has(c.jobId) &&
                        (c.status === "shortlisted" ||
                          c.status === "interview" ||
                          c.status === "offered")
                    ).length;
                    return inPipelineCount > 0 ? (
                      <Badge variant="info" size="md" count={inPipelineCount}>
                        In pipeline
                      </Badge>
                    ) : (
                      <span className={`${s.memberSub} text-style-label-2`}>—</span>
                    );
                  },
                },
                {
                  key: "actions",
                  header: "",
                  width: "56px",
                  align: "right",
                  render: (team) => {
                    const menuKey = `team:${team.id}`;
                    const isMenuOpen = openMenuId === menuKey;
                    const menuItems = [
                      ...(permissions.canAssignReviewers
                        ? [
                          {
                            id: "invite",
                            label: permissions.canInviteTeamAdmins
                              ? "Invite member"
                              : "Invite reviewer",
                            icon: <PlusIcon size="sm" />,
                            onSelect: () =>
                              openInvite({
                                teamId: team.id,
                                role: permissions.canInviteTeamAdmins
                                  ? "team-admin"
                                  : "reviewer",
                              }),
                          },
                        ]
                        : []),
                      {
                        id: "edit",
                        label: "Edit team",
                        icon: <EditIcon size="sm" />,
                        onSelect: () => openTeamEditor(team),
                      },
                    ];

                    return (
                      <div
                        className={s.rowActions}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <IconButton
                          icon={<MoreVerticalIcon size="sm" />}
                          ariaLabel={`Actions for ${team.name}`}
                          size="sm"
                          active={isMenuOpen}
                          aria-expanded={isMenuOpen}
                          onClick={() =>
                            setOpenMenuId(isMenuOpen ? null : menuKey)
                          }
                        />
                        <ActionMenu
                          open={isMenuOpen}
                          onOpenChange={(open) => {
                            if (!open && isMenuOpen) setOpenMenuId(null);
                          }}
                          ariaLabel={`Actions for ${team.name}`}
                          items={menuItems}
                        />
                      </div>
                    );
                  },
                },
              ]}
            />
          </div>
        )}

        <div className={s.surfaceCard}>
          <div className={s.ledgerToolbar}>
            <h2 className={s.sectionTitle}>Members</h2>
            <div className={s.ledgerRightControls}>
              <Dropdown
                variant="filter"
                size="sm"
                label="All access"
                options={[
                  { value: "all", label: "All access" },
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
              ariaLabel={`${companyName} members`}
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
                  width: "230px",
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
                  header: "Access",
                  width: "130px",
                  render: (m) => (
                    <Badge variant={ROLE_BADGE_VARIANT[m.role]} size="md">
                      {EMPLOYER_ROLE_LABEL[m.role]}
                    </Badge>
                  ),
                },
                {
                  key: "scope",
                  header: "Assigned teams",
                  width: "340px",
                  render: (m) => {
                    if (m.role === "super-admin") {
                      return <span className="text-style-label-2">All teams</span>;
                    }
                    const memberTeamNames = teams
                      .filter((t) => m.teamIds.includes(t.id))
                      .map((t) => t.name)
                      .join(", ");
                    return memberTeamNames ? (
                      <span
                        className={`${s.memberName} ${s.cellTruncate} text-style-label-2`}
                        title={memberTeamNames}
                      >
                        {memberTeamNames}
                      </span>
                    ) : (
                      <span className={`${s.memberSub} text-style-label-2`}>—</span>
                    );
                  },
                },
                {
                  key: "assignedRoles",
                  header: "Assigned roles",
                  render: (m) => {
                    if (m.role === "super-admin") {
                      const activeCount = jobs.filter((j) => j.status === "active").length;
                      return (
                        <Badge variant="neutral" size="md" count={activeCount}>
                          All active
                        </Badge>
                      );
                    }
                    if (m.role === "team-admin") {
                      const teamActiveJobs = jobs.filter(
                        (j) => j.status === "active" && j.teamId && m.teamIds.includes(j.teamId)
                      );
                      const roleNames = teamActiveJobs.map((j) => j.role).join(", ");
                      return teamActiveJobs.length > 0 ? (
                        <span title={roleNames}>
                          <Badge variant="neutral" size="md" count={teamActiveJobs.length}>
                            All in team
                          </Badge>
                        </span>
                      ) : (
                        <span className={`${s.memberSub} text-style-label-2`}>—</span>
                      );
                    }
                    const assignedJobs = jobs.filter((j) =>
                      j.reviewerIds?.includes(m.id)
                    );
                    const jobNames = assignedJobs.map((j) => j.role).join(", ");
                    return assignedJobs.length > 0 ? (
                      <span
                        className={`${s.memberName} ${s.cellTruncate} text-style-label-2`}
                        title={jobNames}
                      >
                        {jobNames}
                      </span>
                    ) : (
                      <span className={`${s.memberSub} text-style-label-2`}>—</span>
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
