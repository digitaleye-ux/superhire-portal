import { useMemo, useState } from "react";
import { InternalEscalations } from "@/components/internal/InternalEscalations/InternalEscalations";
import { InternalEmployerDrawer } from "@/components/internal/InternalEmployers/InternalEmployerDrawer";
import { InternalEmployers } from "@/components/internal/InternalEmployers/InternalEmployers";
import { InternalFinance } from "@/components/internal/InternalFinance/InternalFinance";
import { InternalOverview } from "@/components/internal/InternalOverview/InternalOverview";
import { InternalRecruiters } from "@/components/internal/InternalRecruiters/InternalRecruiters";
import { InternalRoles } from "@/components/internal/InternalRoles/InternalRoles";
import { InternalTeamAndAudit } from "@/components/internal/InternalTeamAndAudit/InternalTeamAndAudit";
import { InternalCandidateDrawer } from "@/components/internal/InternalVettingAndCandidates/InternalCandidateDrawer";
import { InternalVettingAndCandidates } from "@/components/internal/InternalVettingAndCandidates/InternalVettingAndCandidates";
import { getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import { Modal } from "@/components/shared/Modal";
import {
  AlertTriangleIcon,
  ArrowLeftRightIcon,
  BriefcaseBusinessIcon,
  Building2Icon,
  HandCoinsIcon,
  LayoutGridIcon,
  ReceiptTextIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
  XIcon,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  SideNavbar,
  type NavEntry,
  type SideNavbarUpdateItem,
} from "@/components/shared/SideNavbar";
import logo from "@/components/shared/SideNavbar/assets/logo.svg";
import avatar from "@/components/shared/SideNavbar/assets/avatar-sample.png";
import { Textarea } from "@/components/shared/Textarea";
import { toast } from "@/components/shared/Toast";
import {
  adminCreateJobForEmployer,
  getInternalPermissions,
  INTERNAL_ROLE_LABEL,
  markAllNotificationsRead,
  markNotificationRead,
  selectEmployerAccounts,
  switchActiveInternalMember,
  useActiveInternalMember,
  useMarketplaceStore,
  type EarningModel,
} from "@/store";
import sharedStyles from "@/components/internal/internalShared.module.css";
import s from "./InternalShellPreview.module.css";

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  overview: {
    title: "Internal Operations",
    subtitle: "SuperHire command center connecting Recruiters and Employers",
  },
  vetting: {
    title: "Vetting & Candidates",
    subtitle: "Double-vetting workstation and global candidate pipeline",
  },
  employers: {
    title: "Employers",
    subtitle: "Plans, interview credits, teams, roles, and GST billing across companies",
  },
  roles: {
    title: "Roles",
    subtitle: "Cross-marketplace role operations, Priority slots, and overrides",
  },
  recruiters: {
    title: "Recruiters",
    subtitle: "Recruiter network, KYC verification, quality, and submissions",
  },
  escalations: {
    title: "Escalations",
    subtitle: "Triage disputes, stalled reviews, retention checks, and plan exceptions",
  },
  finance: {
    title: "Finance",
    subtitle: "Employer GST invoices and recruiter commission payouts",
  },
  audit: {
    title: "Internal Team & Audit",
    subtitle: "Staff access roles, double-vetting controls, and admin audit trail",
  },
};

