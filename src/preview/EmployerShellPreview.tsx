import { useEffect, useMemo, useRef, useState } from "react";
import { EmployerBilling } from "@/components/employer/EmployerBilling";
import { EmployerCandidateCard } from "@/components/shared/EmployerCandidateCard";
import { EmployerCandidateDetail } from "@/components/employer/EmployerCandidateDetail";
import { EmployerDashboard } from "@/components/employer/EmployerDashboard";
import { EmployerJobCard } from "@/components/shared/EmployerJobCard";
import { EmployerJobDetail } from "@/components/employer/EmployerJobDetail";
import { EmployerSettings } from "@/components/employer/EmployerSettings";
import {
  EmployerTeam,
  InviteMemberDrawer,
  MemberAccessDrawer,
  TeamEditorDrawer,
} from "@/components/employer/EmployerTeam";
import { PostJobDrawer } from "@/components/employer/PostJobDrawer";
import type { CandidateStatus } from "@/components/shared/CandidateCard";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import {
  ArrowLeftRightIcon,
  BriefcaseBusinessIcon,
  CookieIcon,
  HandCoinsIcon,
  LayoutGridIcon,
  LogOutIcon,
  MailIcon,
  ReceiptTextIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
  XIcon,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { PageHeader } from "@/components/shared/PageHeader";
import { SideNavbar, type NavEntry, type SideNavbarUpdateItem } from "@/components/shared/SideNavbar";
import logo from "@/components/shared/SideNavbar/assets/logo.svg";
import { toast } from "@/components/shared/Toast";
import {
  addPrivateNote,
  confirmCandidateRetention,
  createEmployerJob,
  createEmployerTeam,
  deletePrivateNote,
  EMPLOYER_ROLE_LABEL,
  getEmployerPermissions,
  inviteEmployerMember,
  logoUrl,
  markAllNotificationsRead,
  markNotificationRead,
  removeEmployerMember,
  selectEmployerBilling,
  selectScopedEmployerCandidates,
  selectScopedEmployerJobs,
  selectVisibleEmployerMembers,
  selectVisibleEmployerTeams,
  setEmployerJobStatus,
  setJobReviewers,
  setJobTeamAdmins,
  switchActiveEmployerMember,
  transitionCandidateStage,
  updateEmployerCompanyProfile,
  updateEmployerJob,
  updateEmployerMemberAssignments,
  updateEmployerSettings,
  updateEmployerSubscriptionPlan,
  updateEmployerTeam,
  updatePrivateNote,
  useActiveEmployerMember,
  useMarketplaceStore,
  type CreateJobInput,
  type EmployerMember,
  type EmployerRole,
  type EmployerTeam as EmployerTeamType,
  type MarketplaceJob,
} from "@/store";
import s from "./EmployerShellPreview.module.css";

const ROLE_SORT_OPTIONS = [
  { value: "updated", label: "Recently updated" },
  { value: "priority", label: "Priority first" },
  { value: "needs-review", label: "Most to review" },
  { value: "newest", label: "Newest" },
];

const CANDIDATE_SORT_OPTIONS = [
  { value: "needs-review", label: "Needs review first" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name (A–Z)" },
];

const STAGE_FILTER_OPTIONS = [
  { value: "employer-review", label: "Needs review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offered", label: "Offer" },
  { value: "joined", label: "Joined" },
  { value: "on-hold", label: "On hold" },
  { value: "dropped", label: "Dropped" },
  { value: "rejected", label: "Rejected" },
];

export function EmployerShellPreview() {
  const store = useMarketplaceStore();
  const activeMember = useActiveEmployerMember();
  const permissions = useMemo(
    () => getEmployerPermissions(activeMember),
    [activeMember]
  );
  const companyName = store.activeEmployerCompany;
  const companyProfile = store.companyProfiles[companyName];
  const visibleTeams = useMemo(
    () => selectVisibleEmployerTeams(store, activeMember),
    [store, activeMember]
  );
  const visibleMembers = useMemo(
    () => selectVisibleEmployerMembers(store, activeMember),
    [store, activeMember]
  );
  const allCompanyMembers = useMemo(
    () =>
      store.employerMembers.filter(
        (m) => m.company.toLowerCase() === companyName.toLowerCase()
      ),
    [store.employerMembers, companyName]
  );
  const teamNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const t of store.employerTeams) {
      map[t.id] = t.name;
    }
    return map;
  }, [store.employerTeams]);

  const jobs = useMemo(
    () => selectScopedEmployerJobs(store, activeMember),
    [store, activeMember]
  );
  const vettedCandidates = useMemo(
    () => selectScopedEmployerCandidates(store, activeMember),
    [store, activeMember]
  );
  const billing = useMemo(
    () => selectEmployerBilling(store, companyName),
    [store, companyName]
  );

  const employerNavItems: NavEntry[] = useMemo(
    () => [
      { id: "dashboard", label: "Overview", icon: LayoutGridIcon },
      { id: "roles", label: "Roles", icon: BriefcaseBusinessIcon },
      { id: "candidates", label: "Candidates", icon: UsersRoundIcon },
      ...(permissions.canAccessTeamDirectory
        ? [{ id: "team", label: "Team", icon: ShieldCheckIcon }]
        : []),
      ...(permissions.canViewBillingAndSpend
        ? [{ id: "billing", label: "Billing", icon: ReceiptTextIcon }]
        : []),
    ],
    [permissions.canAccessTeamDirectory, permissions.canViewBillingAndSpend]
  );

  const [active, setActive] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const tab = new URLSearchParams(window.location.search).get("tab");
      if (
        tab === "dashboard" ||
        tab === "roles" ||
        tab === "candidates" ||
        tab === "team" ||
        tab === "billing" ||
        tab === "settings"
      ) {
        return tab;
      }
    }
    return "dashboard";
  });

  useEffect(() => {
    if (active === "billing" && !permissions.canViewBillingAndSpend) {
      setActive("dashboard");
    } else if (active === "team" && !permissions.canAccessTeamDirectory) {
      setActive("dashboard");
    }
  }, [active, permissions.canViewBillingAndSpend, permissions.canAccessTeamDirectory]);

  const [roleStatusFilter, setRoleStatusFilter] = useState<string>("all");
  const [roleTeamFilter, setRoleTeamFilter] = useState<string[]>([]);
  const [roleSort, setRoleSort] = useState<string>("updated");
  const [roleQuery, setRoleQuery] = useState("");
  const [selectedJobId, setSelectedJobId] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const raw = new URLSearchParams(window.location.search).get("job");
      if (raw) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
    }
    return null;
  });
  const [isPostingRole, setIsPostingRole] = useState(false);
  const [editingJob, setEditingJob] = useState<MarketplaceJob | null>(null);

  const [candQuery, setCandQuery] = useState("");
  const [candStageFilter, setCandStageFilter] = useState<string[]>([]);
  const [candTeamFilter, setCandTeamFilter] = useState<string[]>([]);
  const [candJobFilter, setCandJobFilter] = useState<string[]>([]);
  const [candSort, setCandSort] = useState<string>("needs-review");
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const raw = new URLSearchParams(window.location.search).get("candidate");
      if (raw) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
    }
    return null;
  });
  const [pendingRejectRequest, setPendingRejectRequest] = useState<{
    candidateId: number;
    key: number;
  } | null>(null);
  const [teamInviteContext, setTeamInviteContext] = useState<{
    teamId?: string;
    role?: Extract<EmployerRole, "team-admin" | "reviewer">;
  } | null>(null);
  const [teamEditorTarget, setTeamEditorTarget] = useState<
    EmployerTeamType | "new" | null
  >(null);
  const [memberAccessTarget, setMemberAccessTarget] =
    useState<EmployerMember | null>(null);
  const [personaOpen, setPersonaOpen] = useState(false);

  const closeTeamDrawers = () => {
    setTeamInviteContext(null);
    setTeamEditorTarget(null);
    setMemberAccessTarget(null);
  };

  const handleNavSelect = (id: string) => {
    setActive(id);
    setSelectedJobId(null);
    setSelectedCandidateId(null);
    setIsPostingRole(false);
    setEditingJob(null);
    closeTeamDrawers();
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (!url.pathname.toLowerCase().startsWith("/employer")) {
        url.pathname = "/employer";
      }
      url.searchParams.delete("portal");
      url.searchParams.set("tab", id);
      window.history.replaceState({}, "", url.toString());
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("job");
    url.searchParams.delete("candidate");
    if (active === "roles" && selectedJobId !== null) {
      url.searchParams.set("job", String(selectedJobId));
    } else if (active === "candidates" && selectedCandidateId !== null) {
      url.searchParams.set("candidate", String(selectedCandidateId));
    }
    window.history.replaceState({}, "", url.toString());
  }, [active, selectedJobId, selectedCandidateId]);

  useEffect(() => {
    if (selectedJobId === null && selectedCandidateId === null) return;
    const rafId = window.requestAnimationFrame(() => {
      const el = document.querySelector(`.${s.cardSelected}`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedJobId, selectedCandidateId, active]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedJobId(null);
        setSelectedCandidateId(null);
        setIsPostingRole(false);
        setEditingJob(null);
        closeTeamDrawers();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visibleJobs = jobs
    .filter((j) => {
      if (roleStatusFilter !== "all" && j.status !== roleStatusFilter) return false;
      if (roleTeamFilter.length > 0 && (!j.teamId || !roleTeamFilter.includes(j.teamId))) {
        return false;
      }
      if (roleQuery.trim()) {
        const q = roleQuery.toLowerCase();
        const teamLabel = j.teamId ? (teamNameById[j.teamId] ?? "").toLowerCase() : "";
        return (
          j.role.toLowerCase().includes(q) ||
          teamLabel.includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.mode.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (roleSort === "priority") {
        const aPrio = a.badge === "priority" && a.status === "active" ? 0 : 1;
        const bPrio = b.badge === "priority" && b.status === "active" ? 0 : 1;
        if (aPrio !== bPrio) return aPrio - bPrio;
      } else if (roleSort === "needs-review") {
        const aRev = vettedCandidates.filter(
          (c) =>
            c.jobId === a.id &&
            (c.status === "employer-review" || c.status === "under-review")
        ).length;
        const bRev = vettedCandidates.filter(
          (c) =>
            c.jobId === b.id &&
            (c.status === "employer-review" || c.status === "under-review")
        ).length;
        if (aRev !== bRev) return bRev - aRev;
      } else if (roleSort === "newest") {
        const cmp = b.createdAtIso.localeCompare(a.createdAtIso);
        if (cmp !== 0) return cmp;
        return b.id - a.id;
      }
      return b.updatedAtIso.localeCompare(a.updatedAtIso);
    });

  const baseVisibleCandidates = vettedCandidates
    .filter((c) => {
      if (candStageFilter.length > 0) {
        const match = candStageFilter.some((st) => {
          if (st === "employer-review" && (c.status === "employer-review" || c.status === "under-review")) {
            return true;
          }
          return c.status === st;
        });
        if (!match) return false;
      }
      if (candTeamFilter.length > 0) {
        const job = jobs.find((j) => j.id === c.jobId);
        if (!job?.teamId || !candTeamFilter.includes(job.teamId)) return false;
      }
      if (candJobFilter.length > 0 && !candJobFilter.includes(String(c.jobId))) {
        return false;
      }
      if (candQuery.trim()) {
        const q = candQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.role.toLowerCase().includes(q) ||
          c.topSkills.some((sk) => sk.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (candSort === "needs-review") {
        const aRev =
          a.status === "employer-review" || a.status === "under-review" ? 0 : 1;
        const bRev =
          b.status === "employer-review" || b.status === "under-review" ? 0 : 1;
        if (aRev !== bRev) return aRev - bRev;
      } else if (candSort === "name") {
        return a.name.localeCompare(b.name);
      }
      return b.id - a.id;
    });

  const frozenOrderRef = useRef<number[] | null>(null);
  const frozenFilterKeyRef = useRef<string>("");
  const candFilterKey = `${candSort}|${candQuery}|${candTeamFilter.join(",")}|${candJobFilter.join(",")}|${candStageFilter.join(",")}`;

  const visibleCandidates = useMemo(() => {
    if (active !== "candidates" || selectedCandidateId === null) {
      frozenOrderRef.current = null;
      frozenFilterKeyRef.current = candFilterKey;
      return baseVisibleCandidates;
    }

    if (
      frozenOrderRef.current === null ||
      frozenFilterKeyRef.current !== candFilterKey
    ) {
      frozenOrderRef.current = baseVisibleCandidates.map((c) => c.id);
      frozenFilterKeyRef.current = candFilterKey;
      return baseVisibleCandidates;
    }

    const orderIndex = new Map<number, number>();
    frozenOrderRef.current.forEach((id, idx) => orderIndex.set(id, idx));

    return [...baseVisibleCandidates].sort((a, b) => {
      const aIdx = orderIndex.get(a.id);
      const bIdx = orderIndex.get(b.id);
      if (aIdx !== undefined && bIdx !== undefined) return aIdx - bIdx;
      if (aIdx !== undefined) return -1;
      if (bIdx !== undefined) return 1;
      return 0;
    });
  }, [active, selectedCandidateId, candFilterKey, baseVisibleCandidates]);

  const selectedJob =
    active === "roles" && selectedJobId !== null
      ? jobs.find((j) => j.id === selectedJobId) ?? null
      : null;

  const selectedCandidate =
    active === "candidates" && selectedCandidateId !== null
      ? vettedCandidates.find((c) => c.id === selectedCandidateId) ?? null
      : null;

  const isRoleDrawerOpen =
    active === "roles" && (isPostingRole || editingJob !== null || selectedJob !== null);
  const isCandidateDrawerOpen = active === "candidates" && selectedCandidate !== null;
  const isTeamDrawerOpen =
    active === "team" &&
    (teamInviteContext !== null ||
      teamEditorTarget !== null ||
      memberAccessTarget !== null);
  const isSplit = isRoleDrawerOpen || isCandidateDrawerOpen || isTeamDrawerOpen;

  const scopedCandidateIds = new Set(vettedCandidates.map((c) => c.id));
  const scopedJobIds = new Set(jobs.map((j) => j.id));

  const employerUpdates: SideNavbarUpdateItem[] = store.notifications
    .filter((n) => {
      if (n.portal !== "employer") return false;
      if (n.kind === "billing" && !permissions.canViewBillingAndSpend) return false;
      if (n.candidateId && !scopedCandidateIds.has(n.candidateId)) return false;
      if (n.jobId && !scopedJobIds.has(n.jobId)) return false;
      return true;
    })
    .map((n) => ({
      id: n.id,
      title: n.title,
      description: n.description,
      time: n.time,
      unread: n.unread,
      initials: n.avatarInitials,
      avatarVariant: n.avatarInitials ? getAvatarVariant(n.title) : undefined,
      avatarUrl: n.avatarUrl,
      icon: n.kind === "billing" ? HandCoinsIcon : BriefcaseBusinessIcon,
      iconTone: n.kind === "billing" ? "success" : "brand",
      onClick: () => {
        markNotificationRead(n.id);
        if (n.candidateId) {
          setActive("candidates");
          setSelectedCandidateId(n.candidateId);
        } else if (n.kind === "billing") {
          handleNavSelect("billing");
        }
      },
    }));

  const openPostRoleDrawer = () => {
    if (!permissions.canManageJobs) return;
    setActive("roles");
    setSelectedJobId(null);
    setEditingJob(null);
    setIsPostingRole(true);
  };

  const handleSwitchMember = (memberId: string) => {
    const target = allCompanyMembers.find((m) => m.id === memberId);
    switchActiveEmployerMember(memberId);
    setSelectedJobId(null);
    setSelectedCandidateId(null);
    setIsPostingRole(false);
    setEditingJob(null);
    closeTeamDrawers();
    setRoleTeamFilter([]);
    setCandTeamFilter([]);
    setCandQuery("");
    closeTeamDrawers();
    setPersonaOpen(false);
    if (target) {
      toast.info(`Switched to ${target.name}`, {
        description: `Viewing portal as ${EMPLOYER_ROLE_LABEL[target.role]}.`,
      });
    }
  };

  const handleSaveRole = (input: CreateJobInput, existingJobId?: number) => {
    if (existingJobId) {
      updateEmployerJob(existingJobId, input);
      toast.success("Role updated", {
        description: `${input.role} details have been updated.`,
      });
      setEditingJob(null);
      setSelectedJobId(existingJobId);
    } else {
      const created = createEmployerJob(input);
      toast.success("Role published to marketplace", {
        description: `${created.role} is now live for recruiters to claim.`,
      });
      setIsPostingRole(false);
      setSelectedJobId(created.id);
    }
  };

  return (
    <div className={s.shell}>
      <SideNavbar
        logo={logo}
        items={employerNavItems}
        activeId={active}
        onSelect={handleNavSelect}
        updates={{
          label: "Updates",
          items: employerUpdates,
          onMarkAllRead: () => markAllNotificationsRead("employer"),
        }}
        user={{
          avatarUrl: logoUrl(companyProfile?.website || "google.com"),
          name: activeMember.name,
          email: `${activeMember.email} · ${EMPLOYER_ROLE_LABEL[activeMember.role]}`,
          menuItems: [
            {
              id: "switch-member",
              label: "Switch member (Role demo)",
              icon: ArrowLeftRightIcon,
              onClick: () => setPersonaOpen(true),
            },
            {
              id: "switch-portal",
              label: "Switch to Recruiter Portal",
              icon: ArrowLeftRightIcon,
              onClick: () => {
                if (typeof window !== "undefined") {
                  window.location.assign("/recruiter");
                }
              },
            },
            {
              id: "switch-internal",
              label: "Switch to Internal Admin",
              icon: ShieldCheckIcon,
              onClick: () => {
                if (typeof window !== "undefined") {
                  window.location.assign("/internal");
                }
              },
            },
            {
              id: "support",
              label: "Help & support",
              icon: MailIcon,
              onClick: () =>
                toast.info("Employer Support", {
                  description: "SuperHire Account Manager: support@superhire.ai",
                }),
            },
            {
              id: "privacy",
              label: "Privacy and cookies",
              icon: CookieIcon,
              onClick: () => toast("Privacy and cookies"),
            },
            {
              id: "settings",
              label: permissions.canManageCompanySettings
                ? "Company & Settings"
                : "Account & Alerts",
              icon: SettingsIcon,
              onClick: () => handleNavSelect("settings"),
            },
            {
              id: "sign-out",
              label: "Sign out",
              icon: LogOutIcon,
              tone: "danger",
              onClick: () => toast("Signed out"),
            },
          ],
        }}
      />

      <main className={`${s.content} ${isSplit ? s.contentSplit : ""}`}>
        <div className={s.leftCol}>
          {active === "dashboard" && (
            <EmployerDashboard
              companyName={companyName}
              contactName={activeMember.name}
              activeMember={activeMember}
              permissions={permissions}
              teamNameById={teamNameById}
              jobs={jobs}
              vettedCandidates={vettedCandidates}
              subscription={store.employerSubscription}
              billingSummary={billing}
              billingProfile={store.employerBillingProfile}
              onPostRole={openPostRoleDrawer}
              onSelectRole={(jobId) => {
                setActive("roles");
                setSelectedJobId(jobId);
              }}
              onSelectCandidate={(candidateId) => {
                setActive("candidates");
                setSelectedCandidateId(candidateId);
              }}
              onNavigateToCandidates={(statuses?: CandidateStatus[], jobId?: number) => {
                setCandStageFilter(statuses ?? []);
                setCandJobFilter(jobId ? [String(jobId)] : []);
                setCandQuery("");
                setActive("candidates");
                setSelectedCandidateId(null);
              }}
              onNavigateToRoles={() => handleNavSelect("roles")}
              onNavigateToBilling={() => handleNavSelect("billing")}
            />
          )}

          {active === "roles" && (
            <>
              <PageHeader
                title={
                  permissions.role === "reviewer"
                    ? "Assigned Roles"
                    : "Your roles"
                }
                search={{
                  placeholder: "Search roles by title or team",
                  value: roleQuery,
                  onChange: setRoleQuery,
                }}
                actions={
                  permissions.canManageJobs ? (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={openPostRoleDrawer}
                    >
                      Post a role
                    </Button>
                  ) : undefined
                }
              />

              <div className={s.toolbar}>
                <div className={s.toolbarFilters}>
                  <Dropdown
                    variant="filter"
                    size="sm"
                    label="Status"
                    options={[
                      { value: "all", label: "All statuses" },
                      { value: "active", label: "Active" },
                      { value: "paused", label: "Paused" },
                      { value: "closed", label: "Closed" },
                    ]}
                    selected={[roleStatusFilter]}
                    multiple={false}
                    singleShowsValue
                    allowDeselect
                    defaultValue="all"
                    onChange={(vals) => setRoleStatusFilter(vals[0] || "all")}
                  />
                  {visibleTeams.length > 1 && (
                    <Dropdown
                      variant="filter"
                      size="sm"
                      label="Team"
                      options={visibleTeams.map((t) => ({
                        value: t.id,
                        label: t.name,
                      }))}
                      selected={roleTeamFilter}
                      multiple
                      onChange={setRoleTeamFilter}
                    />
                  )}
                </div>
                <Dropdown
                  variant="filter"
                  size="sm"
                  align="right"
                  label="Recently updated"
                  options={ROLE_SORT_OPTIONS}
                  selected={[roleSort]}
                  multiple={false}
                  singleShowsValue
                  onChange={(vals) => vals[0] && setRoleSort(vals[0])}
                />
              </div>

              <div className={s.body}>
                {visibleJobs.length === 0 ? (
                  <div className={s.emptyState}>
                    <h3 className={`${s.emptyTitle} text-style-heading-4`}>
                      {permissions.role === "reviewer" && jobs.length === 0
                        ? "No roles assigned to you yet"
                        : "No roles match your filters"}
                    </h3>
                    <p className={`${s.emptyBody} text-style-body-2`}>
                      {permissions.role === "reviewer"
                        ? "Your Team Admin can assign you to roles in your team so you can review and shortlist candidates."
                        : `Post a new role or clear filters to see all ${companyName} openings.`}
                    </p>
                    {permissions.canManageJobs && (
                      <Button variant="primary" size="md" onClick={openPostRoleDrawer}>
                        Post a role
                      </Button>
                    )}
                  </div>
                ) : (
                  <section className={`${s.cards} ${isSplit ? s.cardsColumn : ""}`}>
                    {visibleJobs.map((job) => {
                      const jobCands = vettedCandidates.filter((c) => c.jobId === job.id);
                      const needsRev = jobCands.filter(
                        (c) => c.status === "employer-review" || c.status === "under-review"
                      ).length;
                      const activePipe = jobCands.filter(
                        (c) =>
                          c.status === "shortlisted" ||
                          c.status === "interview" ||
                          c.status === "offered"
                      ).length;

                      return (
                        <EmployerJobCard
                          key={job.id}
                          className={selectedJobId === job.id ? s.cardSelected : undefined}
                          job={job}
                          teamName={job.teamId ? teamNameById[job.teamId] : undefined}
                          canManageJob={permissions.canManageJobs}
                          needsReviewCount={needsRev}
                          activePipelineCount={activePipe}
                          onSelect={() => {
                            setIsPostingRole(false);
                            setEditingJob(null);
                            setSelectedJobId(job.id);
                          }}
                          onViewCandidates={() => {
                            setCandJobFilter([String(job.id)]);
                            setCandQuery("");
                            setCandStageFilter([]);
                            setActive("candidates");
                            setSelectedCandidateId(null);
                          }}
                          onEdit={() => {
                            setIsPostingRole(false);
                            setSelectedJobId(null);
                            setEditingJob(job);
                          }}
                          onTogglePause={() => {
                            const nextStatus = job.status === "paused" ? "active" : "paused";
                            const res = setEmployerJobStatus(job.id, nextStatus);
                            if (!res.ok) {
                              toast.error(res.error ?? "Unable to update role status");
                              return;
                            }
                            toast.info(
                              nextStatus === "paused" ? "Role paused" : "Role resumed",
                              {
                                description: `${job.role} is ${
                                  nextStatus === "paused" ? "now paused" : "active again"
                                }.`,
                              }
                            );
                          }}
                          onCloseRole={() => {
                            const previousStatus = job.status;
                            setEmployerJobStatus(job.id, "closed");
                            toast.error("Role closed", {
                              description: `${job.role} removed from active recruiter Explore.`,
                              action: {
                                label: "Undo",
                                onClick: () => {
                                  setEmployerJobStatus(job.id, previousStatus);
                                  toast.success("Role restored", {
                                    description: `${job.role} is ${previousStatus} again.`,
                                  });
                                },
                              },
                            });
                          }}
                          onReopenRole={() => {
                            const res = setEmployerJobStatus(job.id, "active");
                            if (!res.ok) {
                              toast.error(res.error ?? "Unable to reopen role");
                              return;
                            }
                            toast.success("Role reopened", {
                              description: `${job.role} is now live for recruiters.`,
                            });
                          }}
                        />
                      );
                    })}
                  </section>
                )}
              </div>
            </>
          )}

          {active === "candidates" && (
            <>
              <PageHeader
                title="Your candidates"
                search={{
                  placeholder: "Search by candidate, role, or skill",
                  value: candQuery,
                  onChange: setCandQuery,
                }}
              />

              <div className={s.toolbar}>
                <div className={s.toolbarFilters}>
                  <Dropdown
                    variant="filter"
                    size="sm"
                    label="Status"
                    options={STAGE_FILTER_OPTIONS}
                    selected={candStageFilter}
                    multiple
                    onChange={setCandStageFilter}
                  />
                  {visibleTeams.length > 1 && (
                    <Dropdown
                      variant="filter"
                      size="sm"
                      label="Team"
                      options={visibleTeams.map((t) => ({
                        value: t.id,
                        label: t.name,
                      }))}
                      selected={candTeamFilter}
                      multiple
                      onChange={setCandTeamFilter}
                    />
                  )}
                  {jobs.length > 1 && (
                    <Dropdown
                      variant="filter"
                      size="sm"
                      label="Role"
                      options={jobs.map((j) => ({
                        value: String(j.id),
                        label: j.role,
                      }))}
                      selected={candJobFilter}
                      multiple
                      onChange={setCandJobFilter}
                    />
                  )}
                  {(candStageFilter.length > 0 ||
                    candTeamFilter.length > 0 ||
                    candJobFilter.length > 0 ||
                    candQuery) && (
                    <Button
                      variant="tertiary"
                      size="sm"
                      onClick={() => {
                        setCandStageFilter([]);
                        setCandTeamFilter([]);
                        setCandJobFilter([]);
                        setCandQuery("");
                      }}
                    >
                      Clear filters
                    </Button>
                  )}
                </div>
                <Dropdown
                  variant="filter"
                  size="sm"
                  align="right"
                  label="Needs review first"
                  options={CANDIDATE_SORT_OPTIONS}
                  selected={[candSort]}
                  multiple={false}
                  singleShowsValue
                  onChange={(vals) => vals[0] && setCandSort(vals[0])}
                />
              </div>

              <div className={s.body}>
                {visibleCandidates.length === 0 ? (
                  <div className={s.emptyState}>
                    <h3 className={`${s.emptyTitle} text-style-heading-4`}>
                      No vetted candidates match
                    </h3>
                    <p className={`${s.emptyBody} text-style-body-2`}>
                      Candidates appear here only after passing SuperHire Admin vetting.
                    </p>
                  </div>
                ) : (
                  <section className={`${s.cards} ${isSplit ? s.cardsColumn : ""}`}>
                    {visibleCandidates.map((c) => (
                      <EmployerCandidateCard
                        key={c.id}
                        className={selectedCandidateId === c.id ? s.cardSelected : undefined}
                        candidate={c}
                        canViewFeeAmounts={permissions.canViewFeeAmounts}
                        canAdvancePostShortlist={permissions.canAdvancePostShortlist}
                        onSelect={() => setSelectedCandidateId(c.id)}
                        onViewResume={() =>
                          toast.info(`Resume: ${c.name}`, {
                            description: `Viewing ${c.resumeName}`,
                          })
                        }
                        onQuickShortlist={() => {
                          transitionCandidateStage({
                            candidateId: c.id,
                            nextStatus: "shortlisted",
                          });
                          toast.success(`${c.name} shortlisted`, {
                            description: `Moved ${c.name} to the shortlisted stage.`,
                          });
                        }}
                        onQuickHold={() => {
                          transitionCandidateStage({
                            candidateId: c.id,
                            nextStatus: "on-hold",
                          });
                          toast.info(`${c.name} placed on hold`);
                        }}
                        onQuickReject={() => {
                          setSelectedCandidateId(c.id);
                          setPendingRejectRequest({
                            candidateId: c.id,
                            key: Date.now(),
                          });
                        }}
                      />
                    ))}
                  </section>
                )}
              </div>
            </>
          )}

          {active === "team" && permissions.canAccessTeamDirectory && (
            <EmployerTeam
              companyName={companyName}
              activeMember={activeMember}
              permissions={permissions}
              teams={visibleTeams}
              members={visibleMembers}
              jobs={jobs}
              candidates={vettedCandidates}
              onInviteMember={(input) => {
                inviteEmployerMember(input);
              }}
              onUpdateMemberAssignments={(input) => {
                updateEmployerMemberAssignments(input);
              }}
              onRemoveMember={(memberId) => {
                removeEmployerMember(memberId);
              }}
              onCreateTeam={(input) => createEmployerTeam(input)}
              onUpdateTeam={(teamId, input) => {
                updateEmployerTeam(teamId, input);
              }}
              onSwitchMember={handleSwitchMember}
              onOpenInvite={(ctx) => {
                setTeamEditorTarget(null);
                setMemberAccessTarget(null);
                setTeamInviteContext(ctx);
              }}
              onOpenTeamEditor={(target) => {
                setTeamInviteContext(null);
                setMemberAccessTarget(null);
                setTeamEditorTarget(target);
              }}
              onOpenMemberAccess={(member) => {
                setTeamInviteContext(null);
                setTeamEditorTarget(null);
                setMemberAccessTarget(member);
              }}
              onSelectTeam={(team) => {
                setRoleTeamFilter([team.id]);
                setRoleStatusFilter("active");
                setRoleQuery("");
                setActive("roles");
                setSelectedJobId(null);
              }}
            />
          )}

          {active === "billing" && permissions.canViewBillingAndSpend && (
            <EmployerBilling
              companyName={companyName}
              subscription={store.employerSubscription}
              activeRolesCount={jobs.filter((j) => j.status === "active").length}
              priorityRolesCount={
                jobs.filter((j) => j.status === "active" && j.badge === "priority")
                  .length
              }
              billingProfile={store.employerBillingProfile}
              billables={billing.billables}
              invoices={billing.invoices}
              totalBilledSpend={billing.totalBilledSpend}
              paidSpend={billing.paidSpend}
              unbilledAccruals={billing.unbilledAccruals}
              inRetentionAmount={billing.inRetentionAmount}
              inRetentionCount={billing.inRetentionCount}
              shortlistSpend={billing.shortlistSpend}
              closureSpend={billing.closureSpend}
              onSelectCandidate={(candidateId) => {
                setActive("candidates");
                setSelectedCandidateId(candidateId);
              }}
              onChangePlan={(planId) => {
                updateEmployerSubscriptionPlan(planId);
                toast.success("Subscription plan updated", {
                  description: `Switched ${companyName} to ${planId}.`,
                });
              }}
              onOpenSettings={() => handleNavSelect("settings")}
            />
          )}

          {active === "settings" && companyProfile && (
            <EmployerSettings
              companyName={companyName}
              activeMember={activeMember}
              permissions={permissions}
              teamNameById={teamNameById}
              companyProfile={companyProfile}
              billingProfile={store.employerBillingProfile}
              notificationSettings={store.employerNotificationSettings}
              contact={store.activeEmployerContact}
              onSaveCompanyProfile={updateEmployerCompanyProfile}
              onSaveSettings={updateEmployerSettings}
            />
          )}
        </div>

        {isSplit && (
          <div
            className={`${s.detailCol} ${
              active === "team" && (teamEditorTarget || teamInviteContext)
                ? s.detailColCompact
                : ""
            }`}
          >
            {active === "roles" && (isPostingRole || editingJob) && permissions.canManageJobs && (
              <PostJobDrawer
                key={editingJob?.id ?? "new"}
                companyName={companyName}
                editingJob={editingJob}
                teams={visibleTeams}
                teamAdmins={allCompanyMembers.filter((m) => m.role === "team-admin")}
                reviewers={allCompanyMembers.filter((m) => m.role === "reviewer")}
                canAssignTeamAdmins={permissions.canManageTeams}
                canCreateTeam={permissions.canManageTeams}
                canInviteTeamAdmins={permissions.canInviteTeamAdmins}
                onCreateTeam={(input) => createEmployerTeam(input)}
                onInviteMember={(input) => inviteEmployerMember(input)}
                subscription={store.employerSubscription}
                activeJobsCount={
                  store.jobs.filter(
                    (j) =>
                      j.company.toLowerCase() === companyName.toLowerCase() &&
                      j.status === "active"
                  ).length
                }
                activePriorityJobsCount={
                  store.jobs.filter(
                    (j) =>
                      j.company.toLowerCase() === companyName.toLowerCase() &&
                      j.status === "active" &&
                      j.badge === "priority"
                  ).length
                }
                onClose={() => {
                  setIsPostingRole(false);
                  setEditingJob(null);
                }}
                onSave={handleSaveRole}
              />
            )}

            {active === "roles" && !isPostingRole && !editingJob && selectedJob && (
              <EmployerJobDetail
                job={selectedJob}
                teamName={selectedJob.teamId ? teamNameById[selectedJob.teamId] : undefined}
                teamAdmins={allCompanyMembers.filter(
                  (m) => m.role === "team-admin"
                )}
                teamReviewers={allCompanyMembers.filter(
                  (m) => m.role === "reviewer"
                )}
                canManageJob={permissions.canManageJobs}
                canAssignReviewers={permissions.canAssignReviewers}
                canViewFeeAmounts={permissions.canViewFeeAmounts}
                needsReviewCount={
                  vettedCandidates.filter(
                    (c) =>
                      c.jobId === selectedJob.id &&
                      (c.status === "employer-review" || c.status === "under-review")
                  ).length
                }
                interviewingCount={
                  vettedCandidates.filter(
                    (c) =>
                      c.jobId === selectedJob.id && c.status === "interview"
                  ).length
                }
                offeredCount={
                  vettedCandidates.filter(
                    (c) => c.jobId === selectedJob.id && c.status === "offered"
                  ).length
                }
                onClose={() => setSelectedJobId(null)}
                onEdit={() => {
                  setEditingJob(selectedJob);
                  setSelectedJobId(null);
                }}
                onTogglePause={() => {
                  const next = selectedJob.status === "paused" ? "active" : "paused";
                  const res = setEmployerJobStatus(selectedJob.id, next);
                  if (!res.ok) {
                    toast.error(res.error ?? "Unable to update role status");
                    return;
                  }
                  toast.info(next === "paused" ? "Role paused" : "Role resumed");
                }}
                onCloseRole={() => {
                  const previousStatus = selectedJob.status;
                  setEmployerJobStatus(selectedJob.id, "closed");
                  toast.error("Role closed", {
                    description: `${selectedJob.role} removed from active recruiter Explore.`,
                    action: {
                      label: "Undo",
                      onClick: () => {
                        setEmployerJobStatus(selectedJob.id, previousStatus);
                        toast.success("Role restored", {
                          description: `${selectedJob.role} is ${previousStatus} again.`,
                        });
                      },
                    },
                  });
                }}
                onReopenRole={() => {
                  const res = setEmployerJobStatus(selectedJob.id, "active");
                  if (!res.ok) {
                    toast.error(res.error ?? "Unable to reopen role");
                    return;
                  }
                  toast.success("Role reopened", {
                    description: `${selectedJob.role} is now live for recruiters.`,
                  });
                }}
                onUpdateTeamAdmins={(teamAdminIds) => {
                  setJobTeamAdmins(selectedJob.id, teamAdminIds);
                  toast.success("Team admins updated", {
                    description: `${teamAdminIds.length} team admin(s) assigned to ${selectedJob.role}.`,
                  });
                }}
                onUpdateReviewers={(reviewerIds) => {
                  setJobReviewers(selectedJob.id, reviewerIds);
                  toast.success("Reviewers updated", {
                    description: `${reviewerIds.length} reviewer(s) assigned to ${selectedJob.role}.`,
                  });
                }}
                onViewCandidates={() => {
                  setCandJobFilter([String(selectedJob.id)]);
                  setCandQuery("");
                  setCandStageFilter([]);
                  setActive("candidates");
                  setSelectedCandidateId(null);
                }}
              />
            )}

            {active === "candidates" && selectedCandidate && (
              <EmployerCandidateDetail
                candidate={selectedCandidate}
                canAdvancePostShortlist={permissions.canAdvancePostShortlist}
                initialRejectRequest={pendingRejectRequest}
                canViewFeeAmounts={permissions.canViewFeeAmounts}
                onClose={() => {
                  setSelectedCandidateId(null);
                  setPendingRejectRequest(null);
                }}
                onTransitionStage={(nextStatus, note, interviewRound, finalCtcLpa) => {
                  const previousStatus = selectedCandidate.status;
                  const existingRounds =
                    selectedCandidate.stages
                      .find((st) => st.key === "interview")
                      ?.roundUpdates?.map((r) => r.round) ?? [];
                  const isEditingRound = Boolean(
                    interviewRound &&
                      previousStatus === "interview" &&
                      (interviewRound <= (selectedCandidate.interviewRound ?? 0) ||
                        existingRounds.includes(interviewRound))
                  );
                  const ok = transitionCandidateStage({
                    candidateId: selectedCandidate.id,
                    nextStatus,
                    note,
                    interviewRound,
                    finalCtcLpa,
                  });
                  if (!ok) {
                    toast.error("Action not permitted", {
                      description: "Your current role cannot perform this stage transition.",
                    });
                    return;
                  }
                  if (nextStatus === "rejected") {
                    toast.error(`${selectedCandidate.name} rejected`, {
                      description: `${selectedCandidate.role}`,
                      action: {
                        label: "Undo",
                        onClick: () => {
                          transitionCandidateStage({
                            candidateId: selectedCandidate.id,
                            nextStatus: previousStatus,
                          });
                        },
                      },
                    });
                    return;
                  }
                  if (isEditingRound && interviewRound) {
                    toast.success(`Interview · Round ${interviewRound} updated`, {
                      description: `Updated Round ${interviewRound} notes for ${selectedCandidate.name}.`,
                    });
                    return;
                  }
                  toast.success(
                    interviewRound
                      ? `Moved to Interview · Round ${interviewRound}`
                      : "Candidate stage updated",
                    {
                      description: interviewRound
                        ? `${selectedCandidate.name} advanced to Round ${interviewRound}.`
                        : `${selectedCandidate.name} moved to ${nextStatus}.`,
                    }
                  );
                }}
                onConfirmRetention={() => {
                  const ok = confirmCandidateRetention(selectedCandidate.id);
                  if (!ok) {
                    toast.error("Action not permitted", {
                      description: "Only a Team Admin or Super Admin can verify retention.",
                    });
                    return;
                  }
                  toast.success("30-day retention verified", {
                    description: `Closure fee (${selectedCandidate.commission}) finalized for ${selectedCandidate.name}.`,
                  });
                }}
                onAddNote={(text) => addPrivateNote(selectedCandidate.id, "employer", text)}
                onUpdateNote={(noteId, text) =>
                  updatePrivateNote(selectedCandidate.id, "employer", noteId, text)
                }
                onDeleteNote={(noteId) =>
                  deletePrivateNote(selectedCandidate.id, "employer", noteId)
                }
              />
            )}

            {active === "team" && teamInviteContext && (
              <InviteMemberDrawer
                companyName={companyName}
                permissions={permissions}
                teams={visibleTeams}
                jobs={jobs}
                defaultTeamId={teamInviteContext.teamId}
                defaultRole={teamInviteContext.role}
                onClose={() => setTeamInviteContext(null)}
                onInvite={(input) => {
                  inviteEmployerMember(input);
                  toast.success(`Invitation sent to ${input.name}`, {
                    description: `${EMPLOYER_ROLE_LABEL[input.role]} · Use "Switch member" in the sidebar to preview their view.`,
                  });
                  setTeamInviteContext(null);
                }}
              />
            )}

            {active === "team" && teamEditorTarget && (
              <TeamEditorDrawer
                key={teamEditorTarget === "new" ? "new" : teamEditorTarget.id}
                editingTeam={teamEditorTarget === "new" ? null : teamEditorTarget}
                members={visibleMembers}
                onClose={() => setTeamEditorTarget(null)}
                onSave={(input, existingId) => {
                  let targetTeamId = existingId;
                  if (existingId) {
                    updateEmployerTeam(existingId, {
                      name: input.name,
                      description: input.description,
                    });
                    toast.success("Team updated");
                  } else {
                    const created = createEmployerTeam({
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
                    for (const m of visibleMembers) {
                      if (m.role === "super-admin") continue;
                      const hadTeam = m.teamIds.includes(targetTeamId);
                      const shouldHaveTeam = selectedSet.has(m.id);
                      if (hadTeam !== shouldHaveTeam) {
                        const nextTeamIds = shouldHaveTeam
                          ? [...m.teamIds, targetTeamId]
                          : m.teamIds.filter((id) => id !== targetTeamId);
                        updateEmployerMemberAssignments({
                          memberId: m.id,
                          teamIds: nextTeamIds,
                        });
                      }
                    }
                  }
                  setTeamEditorTarget(null);
                }}
              />
            )}

            {active === "team" && memberAccessTarget && (
              <MemberAccessDrawer
                key={memberAccessTarget.id}
                member={memberAccessTarget}
                permissions={permissions}
                teams={visibleTeams}
                jobs={jobs}
                onClose={() => setMemberAccessTarget(null)}
                onSave={(input) => {
                  updateEmployerMemberAssignments(input);
                  toast.success(`Access updated for ${memberAccessTarget.name}`);
                  setMemberAccessTarget(null);
                }}
              />
            )}
          </div>
        )}
      </main>
      <Drawer.Overlay
        open={personaOpen}
        onClose={() => setPersonaOpen(false)}
        ariaLabel="Switch employer member"
        className={s.personaDrawerWrap}
      >
            <Drawer aria-label="Switch employer member" elevated>
              <Drawer.Header>
                <div className={s.personaHeaderRow}>
                  <div className={s.personaTitleGroup}>
                    <h2 className={`${s.personaTitle} text-style-heading-3`}>
                      Switch Employer Member
                    </h2>
                    <p className={`${s.personaSubtitle} text-style-caption`}>
                      Preview {companyName} Portal as any Super Admin, Team Admin, or Reviewer.
                    </p>
                  </div>
                  <IconButton
                    ariaLabel="Close member switcher"
                    onClick={() => setPersonaOpen(false)}
                  >
                    <XIcon size="sm" />
                  </IconButton>
                </div>
              </Drawer.Header>

              <Drawer.Body>
                <div className={s.personaList}>
                  {(["super-admin", "team-admin", "reviewer"] as EmployerRole[]).map(
                    (roleKey) => {
                      const groupMembers = allCompanyMembers.filter(
                        (m) => m.role === roleKey
                      );
                      if (groupMembers.length === 0) return null;
                      return (
                        <div key={roleKey} className={s.personaGroup}>
                          <h3 className={`${s.personaGroupTitle} text-style-overline`}>
                            {EMPLOYER_ROLE_LABEL[roleKey]}
                          </h3>
                          {groupMembers.map((m) => {
                            const isCurrent = m.id === activeMember.id;
                            const teamSummary =
                              m.role === "super-admin"
                                ? "All teams"
                                : m.teamIds
                                    .map((tid) => teamNameById[tid])
                                    .filter(Boolean)
                                    .join(", ");
                            return (
                              <button
                                key={m.id}
                                type="button"
                                className={[
                                  s.personaItem,
                                  isCurrent ? s.personaItemActive : "",
                                ]
                                  .filter(Boolean)
                                  .join(" ")}
                                onClick={() => handleSwitchMember(m.id)}
                              >
                                <div className={s.personaItemLeft}>
                                  <Avatar
                                    initials={m.initials}
                                    size="sm"
                                    variant={getAvatarVariant(m.name)}
                                  />
                                  <div className={s.personaItemText}>
                                    <span className={`${s.personaItemName} text-style-body-2`}>
                                      {m.name}
                                    </span>
                                    <span className={`${s.personaItemMeta} text-style-caption`}>
                                      {m.title} · {teamSummary}
                                    </span>
                                  </div>
                                </div>
                                <Badge
                                  variant={
                                    isCurrent
                                      ? "brand"
                                      : m.status === "invited"
                                        ? "warning"
                                        : "neutral"
                                  }
                                  size="sm"
                                >
                                  {isCurrent
                                    ? "Active"
                                    : m.status === "invited"
                                      ? "Invited"
                                      : "Switch"}
                                </Badge>
                              </button>
                            );
                          })}
                        </div>
                      );
                    }
                  )}
                </div>
              </Drawer.Body>
            </Drawer>
      </Drawer.Overlay>
    </div>
  );
}

export default EmployerShellPreview;
