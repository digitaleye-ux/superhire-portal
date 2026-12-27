import { Fragment, useState } from "react";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { Divider } from "@/components/shared/Divider";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import { ArrowUpRightIcon, PlusIcon, XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Tab, TabList } from "@/components/shared/Tab";
import { Tag } from "@/components/shared/Tag";
import { toast } from "@/components/shared/Toast";
import {
  adminCreateEmployerTeam,
  adminInviteEmployerMember,
  adminSetJobStatus,
  adminToggleJobPriority,
  adminUpdateEmployerPlanAndCredits,
  EMPLOYER_ROLE_LABEL,
  EMPLOYER_SUBSCRIPTION_PLANS,
  getSubscriptionPlanConfig,
  logoUrl,
  switchActiveEmployerCompany,
  type EmployerAccountRecord,
  type EmployerRole,
  type EmployerSubscriptionPlanId,
  type MarketplaceState,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalEmployerDrawerProps {
  store: MarketplaceState;
  account: EmployerAccountRecord;
  canManageEmployers: boolean;
  canManagePlans: boolean;
  canManageRoles: boolean;
  onClose: () => void;
  onOpenRolePost: (company: string) => void;
}

const PLAN_OPTIONS: { value: EmployerSubscriptionPlanId; label: string }[] = [
  { value: "sprint-1m", label: "Sprint · 1 Month (5 credits)" },
  { value: "quarterly-3m", label: "Quarterly · 3 Months (15 credits)" },
  { value: "growth-6m", label: "Growth · 6 Months (30 credits)" },
  { value: "enterprise-1y", label: "Enterprise · 1 Year (75 credits)" },
];

const ROLE_OPTIONS: { value: EmployerRole; label: string }[] = [
  { value: "team-admin", label: "Team Admin" },
  { value: "reviewer", label: "Reviewer" },
  { value: "super-admin", label: "Super Admin" },
];

export function InternalEmployerDrawer({
  store,
  account,
  canManageEmployers,
  canManagePlans,
  canManageRoles,
  onClose,
  onOpenRolePost,
}: InternalEmployerDrawerProps) {
  const [tab, setTab] = useState<"plan" | "teams" | "roles" | "billing">("plan");
  const [planId, setPlanId] = useState<EmployerSubscriptionPlanId>(
    account.subscription.planId
  );
  const [bonusDelta, setBonusDelta] = useState("0");
  const [refundCredits, setRefundCredits] = useState("0");
  const [reason, setReason] = useState("");

  const [newTeamName, setNewTeamName] = useState("");
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState<EmployerRole>("reviewer");

  const planCfg = getSubscriptionPlanConfig(account.subscription);
  const companyTeams = store.employerTeams.filter(
    (t) => t.company.toLowerCase() === account.company.toLowerCase()
  );
  const companyMembers = store.employerMembers.filter(
    (m) => m.company.toLowerCase() === account.company.toLowerCase()
  );
  const companyJobs = store.jobs.filter(
    (j) => j.company.toLowerCase() === account.company.toLowerCase()
  );
  const domain =
    store.companyProfiles[account.company]?.website ||
    `${account.company.toLowerCase()}.com`;

  const creditPct =
    account.subscription.totalCredits > 0
      ? Math.round(
          (account.subscription.usedCredits / account.subscription.totalCredits) * 100
        )
      : 0;

  const handleSavePlan = () => {
    const ok = adminUpdateEmployerPlanAndCredits({
      company: account.company,
      planId,
      bonusCreditsDelta: Number(bonusDelta) || 0,
      refundCredits: Number(refundCredits) || 0,
      reason: reason.trim() || undefined,
    });
    if (!ok) {
      toast.error("Permission denied");
      return;
    }
    toast.success(`Updated ${account.company} plan & credits`, {
      description: `Synced to ${EMPLOYER_SUBSCRIPTION_PLANS[planId].name}.`,
    });
    setBonusDelta("0");
    setRefundCredits("0");
    setReason("");
  };

  const handleCreateTeam = () => {
    if (!newTeamName.trim()) return;
    adminCreateEmployerTeam(account.company, newTeamName, `${newTeamName} hiring group`);
    toast.success(`Created team "${newTeamName}" for ${account.company}`);
    setNewTeamName("");
  };

  const handleAddMember = () => {
    if (!memberName.trim() || !memberEmail.trim()) return;
    adminInviteEmployerMember({
      company: account.company,
      name: memberName,
      email: memberEmail,
      title: EMPLOYER_ROLE_LABEL[memberRole],
      role: memberRole,
      teamIds: companyTeams.slice(0, 1).map((t) => t.id),
    });
    toast.success(`Added ${memberName} to ${account.company}`);
    setMemberName("");
    setMemberEmail("");
  };

  return (
    <Drawer.Overlay
      open
      onClose={onClose}
      ariaLabel={`Manage ${account.company}`}
      className={s.drawerWide}
    >
      <Drawer elevated>
      <Drawer.Header>
        <div className={s.stackMd}>
          <div className={s.rowTop}>
            <div className={s.inlineRow}>
              <img src={logoUrl(domain)} alt="" className={s.companyLogo} />
              <div className={s.stackXs}>
                <div className={s.badgeRow}>
                  <h2 className={`${s.primaryText} text-style-heading-3`}>
                    {account.company}
                  </h2>
                  <Badge variant="brand" size="sm">
                    {planCfg.shortLabel}
                  </Badge>
                </div>
                <p className={`${s.secondaryText} text-style-caption`}>
                  Primary contact: {account.primaryContact.name} · {account.primaryContact.email}
                </p>
              </div>
            </div>
            <IconButton
              icon={<XIcon size="sm" />}
              variant="ghost"
              size="sm"
              ariaLabel="Close drawer"
              onClick={onClose}
            />
          </div>

          <TabList ariaLabel="Employer management tabs" className={s.tabBar}>
            <Tab label="Plan & credits" active={tab === "plan"} onClick={() => setTab("plan")} />
            <Tab
              label="Teams & members"
              count={companyMembers.length}
              active={tab === "teams"}
              onClick={() => setTab("teams")}
            />
            <Tab
              label="Roles"
              count={companyJobs.length}
              active={tab === "roles"}
              onClick={() => setTab("roles")}
            />
            <Tab label="Billing & GST" active={tab === "billing"} onClick={() => setTab("billing")} />
          </TabList>
        </div>
      </Drawer.Header>

      <Drawer.Body>
        <div className={s.stackLg}>
          {tab === "plan" && (
            <>
              <Card variant="subtle" padding="md">
                <Card.Header>
                  <div className={s.rowBetween}>
                    <span className={`${s.primaryText} text-style-label-2`}>
                      Interview credit balance
                    </span>
                    <span className={`${s.primaryText} text-style-label-2`}>
                      {account.subscription.usedCredits} / {account.subscription.totalCredits} used
                    </span>
                  </div>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackSm}>
                    <ProgressBar value={creditPct} max={100} />
                    <span className={`${s.secondaryText} text-style-caption`}>
                      Expires {account.subscription.expiresDateIso} · Active roles cap:{" "}
                      {planCfg.maxActiveJobs ?? "Unlimited"} · Priority slots: {planCfg.prioritySlots} ·
                      Bonus credits: {account.subscription.bonusCredits ?? 0}
                    </span>
                  </div>
                </Card.Body>
              </Card>

              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Admin plan & credit overrides
                  </span>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackMd}>
                    <Dropdown
                      label="Subscription tier"
                      variant="form"
                      multiple={false}
                      singleShowsValue
                      fullWidth
                      options={PLAN_OPTIONS}
                      selected={[planId]}
                      onChange={(next) =>
                        setPlanId(
                          (next[0] ?? account.subscription.planId) as EmployerSubscriptionPlanId
                        )
                      }
                      disabled={!canManagePlans}
                    />
                    <div className={s.formGrid}>
                      <Input
                        label="Add bonus credits (+/-)"
                        type="number"
                        value={bonusDelta}
                        onChange={(e) => setBonusDelta(e.target.value)}
                        disabled={!canManagePlans}
                      />
                      <Input
                        label="Refund used credits"
                        type="number"
                        min={0}
                        value={refundCredits}
                        onChange={(e) => setRefundCredits(e.target.value)}
                        disabled={!canManagePlans}
                      />
                    </div>
                    <Input
                      label="Audit reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g. Goodwill credit for R1 no-show dispute"
                      disabled={!canManagePlans}
                    />
                    <div>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!canManagePlans}
                        onClick={handleSavePlan}
                      >
                        Apply plan & credit changes
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </>
          )}

          {tab === "teams" && (
            <>
              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Teams ({companyTeams.length})
                  </span>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackMd}>
                    {companyTeams.length > 0 ? (
                      <div className={s.badgeRow}>
                        {companyTeams.map((t) => (
                          <Tag key={t.id} variant="neutral" size="sm">
                            {t.name}
                          </Tag>
                        ))}
                      </div>
                    ) : (
                      <span className={`${s.secondaryText} text-style-caption`}>
                        No teams configured yet.
                      </span>
                    )}
                    <div className={s.actionsGroup}>
                      <Input
                        placeholder="New team name..."
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        disabled={!canManageEmployers}
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        leadingIcon={<PlusIcon size="sm" />}
                        disabled={!canManageEmployers}
                        onClick={handleCreateTeam}
                      >
                        Add team
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>

              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Members ({companyMembers.length})
                  </span>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackMd}>
                    {companyMembers.map((m, idx) => (
                      <Fragment key={m.id}>
                        {idx > 0 && <Divider tone="subtle" />}
                        <div className={s.rowBetween}>
                          <div className={s.inlineRow}>
                            <Avatar
                              initials={m.initials}
                              size="sm"
                              variant={getAvatarVariant(m.name)}
                            />
                            <div className={s.stackXs}>
                              <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>
                                {m.name}
                              </span>
                              <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
                                {m.email}
                              </span>
                            </div>
                          </div>
                          <Tag variant="neutral" size="sm">
                            {EMPLOYER_ROLE_LABEL[m.role]}
                          </Tag>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </Card.Body>
              </Card>

              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Add member on employer's behalf
                  </span>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackMd}>
                    <div className={s.formGrid}>
                      <Input
                        label="Full name"
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                        disabled={!canManageEmployers}
                      />
                      <Input
                        label="Work email"
                        value={memberEmail}
                        onChange={(e) => setMemberEmail(e.target.value)}
                        disabled={!canManageEmployers}
                      />
                    </div>
                    <Dropdown
                      label="Role"
                      variant="form"
                      multiple={false}
                      singleShowsValue
                      fullWidth
                      options={ROLE_OPTIONS}
                      selected={[memberRole]}
                      onChange={(next) =>
                        setMemberRole((next[0] ?? "reviewer") as EmployerRole)
                      }
                      disabled={!canManageEmployers}
                    />
                    <div>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!canManageEmployers}
                        onClick={handleAddMember}
                      >
                        Add member
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </>
          )}

          {tab === "roles" && (
            <Card variant="subtle" padding="md">
              <Card.Header>
                <div className={s.rowBetween}>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Employer roles
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<PlusIcon size="sm" />}
                    disabled={!canManageRoles}
                    onClick={() => onOpenRolePost(account.company)}
                  >
                    Post role
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <div className={s.stackMd}>
                  {companyJobs.map((j, idx) => (
                    <Fragment key={j.id}>
                      {idx > 0 && <Divider tone="subtle" />}
                      <div className={s.rowBetween}>
                        <div className={s.stackXs}>
                          <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>
                            {j.role}
                          </span>
                          <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
                            {j.packageLabel} · {j.commission} {j.earningModel}
                          </span>
                        </div>
                        <div className={s.actionsGroup}>
                          <Badge
                            variant={
                              j.status === "active"
                                ? "success"
                                : j.status === "paused"
                                  ? "warning"
                                  : "neutral"
                            }
                            size="sm"
                          >
                            {j.status}
                          </Badge>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={!canManageRoles}
                            onClick={() => {
                              adminToggleJobPriority(j.id);
                              toast("Priority flag toggled");
                            }}
                          >
                            {j.badge === "priority" ? "Unstar" : "Priority"}
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={!canManageRoles}
                            onClick={() => {
                              adminSetJobStatus(
                                j.id,
                                j.status === "active" ? "paused" : "active"
                              );
                              toast(`Role ${j.status === "active" ? "paused" : "resumed"}`);
                            }}
                          >
                            {j.status === "active" ? "Pause" : "Resume"}
                          </Button>
                        </div>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </Card.Body>
            </Card>
          )}

          {tab === "billing" && (
            <Card variant="subtle" padding="md">
              <Card.Header>
                <span className={`${s.primaryText} text-style-label-2`}>
                  Legal entity & GST profile
                </span>
              </Card.Header>
              <Card.Body>
                <div className={s.stackMd}>
                  <div className={s.metaGrid}>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Legal name</span>
                      <span className={`${s.primaryText} text-style-body-2`}>
                        {account.billingProfile.legalEntityName}
                      </span>
                    </div>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>GSTIN</span>
                      <span className={`${s.primaryText} text-style-mono`}>
                        {account.billingProfile.gstin}
                      </span>
                    </div>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Payment terms</span>
                      <span className={`${s.primaryText} text-style-body-2`}>
                        {account.billingProfile.paymentTerms}
                      </span>
                    </div>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Billing email</span>
                      <span className={`${s.primaryText} text-style-body-2`}>
                        {account.billingProfile.billingEmail}
                      </span>
                    </div>
                  </div>
                  <div className={s.stackXs}>
                    <span className={`${s.secondaryText} text-style-caption`}>Registered address</span>
                    <span className={`${s.primaryText} text-style-body-2`}>
                      {account.billingProfile.billingAddress}
                    </span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}
        </div>
      </Drawer.Body>

      <Drawer.Footer>
        <div className={s.rowBetween}>
          <span className={`${s.secondaryText} text-style-caption`}>
            Account status: {account.status}
          </span>
          <Button
            variant="primary"
            size="sm"
            trailingIcon={<ArrowUpRightIcon size="sm" />}
            onClick={() => {
              switchActiveEmployerCompany(account.company);
              window.location.assign("/employer");
            }}
          >
            Open in Employer Portal
          </Button>
        </div>
      </Drawer.Footer>
      </Drawer>
    </Drawer.Overlay>
  );
}