export function InternalShellPreview() {
  const store = useMarketplaceStore();
  const activeAdmin = useActiveInternalMember();
  const permissions = useMemo(
    () => getInternalPermissions(activeAdmin),
    [activeAdmin]
  );

  const [active, setActive] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const tab = new URLSearchParams(window.location.search).get("tab");
      if (tab && tab in PAGE_META) return tab;
    }
    return "overview";
  });

  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(null);
  const [selectedEmployerCompany, setSelectedEmployerCompany] = useState<string | null>(null);
  const [selectedEscalationId, setSelectedEscalationId] = useState<string | null>(null);
  const [personaOpen, setPersonaOpen] = useState(false);

  const [postRoleCompany, setPostRoleCompany] = useState<string | null>(null);
  const [roleTitle, setRoleTitle] = useState("");
  const [roleLocation, setRoleLocation] = useState("Bengaluru");
  const [roleMinLpa, setRoleMinLpa] = useState("30");
  const [roleMaxLpa, setRoleMaxLpa] = useState("45");
  const [roleModel, setRoleModel] = useState<EarningModel>("shortlist");
  const [roleMustHaves, setRoleMustHaves] = useState("");

  const employerAccounts = useMemo(() => selectEmployerAccounts(store), [store]);

  const navItems: NavEntry[] = [
    { id: "overview", label: "Overview", icon: LayoutGridIcon },
    { id: "vetting", label: "Vetting", icon: ShieldCheckIcon },
    { id: "employers", label: "Employers", icon: Building2Icon },
    { id: "roles", label: "Roles", icon: BriefcaseBusinessIcon },
    { id: "recruiters", label: "Recruiters", icon: UsersRoundIcon },
    { id: "escalations", label: "Escalations", icon: AlertTriangleIcon },
    { id: "finance", label: "Finance", icon: ReceiptTextIcon },
  ];

  const footerItems: NavEntry[] = [
    { id: "audit", label: "Team", icon: SettingsIcon },
  ];

  const updates: SideNavbarUpdateItem[] = useMemo(
    () =>
      store.notifications
        .filter((n) => n.portal === "internal")
        .slice(0, 12)
        .map((n) => ({
          id: n.id,
          title: n.title,
          description: n.description,
          time: n.time,
          unread: n.unread,
          avatarInitials: n.avatarInitials,
          avatarVariant: n.avatarInitials ? getAvatarVariant(n.avatarInitials) : undefined,
          onClick: () => {
            markNotificationRead(n.id);
            if (n.candidateId) {
              setSelectedCandidateId(n.candidateId);
            } else {
              setActive("vetting");
            }
          },
        })),
    [store.notifications]
  );

  const selectedCandidate = useMemo(
    () => store.candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [store.candidates, selectedCandidateId]
  );
  const selectedCandidateJob = useMemo(
    () =>
      selectedCandidate
        ? store.jobs.find((j) => j.id === selectedCandidate.jobId)
        : undefined,
    [store.jobs, selectedCandidate]
  );
  const selectedEmployerAccount = useMemo(
    () =>
      selectedEmployerCompany
        ? employerAccounts.find(
            (a) => a.company.toLowerCase() === selectedEmployerCompany.toLowerCase()
          ) ?? null
        : null,
    [employerAccounts, selectedEmployerCompany]
  );

  const meta = PAGE_META[active] ?? PAGE_META.overview;

  const handleNavSelect = (id: string) => {
    setActive(id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", id);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleCreateProxyRole = () => {
    if (!postRoleCompany || !roleTitle.trim()) {
      toast.error("Enter a role title");
      return;
    }
    const minInr = Math.max(5, Number(roleMinLpa) || 20) * 100000;
    const maxInr = Math.max(minInr, (Number(roleMaxLpa) || 35) * 100000);
    const created = adminCreateJobForEmployer(postRoleCompany, {
      role: roleTitle,
      jobType: "Full-time",
      mode: "Hybrid",
      locations: [roleLocation.trim() || "Bengaluru"],
      pkgMin: minInr,
      pkgMax: maxInr,
      experience: "4–8 yrs",
      noticePeriod: "30 days",
      openings: 2,
      earningModel: roleModel,
      commissionAmount: roleModel === "shortlist" ? 2500 : Math.round(maxInr * 0.0133),
      priority: false,
      skills: ["TypeScript", "System Design", "Product Thinking"],
      aboutRole: `Role posted by SuperHire Internal Ops on behalf of ${postRoleCompany}.`,
      responsibilities: ["Own end-to-end engineering delivery", "Partner with product & design"],
      requirements: ["Strong production experience in target stack"],
      mustHaves: roleMustHaves
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      niceToHave: [],
      compensationAndBenefits: ["Competitive base + equity"],
    });
    if (created) {
      toast.success(`Posted "${created.role}" for ${postRoleCompany}`);
      setPostRoleCompany(null);
      setRoleTitle("");
      setRoleMustHaves("");
    }
  };

  return (
    <div className={s.shell}>
      <SideNavbar
        logo={logo}
        logoLabel="SuperHire Internal"
        onLogoClick={() => handleNavSelect("overview")}
        items={navItems}
        footerItems={footerItems}
        activeId={active}
        onSelect={handleNavSelect}
        updates={{
          label: "Alerts",
          items: updates,
          onMarkAllRead: () => markAllNotificationsRead("internal"),
        }}
        user={{
          avatarUrl: avatar,
          name: activeAdmin.name,
          email: `${activeAdmin.email} · ${INTERNAL_ROLE_LABEL[activeAdmin.role]}`,
          menuItems: [
            {
              id: "switch-admin",
              label: "Switch internal role",
              icon: ArrowLeftRightIcon,
              onClick: () => setPersonaOpen(true),
            },
            {
              id: "open-employer",
              label: "Open Employer Portal",
              icon: Building2Icon,
              onClick: () => window.location.assign("/employer"),
            },
            {
              id: "open-recruiter",
              label: "Open Recruiter Portal",
              icon: HandCoinsIcon,
              onClick: () => window.location.assign("/recruiter"),
            },
            {
              id: "audit",
              label: "Team & Audit Log",
              icon: SettingsIcon,
              onClick: () => handleNavSelect("audit"),
            },
          ],
        }}
      />

      <main className={s.main}>
        <PageHeader
          title={meta.title}
          actions={
            <Badge variant="brand" size="sm">
              Internal · {INTERNAL_ROLE_LABEL[activeAdmin.role]}
            </Badge>
          }
        />

        {active === "vetting" ? (
          <div className={s.splitBody}>
            <div className={s.leftCol}>
              <InternalVettingAndCandidates
                store={store}
                selectedCandidateId={selectedCandidateId}
                onSelectCandidate={(id) => setSelectedCandidateId(id)}
              />
            </div>
            {selectedCandidate && (
              <div className={s.detailCol}>
                <InternalCandidateDrawer
                  store={store}
                  candidate={selectedCandidate}
                  job={selectedCandidateJob}
                  canVet={permissions.canVetCandidates}
                  canProxy={permissions.canProxyCandidates}
                  inline
                  onClose={() => setSelectedCandidateId(null)}
                />
              </div>
            )}
          </div>
        ) : (
        <div className={s.content}>
          {active === "overview" && (
            <InternalOverview
              store={store}
              onNavigate={handleNavSelect}
              onOpenCandidate={(id) => setSelectedCandidateId(id)}
              onOpenEscalation={(id) => {
                setActive("escalations");
                setSelectedEscalationId(id);
              }}
            />
          )}

          {active === "employers" && (
            <InternalEmployers
              store={store}
              canManageEmployers={permissions.canManageEmployers}
              onSelectEmployer={(co) => setSelectedEmployerCompany(co)}
            />
          )}

          {active === "roles" && (
            <InternalRoles
              store={store}
              canManageRoles={permissions.canManageRoles}
              onPostRole={() => setPostRoleCompany(employerAccounts[0]?.company ?? "Google")}
              onOpenEmployer={(co) => setSelectedEmployerCompany(co)}
              onViewCandidates={() => handleNavSelect("vetting")}
            />
          )}

          {active === "recruiters" && (
            <InternalRecruiters
              store={store}
              canManageRecruiters={permissions.canManageRecruiters}
              onOpenCandidate={(id) => setSelectedCandidateId(id)}
            />
          )}

          {active === "escalations" && (
            <InternalEscalations
              store={store}
              canResolve={permissions.canResolveEscalations}
              selectedEscalationId={selectedEscalationId}
              onSelectEscalation={setSelectedEscalationId}
              onOpenCandidate={(id) => setSelectedCandidateId(id)}
              onOpenEmployer={(co) => setSelectedEmployerCompany(co)}
            />
          )}

          {active === "finance" && (
            <InternalFinance
              store={store}
              canManageFinance={permissions.canManageFinance}
            />
          )}

          {active === "audit" && <InternalTeamAndAudit store={store} />}
        </div>
        )}
      </main>

      {selectedCandidate && active !== "vetting" && (
        <InternalCandidateDrawer
          store={store}
          candidate={selectedCandidate}
          job={selectedCandidateJob}
          canVet={permissions.canVetCandidates}
          canProxy={permissions.canProxyCandidates}
          onClose={() => setSelectedCandidateId(null)}
        />
      )}

      {selectedEmployerAccount && (
        <InternalEmployerDrawer
          store={store}
          account={selectedEmployerAccount}
          canManageEmployers={permissions.canManageEmployers}
          canManagePlans={permissions.canManagePlansAndCredits}
          canManageRoles={permissions.canManageRoles}
          onClose={() => setSelectedEmployerCompany(null)}
          onOpenRolePost={(co) => {
            setSelectedEmployerCompany(null);
            setPostRoleCompany(co);
          }}
        />
      )}

      <Drawer.Overlay
        open={Boolean(postRoleCompany)}
        onClose={() => setPostRoleCompany(null)}
        ariaLabel="Post role on behalf of employer"
        className={sharedStyles.drawerStandard}
      >
        {postRoleCompany && (
          <Drawer elevated>
            <Drawer.Header>
              <div className={sharedStyles.rowBetween}>
                <h2 className={`${sharedStyles.primaryText} text-style-heading-3`}>
                  Post role for employer
                </h2>
                <IconButton
                  icon={<XIcon size="sm" />}
                  variant="ghost"
                  size="sm"
                  ariaLabel="Close"
                  onClick={() => setPostRoleCompany(null)}
                />
              </div>
            </Drawer.Header>
            <Drawer.Body>
              <div className={sharedStyles.stackMd}>
                <Dropdown
                  label="Employer"
                  variant="form"
                  multiple={false}
                  singleShowsValue
                  fullWidth
                  selected={[postRoleCompany]}
                  onChange={(next) => setPostRoleCompany(next[0] ?? postRoleCompany)}
                  options={employerAccounts.map((a) => ({
                    value: a.company,
                    label: a.company,
                  }))}
                />
                <Input
                  label="Role title"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="e.g. Senior Backend Engineer"
                />
                <Input
                  label="Location"
                  value={roleLocation}
                  onChange={(e) => setRoleLocation(e.target.value)}
                />
                <div className={sharedStyles.formGrid}>
                  <Input
                    label="Min CTC (LPA)"
                    type="number"
                    value={roleMinLpa}
                    onChange={(e) => setRoleMinLpa(e.target.value)}
                  />
                  <Input
                    label="Max CTC (LPA)"
                    type="number"
                    value={roleMaxLpa}
                    onChange={(e) => setRoleMaxLpa(e.target.value)}
                  />
                </div>
                <Dropdown
                  label="Recruiter payout model"
                  variant="form"
                  multiple={false}
                  singleShowsValue
                  fullWidth
                  selected={[roleModel]}
                  onChange={(next) => setRoleModel((next[0] ?? "shortlist") as EarningModel)}
                  options={[
                    { value: "shortlist", label: "Pay per shortlist" },
                    { value: "closure", label: "Pay per closure (1.33%)" },
                  ]}
                />
                <Textarea
                  label="Must-have checklist (one per line)"
                  value={roleMustHaves}
                  onChange={(e) => setRoleMustHaves(e.target.value)}
                  placeholder={"5+ years in Go or Java\nNotice period <= 30 days"}
                />
              </div>
            </Drawer.Body>
            <Drawer.Footer>
              <div className={sharedStyles.rowBetween}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPostRoleCompany(null)}
                >
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={handleCreateProxyRole}>
                  Publish role
                </Button>
              </div>
            </Drawer.Footer>
          </Drawer>
        )}
      </Drawer.Overlay>

      <Modal
        open={personaOpen}
        onClose={() => setPersonaOpen(false)}
        size="sm"
        ariaLabel="Switch internal role"
      >
        <Modal.Header>
          <div className={sharedStyles.rowBetween}>
            <h2 className={`${sharedStyles.primaryText} text-style-heading-3`}>
              Switch internal role
            </h2>
            <IconButton
              icon={<XIcon size="sm" />}
              variant="ghost"
              size="sm"
              ariaLabel="Close"
              onClick={() => setPersonaOpen(false)}
            />
          </div>
        </Modal.Header>
        <Modal.Body>
          <div className={sharedStyles.stackSm}>
            {(store.internalTeamMembers ?? []).map((m) => (
              <Button
                key={m.id}
                variant={m.id === activeAdmin.id ? "primary" : "secondary"}
                size="md"
                className={sharedStyles.fullWidthBtn}
                onClick={() => {
                  switchActiveInternalMember(m.id);
                  toast(`Switched to ${m.name} (${INTERNAL_ROLE_LABEL[m.role]})`);
                  setPersonaOpen(false);
                }}
              >
                {m.name} · {INTERNAL_ROLE_LABEL[m.role]}
              </Button>
            ))}
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}
