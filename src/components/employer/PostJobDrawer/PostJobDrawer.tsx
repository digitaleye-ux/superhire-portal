import { useEffect, useRef, useState } from "react";
import { NOTICE_OPTIONS as RECRUITER_NOTICE_OPTIONS } from "@/components/recruiter/SubmitCandidate/useCandidateForm";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Divider } from "@/components/shared/Divider";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import { CheckCircle2Icon, InfoIcon, PlusIcon, XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
import { Modal } from "@/components/shared/Modal";
import { Radio } from "@/components/shared/Radio";
import { Switch } from "@/components/shared/Switch";
import { Tag } from "@/components/shared/Tag";
import { Textarea } from "@/components/shared/Textarea";
import { toast } from "@/components/shared/Toast";
import { Tooltip } from "@/components/shared/Tooltip";
import {
  formatInr,
  getEstimatedClosureFeeRange,
  getSubscriptionPlanConfig,
  getSuperHireShortlistFee,
  type CreateJobInput,
  type EarningModel,
  type EmployerMember,
  type EmployerRole,
  type EmployerSubscription,
  type EmployerTeam,
  type MarketplaceJob,
} from "@/store";
import s from "./PostJobDrawer.module.css";

export interface PostJobDrawerProps {
  companyName?: string;
  editingJob?: MarketplaceJob | null;
  teams?: EmployerTeam[];
  teamAdmins?: EmployerMember[];
  reviewers?: EmployerMember[];
  canAssignTeamAdmins?: boolean;
  canCreateTeam?: boolean;
  canInviteTeamAdmins?: boolean;
  onCreateTeam?: (input: { name: string; description: string }) => EmployerTeam | null;
  onInviteMember?: (input: {
    name: string;
    email: string;
    title: string;
    role: Extract<EmployerRole, "team-admin" | "reviewer">;
    teamIds: string[];
  }) => EmployerMember | null;
  subscription?: EmployerSubscription;
  activeJobsCount?: number;
  activePriorityJobsCount?: number;
  onClose: () => void;
  onSave: (input: CreateJobInput, existingJobId?: number) => void;
}

const JOB_TYPE_OPTIONS = [
  { value: "Full-time", label: "Full-time" },
  { value: "Contract", label: "Contract" },
  { value: "Part-time", label: "Part-time" },
];

const WORK_MODE_OPTIONS = [
  { value: "Hybrid", label: "Hybrid" },
  { value: "On-site", label: "On-site" },
  { value: "Remote", label: "Remote" },
];

const EXPERIENCE_OPTIONS = [
  { value: "1–2 yrs", label: "1–2 yrs" },
  { value: "3–5 yrs", label: "3–5 yrs" },
  { value: "5–8 yrs", label: "5–8 yrs" },
  { value: "8+ yrs", label: "8+ yrs" },
];

const NOTICE_OPTIONS = RECRUITER_NOTICE_OPTIONS.map((opt) => ({
  value: opt,
  label: opt,
}));

export function PostJobDrawer({
  editingJob,
  teams = [],
  teamAdmins = [],
  reviewers = [],
  canAssignTeamAdmins = false,
  canCreateTeam = false,
  canInviteTeamAdmins = false,
  onCreateTeam,
  onInviteMember,
  subscription,
  activeJobsCount = 0,
  activePriorityJobsCount = 0,
  onClose,
  onSave,
}: PostJobDrawerProps) {
  const plan = subscription ? getSubscriptionPlanConfig(subscription) : null;
  const atActiveJobLimit = Boolean(
    !editingJob &&
    plan &&
    plan.maxActiveJobs !== null &&
    activeJobsCount >= plan.maxActiveJobs
  );
  const editingWasPriority = editingJob?.badge === "priority";
  const canTogglePriority = Boolean(
    !plan ||
    editingWasPriority ||
    (plan.prioritySlots > 0 && activePriorityJobsCount < plan.prioritySlots)
  );
  const [teamId, setTeamId] = useState<string>(editingJob?.teamId ?? "");
  const [teamAdminIds, setTeamAdminIds] = useState<string[]>(
    editingJob?.teamAdminIds ?? []
  );
  const [reviewerIds, setReviewerIds] = useState<string[]>(
    editingJob?.reviewerIds ?? []
  );
  const [quickModal, setQuickModal] = useState<
    null | { kind: "team" } | { kind: "invite-admin" }
  >(null);
  const [newTeamName, setNewTeamName] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteTeamId, setInviteTeamId] = useState("");

  const canShowCreateTeam = Boolean(canCreateTeam && onCreateTeam);
  const canShowInviteAdmin = Boolean(canInviteTeamAdmins && onInviteMember);

  const selectedTeam = teams.find((t) => t.id === teamId);
  const resolvedInviteTeamId = inviteTeamId || teamId || teams[0]?.id || "";

  const openInviteAdminModal = () => {
    setInviteTeamId(teamId || teams[0]?.id || "");
    setQuickModal({ kind: "invite-admin" });
  };

  const closeQuickModal = () => {
    setQuickModal(null);
    setNewTeamName("");
    setInviteName("");
    setInviteEmail("");
    setInviteTeamId("");
  };

  useEffect(() => {
    if (!quickModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeQuickModal();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [quickModal]);

  const handleQuickCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const cleanName = newTeamName.trim();
    if (!cleanName) {
      toast.error("Team name is required");
      return;
    }
    const created = onCreateTeam?.({ name: cleanName, description: "" });
    if (!created) return;
    setTeamId(created.id);
    setTeamAdminIds([]);
    setReviewerIds([]);
    toast.success(`Team "${created.name}" created and selected`);
    closeQuickModal();
  };

  const handleQuickInvite = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (quickModal?.kind !== "invite-admin") return;
    const cleanName = inviteName.trim();
    const cleanEmail = inviteEmail.trim();
    if (!cleanName || !cleanEmail) {
      toast.error("Name and work email are required");
      return;
    }
    if (!resolvedInviteTeamId) {
      toast.error("Create or select a hiring team first");
      return;
    }
    const created = onInviteMember?.({
      name: cleanName,
      email: cleanEmail,
      title: "",
      role: "team-admin",
      teamIds: [resolvedInviteTeamId],
    });
    if (!created) return;
    if (!teamId && resolvedInviteTeamId) {
      setTeamId(resolvedInviteTeamId);
    }
    setTeamAdminIds((prev) =>
      prev.includes(created.id) ? prev : [...prev, created.id]
    );
    toast.success(`Invited ${created.name} as Team Admin`);
    closeQuickModal();
  };
  const [role, setRole] = useState(editingJob?.role ?? "");
  const [jobType, setJobType] = useState(editingJob?.jobType ?? "");
  const [mode, setMode] = useState(editingJob?.mode ?? "");
  const [locationsText, setLocationsText] = useState(
    editingJob?.locations?.join(", ") ?? ""
  );
  const [experience, setExperience] = useState(editingJob?.experience ?? "");
  const [noticePeriod, setNoticePeriod] = useState(
    editingJob?.noticePeriod ?? ""
  );
  const [openings, setOpenings] = useState(
    editingJob ? String(editingJob.openings) : ""
  );
  const [pkgMinLpa, setPkgMinLpa] = useState(
    editingJob ? String(Math.round(editingJob.pkg.min / 100000)) : ""
  );
  const [pkgMaxLpa, setPkgMaxLpa] = useState(
    editingJob ? String(Math.round(editingJob.pkg.max / 100000)) : ""
  );

  const [earningModel, setEarningModel] = useState<EarningModel>(
    editingJob?.earningModel ?? "shortlist"
  );
  const [priority, setPriority] = useState(editingJob?.badge === "priority");

  const [aboutRole, setAboutRole] = useState(editingJob?.aboutRole ?? "");
  const [responsibilitiesText, setResponsibilitiesText] = useState(
    editingJob?.responsibilities?.join("\n") ?? ""
  );
  const [requirementsText, setRequirementsText] = useState(
    editingJob?.requirements?.join("\n") ?? ""
  );
  const [niceToHaveText, setNiceToHaveText] = useState(
    editingJob?.niceToHave?.join("\n") ?? ""
  );
  const [compBenefitsText, setCompBenefitsText] = useState(
    Array.isArray(editingJob?.compensationAndBenefits)
      ? editingJob.compensationAndBenefits.join("\n")
      : editingJob?.compensationAndBenefits ?? ""
  );
  const [skills, setSkills] = useState<string[]>(editingJob?.skills ?? []);
  const [skillInput, setSkillInput] = useState("");
  const skillInputRef = useRef<HTMLInputElement>(null);

  const [mustHaves, setMustHaves] = useState<string[]>(
    editingJob?.mustHaves ?? []
  );
  const [mustHaveInput, setMustHaveInput] = useState("");

  const parsedMinLpa = parseInt(pkgMinLpa, 10);
  const parsedMaxLpa = parseInt(pkgMaxLpa, 10);
  const hasCtcRange =
    Number.isFinite(parsedMinLpa) &&
    parsedMinLpa > 0 &&
    Number.isFinite(parsedMaxLpa) &&
    parsedMaxLpa >= parsedMinLpa;
  const effectiveMaxLpa =
    Number.isFinite(parsedMaxLpa) && parsedMaxLpa > 0
      ? parsedMaxLpa
      : Number.isFinite(parsedMinLpa) && parsedMinLpa > 0
        ? parsedMinLpa
        : null;
  const previewShortlistFee =
    effectiveMaxLpa !== null
      ? getSuperHireShortlistFee(effectiveMaxLpa * 100000)
      : 1500;
  const previewClosureRange = hasCtcRange
    ? getEstimatedClosureFeeRange(parsedMinLpa * 100000, parsedMaxLpa * 100000)
    : null;

  const addSkill = (raw = skillInput) => {
    const clean = raw.replace(/,$/, "").trim();
    if (!clean || skills.includes(clean)) return;
    setSkills((prev) => [...prev, clean]);
    setSkillInput("");
  };

  const addMustHave = () => {
    const clean = mustHaveInput.trim();
    if (!clean || mustHaves.includes(clean) || mustHaves.length >= 5) return;
    setMustHaves((prev) => [...prev, clean]);
    setMustHaveInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (atActiveJobLimit && plan) {
      toast.error(`Active role limit reached (${plan.maxActiveJobs} on ${plan.name})`);
      return;
    }
    if (!role.trim()) {
      toast.error("Role title is required");
      return;
    }
    const minVal = Math.max(1, parseInt(pkgMinLpa, 10) || 25) * 100000;
    const maxVal = Math.max(minVal / 100000, parseInt(pkgMaxLpa, 10) || 40) * 100000;
    const maxLpa = Math.round(maxVal / 100000);
    if (
      earningModel === "closure" &&
      plan &&
      plan.closureMinCtcLpa &&
      maxLpa < plan.closureMinCtcLpa
    ) {
      toast.error(`Pay per Closure requires Max CTC ≥ ₹${plan.closureMinCtcLpa} LPA on ${plan.name}`);
      return;
    }
    const commVal =
      earningModel === "shortlist"
        ? getSuperHireShortlistFee(maxVal)
        : getEstimatedClosureFeeRange(minVal, maxVal).midpoint;
    const parsedLocations = locationsText
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);

    const payload: CreateJobInput = {
      role: role.trim(),
      jobType: jobType || "Full-time",
      mode: mode || "Hybrid",
      locations: parsedLocations.length > 0 ? parsedLocations : ["Bengaluru"],
      pkgMin: minVal,
      pkgMax: maxVal,
      experience: experience || "3–5 yrs",
      noticePeriod: noticePeriod || "30 days",
      openings: Math.max(1, parseInt(openings, 10) || 1),
      earningModel,
      commissionAmount: commVal,
      priority,
      skills,
      aboutRole: aboutRole.trim(),
      responsibilities: responsibilitiesText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      requirements: requirementsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      mustHaves,
      niceToHave: niceToHaveText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      compensationAndBenefits: compBenefitsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      teamId: teamId || undefined,
      teamAdminIds: canAssignTeamAdmins ? teamAdminIds : undefined,
      reviewerIds,
    };

    onSave(payload, editingJob?.id);
  };

  return (
    <Drawer aria-label={editingJob ? "Edit role" : "Post a new role"}>
      <Drawer.Header className={s.drawerHeader}>
        <div className={s.topRow}>
          <h2 className={s.title}>
            {editingJob ? `Edit ${editingJob.role}` : "Post a role"}
          </h2>
          <IconButton
            ariaLabel="Close role form"
            size="md"
            onClick={onClose}
          >
            <XIcon size="md" />
          </IconButton>
        </div>
      </Drawer.Header>

      <Drawer.Body className={s.drawerBody}>
        <form id="post-job-form" className={s.form} onSubmit={handleSubmit}>
          {atActiveJobLimit && plan && (
            <p className={`${s.planWarning} text-style-caption`}>
              Active role limit reached ({plan.maxActiveJobs} on {plan.name}). Pause or close an existing role, or upgrade your subscription to publish more roles.
            </p>
          )}

          <section className={s.section}>
            <h3 className={`${s.sectionTitle} text-style-heading-4`}>Role basics</h3>
            <div className={s.grid2}>
              <div className={s.full}>
                <Input
                  id="job-role-title"
                  size="lg"
                  label="Role title"
                  placeholder="e.g. Staff Backend Engineer, Search Core"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
              </div>
              <div className={s.field}>
                <span className={s.fieldLabel}>Employment type</span>
                <Dropdown
                  variant="form"
                  size="lg"
                  fullWidth
                  label="Employment type"
                  placeholder="Select employment type"
                  options={JOB_TYPE_OPTIONS}
                  selected={jobType ? [jobType] : []}
                  multiple={false}
                  singleShowsValue
                  onChange={(vals) => vals[0] && setJobType(vals[0])}
                />
              </div>
              <div className={s.field}>
                <span className={s.fieldLabel}>Work mode</span>
                <Dropdown
                  variant="form"
                  size="lg"
                  fullWidth
                  label="Work mode"
                  placeholder="Select work mode"
                  options={WORK_MODE_OPTIONS}
                  selected={mode ? [mode] : []}
                  multiple={false}
                  singleShowsValue
                  onChange={(vals) => vals[0] && setMode(vals[0])}
                />
              </div>
              <div className={s.field}>
                <span className={s.fieldLabel}>Experience</span>
                <Dropdown
                  variant="form"
                  size="lg"
                  fullWidth
                  label="Experience"
                  placeholder="Select experience"
                  options={EXPERIENCE_OPTIONS}
                  selected={experience ? [experience] : []}
                  multiple={false}
                  singleShowsValue
                  onChange={(vals) => vals[0] && setExperience(vals[0])}
                />
              </div>
              <div className={s.field}>
                <span className={s.fieldLabel}>Notice period</span>
                <Dropdown
                  variant="form"
                  size="lg"
                  fullWidth
                  label="Notice period"
                  placeholder="Select notice period"
                  options={NOTICE_OPTIONS}
                  selected={noticePeriod ? [noticePeriod] : []}
                  multiple={false}
                  singleShowsValue
                  onChange={(vals) => vals[0] && setNoticePeriod(vals[0])}
                />
              </div>
              <Input
                id="job-locations"
                size="lg"
                label="Locations"
                hint="Separate cities with commas"
                placeholder="e.g. Bengaluru, Remote"
                value={locationsText}
                onChange={(e) => setLocationsText(e.target.value)}
              />
              <Input
                id="job-openings"
                size="lg"
                label="Openings"
                placeholder="e.g. 2"
                mono
                value={openings}
                onChange={(e) => setOpenings(e.target.value)}
              />
              <Input
                id="job-pkg-min"
                size="lg"
                label="Min CTC (LPA)"
                placeholder="e.g. 35"
                mono
                value={pkgMinLpa}
                onChange={(e) => setPkgMinLpa(e.target.value)}
              />
              <Input
                id="job-pkg-max"
                size="lg"
                label="Max CTC (LPA)"
                placeholder="e.g. 52"
                mono
                value={pkgMaxLpa}
                onChange={(e) => setPkgMaxLpa(e.target.value)}
              />
            </div>
          </section>

          <Divider tone="subtle" />

          <section className={s.section}>
            <h3 className={`${s.sectionTitle} text-style-heading-4`}>
              Role ownership
            </h3>
            <div className={s.grid2}>
              {(teams.length > 0 || canShowCreateTeam) && (
                <div className={s.field}>
                  <span className={s.fieldLabel}>Hiring team</span>
                  <Dropdown
                    variant="form"
                    size="lg"
                    fullWidth
                    label="Hiring team"
                    placeholder={
                      teams.length === 0
                        ? "No teams yet — create one"
                        : "Select hiring team"
                    }
                    emptyText="No teams created yet."
                    options={teams.map((t) => ({ value: t.id, label: t.name }))}
                    selected={teamId ? [teamId] : []}
                    multiple={false}
                    singleShowsValue
                    menuFooter={
                      canShowCreateTeam
                        ? ({ close }) => (
                            <button
                              type="button"
                              className={s.dropdownFooterAction}
                              onClick={() => {
                                close();
                                setQuickModal({ kind: "team" });
                              }}
                            >
                              <PlusIcon size="xs" />
                              <span>Create new team</span>
                            </button>
                          )
                        : undefined
                    }
                    onChange={(vals) => {
                      const nextTeamId = vals[0] ?? "";
                      setTeamId(nextTeamId);
                      setTeamAdminIds((prev) =>
                        prev.filter((aid) => {
                          const a = teamAdmins.find((m) => m.id === aid);
                          return Boolean(a && a.teamIds.includes(nextTeamId));
                        })
                      );
                      setReviewerIds((prev) =>
                        prev.filter((rid) => {
                          const r = reviewers.find((m) => m.id === rid);
                          return Boolean(r && r.teamIds.includes(nextTeamId));
                        })
                      );
                    }}
                  />
                </div>
              )}
              {canAssignTeamAdmins && (
                <div className={s.field}>
                  <span className={s.fieldLabel}>Team admin(s)</span>
                  <Dropdown
                    variant="form"
                    size="lg"
                    fullWidth
                    label="Select team admin(s)"
                    placeholder={
                      teamId
                        ? "Select team admin(s) for this team"
                        : "Select team admin(s)"
                    }
                    emptyText={
                      teamId
                        ? "No team admins in this team yet."
                        : "No team admins yet."
                    }
                    options={(teamId
                      ? teamAdmins.filter((a) => a.teamIds.includes(teamId))
                      : teamAdmins
                    ).map((a) => ({
                      value: a.id,
                      label: a.name,
                      description: a.title,
                      badge: a.status === "invited" ? "Invited" : undefined,
                    }))}
                    selected={teamAdminIds}
                    multiple
                    menuFooter={
                      canShowInviteAdmin
                        ? ({ close }) => (
                            <button
                              type="button"
                              className={s.dropdownFooterAction}
                              onClick={() => {
                                close();
                                openInviteAdminModal();
                              }}
                            >
                              <PlusIcon size="xs" />
                              <span>Invite team admin</span>
                            </button>
                          )
                        : undefined
                    }
                    onChange={setTeamAdminIds}
                  />
                </div>
              )}
              {teamId && (
                <div className={s.field}>
                  <span className={s.fieldLabel}>Assigned reviewers</span>
                  <Dropdown
                    variant="form"
                    size="lg"
                    fullWidth
                    label="Select reviewers"
                    emptyText="No reviewers in this team yet."
                    options={reviewers
                      .filter((r) => r.teamIds.includes(teamId))
                      .map((r) => ({
                        value: r.id,
                        label: r.name,
                        description: r.title,
                        badge: r.status === "invited" ? "Invited" : undefined,
                      }))}
                    selected={reviewerIds}
                    multiple
                    onChange={setReviewerIds}
                  />
                </div>
              )}
            </div>
          </section>

          <Divider tone="subtle" />

          <section className={s.section}>
            <div className={s.sectionHeaderRow}>
              <h3 className={`${s.sectionTitle} text-style-heading-4`}>
                Recruiter commission model
              </h3>
              <Tooltip
                content="Sets how recruiters get paid. Your interview credits only drop after a candidate finishes Round 1."
                placement="top"
              >
                <span
                  className={s.infoTrigger}
                  tabIndex={0}
                  aria-label="How recruiter commission and interview credits work"
                >
                  <InfoIcon size="xs" />
                </span>
              </Tooltip>
            </div>
            <div className={s.modelCard}>
              <div className={s.radioGroup} role="radiogroup" aria-label="Recruiter commission model">
                <div className={s.radioOptionRow}>
                  <div className={s.radioOptionLeft}>
                    <Radio
                      name="earningModel"
                      value="shortlist"
                      label="Pay per Shortlist"
                      checked={earningModel === "shortlist"}
                      onChange={() => setEarningModel("shortlist")}
                    />
                    <Tooltip
                      content="Under ₹20L pays ₹1,500. ₹20–40L pays ₹2,000. Over ₹40L pays ₹2,500."
                      placement="top"
                    >
                      <span
                        className={s.infoTrigger}
                        tabIndex={0}
                        aria-label="Shortlist payout details"
                      >
                        <InfoIcon size="xs" />
                      </span>
                    </Tooltip>
                  </div>
                  <span className={`${s.payoutValue} text-style-label-2`}>
                    {formatInr(previewShortlistFee)} / shortlist
                  </span>
                </div>

                <div className={s.radioOptionRow}>
                  <div className={s.radioOptionLeft}>
                    <Radio
                      name="earningModel"
                      value="closure"
                      label="Pay per Closure"
                      checked={earningModel === "closure"}
                      disabled={Boolean(plan && !plan.allowsClosure)}
                      onChange={() => setEarningModel("closure")}
                    />
                    <Tooltip
                      content={`1.33% of accepted CTC, paid after 30 days on the job.${
                        plan?.closureMinCtcLpa
                          ? ` Needs Max CTC of ₹${plan.closureMinCtcLpa}L+.`
                          : ""
                      }`}
                      placement="top"
                    >
                      <span
                        className={s.infoTrigger}
                        tabIndex={0}
                        aria-label="Closure payout details"
                      >
                        <InfoIcon size="xs" />
                      </span>
                    </Tooltip>
                  </div>
                  <span
                    className={`${
                      plan && !plan.allowsClosure ? s.payoutValueMuted : s.payoutValue
                    } text-style-label-2`}
                  >
                    {previewClosureRange
                      ? `${formatInr(previewClosureRange.min)} – ${formatInr(previewClosureRange.max)}`
                      : "1.33% of final CTC"}
                  </span>
                </div>
              </div>

              {plan && !plan.allowsClosure && (
                <p className={`${s.modelHint} text-style-caption`}>
                  Upgrade to Quarterly (3M) or higher to use Pay per Closure.
                </p>
              )}

              <Divider tone="subtle" />

              <div className={s.switchRow}>
                <div className={s.switchInfo}>
                  <span className={s.payoutLabelWrap}>
                    <span className={`${s.priorityLabel} text-style-label-2`}>
                      Mark as Priority role
                    </span>
                    <Tooltip
                      content="Pins this role near the top for recruiters. Your plan caps how many can be active at once."
                      placement="top"
                    >
                      <span
                        className={s.infoTrigger}
                        tabIndex={0}
                        aria-label="About Priority role slots"
                      >
                        <InfoIcon size="xs" />
                      </span>
                    </Tooltip>
                  </span>
                  {plan && (
                    <span className={`${s.prioritySlotsHint} text-style-label-3`}>
                      {plan.prioritySlots === 0
                        ? `0 Priority slots on ${plan.name}`
                        : `${activePriorityJobsCount} of ${plan.prioritySlots} slots used`}
                    </span>
                  )}
                </div>
                <Switch
                  checked={priority}
                  disabled={!canTogglePriority && !priority}
                  onCheckedChange={(checked) => setPriority(checked)}
                  aria-label="Mark as Priority role"
                />
              </div>
            </div>
          </section>

          <Divider tone="subtle" />

          <section className={s.section}>
            <div className={s.sectionHeaderRow}>
              <h3 className={`${s.sectionTitle} text-style-heading-4`}>
                Must have requirements
              </h3>
              <Tooltip
                content="Recruiters check off each item before they can submit a candidate."
                placement="top"
              >
                <span
                  className={s.infoTrigger}
                  tabIndex={0}
                  aria-label="About must have requirements"
                >
                  <InfoIcon size="xs" />
                </span>
              </Tooltip>
            </div>
            <div className={s.field}>
              <div className={s.checklistCard}>
                {mustHaves.map((item) => (
                  <div key={item} className={s.checklistRow}>
                    <CheckCircle2Icon size="sm" className={s.checklistCheckIcon} />
                    <span className={`${s.checklistRowText} text-style-body-2`}>
                      {item}
                    </span>
                    <IconButton
                      ariaLabel={`Remove ${item}`}
                      size="sm"
                      onClick={() =>
                        setMustHaves((prev) => prev.filter((m) => m !== item))
                      }
                    >
                      <XIcon size="xs" />
                    </IconButton>
                  </div>
                ))}
                {mustHaves.length < 5 && (
                  <div className={s.checklistInputRow}>
                    <PlusIcon size="sm" className={s.checklistIcon} />
                    <input
                      id="job-must-have-input"
                      type="text"
                      className={s.inlineTextInput}
                      aria-label="Must have requirement"
                      placeholder="e.g. 5+ years with Go and Kubernetes"
                      value={mustHaveInput}
                      onChange={(e) => setMustHaveInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addMustHave();
                        }
                      }}
                    />
                  </div>
                )}
              </div>
              <span className={`${s.modelHint} text-style-caption`}>
                Type a requirement and press Enter · {mustHaves.length} of 5
              </span>
            </div>
          </section>

          <Divider tone="subtle" />

          <section className={s.section}>
            <h3 className={`${s.sectionTitle} text-style-heading-4`}>
              Job description & skills
            </h3>
            <Textarea
              id="job-about"
              label="About the role"
              placeholder="What the person will work on and who they'll work with"
              rows={3}
              value={aboutRole}
              onChange={(e) => setAboutRole(e.target.value)}
            />
            <Textarea
              id="job-resp"
              label="What you'll do"
              hint="One responsibility per line"
              placeholder="Ship core features end to end"
              rows={3}
              value={responsibilitiesText}
              onChange={(e) => setResponsibilitiesText(e.target.value)}
            />
            <Textarea
              id="job-reqs"
              label="What we're looking for"
              hint="One requirement per line"
              placeholder="5+ years building production web apps"
              rows={3}
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
            />
            <Textarea
              id="job-nice"
              label="Nice to have"
              hint="One per line"
              placeholder="Experience with Go or Kubernetes"
              optional
              rows={2}
              value={niceToHaveText}
              onChange={(e) => setNiceToHaveText(e.target.value)}
            />
            <Textarea
              id="job-comp-benefits"
              label="Compensation & benefits"
              hint="One per line"
              placeholder="Health insurance and annual learning budget"
              rows={2}
              value={compBenefitsText}
              onChange={(e) => setCompBenefitsText(e.target.value)}
            />

            <div className={s.field}>
              <label htmlFor="job-skill-input" className={s.fieldLabel}>
                Key skills
              </label>
              <div
                className={s.chipWell}
                onClick={() => skillInputRef.current?.focus()}
              >
                {skills.map((skill) => (
                  <Tag
                    key={skill}
                    variant="neutral"
                    size="sm"
                    onRemove={() =>
                      setSkills((prev) => prev.filter((item) => item !== skill))
                    }
                  >
                    {skill}
                  </Tag>
                ))}
                <input
                  ref={skillInputRef}
                  id="job-skill-input"
                  type="text"
                  className={s.chipInput}
                  placeholder={
                    skills.length === 0
                      ? "Type a skill and press Enter or comma"
                      : "Add another..."
                  }
                  value={skillInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.endsWith(",")) {
                      addSkill(val);
                    } else {
                      setSkillInput(val);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    } else if (
                      e.key === "Backspace" &&
                      !skillInput &&
                      skills.length > 0
                    ) {
                      setSkills((prev) => prev.slice(0, -1));
                    }
                  }}
                />
              </div>
              <span className={`${s.modelHint} text-style-caption`}>
                Press Enter or comma to add. Backspace removes the last skill.
              </span>
            </div>
          </section>
        </form>
      </Drawer.Body>

      <Drawer.Footer className={s.drawerFooter}>
        <div className={s.footerRow}>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="post-job-form"
            variant="primary"
            size="md"
            disabled={atActiveJobLimit}
          >
            {editingJob ? "Save changes" : "Publish role"}
          </Button>
        </div>
      </Drawer.Footer>

      <Modal
        open={Boolean(quickModal)}
        onClose={closeQuickModal}
        size="sm"
        ariaLabelledBy="quick-assign-modal-title"
      >
        <Modal.Header>
          <h3
            id="quick-assign-modal-title"
            className={`${s.modalTitle} text-style-heading-4`}
          >
            {quickModal?.kind === "team"
              ? "Create new team"
              : "Invite team admin"}
          </h3>
          <IconButton
            ariaLabel="Close dialog"
            size="sm"
            onClick={closeQuickModal}
          >
            <XIcon size="sm" />
          </IconButton>
        </Modal.Header>

        {quickModal?.kind === "team" ? (
              <form className={s.modalForm} onSubmit={handleQuickCreateTeam}>
                <div className={s.modalBody}>
                  <p className={`${s.modelHint} text-style-body-2`}>
                    Add a hiring team now—it will be automatically selected for
                    this role.
                  </p>
                  <Input
                    id="quick-team-name"
                    size="lg"
                    label="Team name"
                    placeholder="e.g. Platform Infrastructure"
                    autoFocus
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                  />
                </div>
                <div className={s.modalFooter}>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={closeQuickModal}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="md">
                    Create & select
                  </Button>
                </div>
              </form>
            ) : (
              <form className={s.modalForm} onSubmit={handleQuickInvite}>
                <div className={s.modalBody}>
                  <div className={s.modalContextRow}>
                    <Badge variant="neutral" size="sm">
                      Team Admin
                    </Badge>
                    {teamId && selectedTeam && (
                      <Badge variant="brand" size="sm">
                        {selectedTeam.name}
                      </Badge>
                    )}
                  </div>
                  {!teamId && teams.length > 0 && (
                    <div className={s.field}>
                      <span className={s.fieldLabel}>Team</span>
                      <Dropdown
                        variant="form"
                        size="lg"
                        fullWidth
                        label="Hiring team"
                        placeholder="Select a team"
                        options={teams.map((t) => ({
                          value: t.id,
                          label: t.name,
                        }))}
                        selected={
                          resolvedInviteTeamId ? [resolvedInviteTeamId] : []
                        }
                        multiple={false}
                        singleShowsValue
                        onChange={(vals) => setInviteTeamId(vals[0] ?? "")}
                      />
                    </div>
                  )}
                  <Input
                    id="quick-invite-name"
                    size="lg"
                    label="Full name"
                    placeholder="e.g. Priya Sharma"
                    autoFocus
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                  />
                  <Input
                    id="quick-invite-email"
                    size="lg"
                    type="email"
                    label="Work email"
                    placeholder="e.g. priya@company.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                </div>
                <div className={s.modalFooter}>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={closeQuickModal}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="md">
                    Send invite & select
                  </Button>
                </div>
              </form>
            )}
      </Modal>
    </Drawer>
  );
}

export default PostJobDrawer;
