import { useMemo, useState } from "react";
import { Button } from "@/components/shared/Button";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import { XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
import { Radio } from "@/components/shared/Radio";
import { toast } from "@/components/shared/Toast";
import type {
  EmployerPermissions,
  EmployerRole,
  EmployerTeam,
  MarketplaceJob,
} from "@/store";
import s from "./EmployerTeam.module.css";

export interface InviteMemberDrawerProps {
  companyName: string;
  permissions: EmployerPermissions;
  teams: EmployerTeam[];
  jobs: MarketplaceJob[];
  defaultTeamId?: string;
  defaultRole?: Extract<EmployerRole, "team-admin" | "reviewer">;
  onClose: () => void;
  onInvite: (input: {
    name: string;
    email: string;
    title: string;
    role: Extract<EmployerRole, "team-admin" | "reviewer">;
    teamIds: string[];
    assignedJobIds?: number[];
  }) => void;
}

export function InviteMemberDrawer({
  companyName,
  permissions,
  teams,
  jobs,
  defaultTeamId,
  defaultRole,
  onClose,
  onInvite,
}: InviteMemberDrawerProps) {
  const initialRole: Extract<EmployerRole, "team-admin" | "reviewer"> =
    defaultRole === "team-admin" && permissions.canInviteTeamAdmins
      ? "team-admin"
      : "reviewer";

  const [role, setRole] = useState<Extract<EmployerRole, "team-admin" | "reviewer">>(
    initialRole
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>(() => {
    if (defaultTeamId && teams.some((t) => t.id === defaultTeamId)) {
      return [defaultTeamId];
    }
    return [];
  });
  const [assignedJobIds, setAssignedJobIds] = useState<number[]>([]);

  const eligibleJobs = useMemo(
    () =>
      jobs.filter(
        (j) =>
          j.status !== "closed" &&
          j.teamId &&
          selectedTeamIds.includes(j.teamId)
      ),
    [jobs, selectedTeamIds]
  );

  const handleRoleChange = (next: Extract<EmployerRole, "team-admin" | "reviewer">) => {
    setRole(next);
    if (next === "reviewer" && selectedTeamIds.length > 1) {
      setSelectedTeamIds(selectedTeamIds.slice(0, 1));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and work email are required");
      return;
    }
    if (selectedTeamIds.length === 0) {
      toast.error("Please select a team");
      return;
    }
    if (selectedTeamIds.length === 0) {
      toast.error("Select at least one team");
      return;
    }
    onInvite({
      name: name.trim(),
      email: email.trim(),
      title: role === "team-admin" ? "Team Admin" : "Reviewer",
      role,
      teamIds: role === "reviewer" ? selectedTeamIds.slice(0, 1) : selectedTeamIds,
      assignedJobIds: role === "reviewer" ? assignedJobIds : undefined,
    });
  };

  return (
    <Drawer aria-label="Invite team member" elevated>
      <Drawer.Header className={s.drawerHeader}>
        <div className={s.drawerHeaderRow}>
          <h2 className={s.drawerTitle}>
            {permissions.canInviteTeamAdmins ? "Invite member" : "Invite reviewer"}
          </h2>
          <IconButton ariaLabel="Close invite drawer" size="md" onClick={onClose}>
            <XIcon size="md" />
          </IconButton>
        </div>
      </Drawer.Header>

      <Drawer.Body className={s.drawerBody}>
        <form id="invite-member-form" className={s.drawerForm} onSubmit={handleSubmit}>
          {permissions.canInviteTeamAdmins && (
            <div className={s.field}>
              <span className={`${s.fieldLabel} text-style-label-2`}>Role</span>
              <div className={s.radioStack} role="radiogroup" aria-label="Member role">
                <Radio
                  name="invite-member-role"
                  value="team-admin"
                  label="Team Admin"
                  checked={role === "team-admin"}
                  onChange={() => handleRoleChange("team-admin")}
                />
                <Radio
                  name="invite-member-role"
                  value="reviewer"
                  label="Reviewer"
                  checked={role === "reviewer"}
                  onChange={() => handleRoleChange("reviewer")}
                />
              </div>
              <span className={`${s.hintText} text-style-caption`}>
                {role === "team-admin"
                  ? "Can manage roles, invite reviewers, and advance candidates in assigned teams."
                  : "Can review, shortlist, and advance candidates on assigned roles."}
              </span>
            </div>
          )}

          <Input
            id="invite-member-name"
            size="lg"
            label="Full name"
            placeholder="e.g. Priya Nair"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            id="invite-member-email"
            size="lg"
            label="Work email"
            type="email"
            placeholder={`e.g. priya@${companyName.toLowerCase()}.com`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className={s.field}>
            <span className={`${s.fieldLabel} text-style-label-2`}>
              {role === "team-admin" ? "Team(s)" : "Team"}
            </span>
            <Dropdown
              variant="form"
              size="lg"
              fullWidth
              label={
                selectedTeamIds.length > 0
                  ? teams
                      .filter((t) => selectedTeamIds.includes(t.id))
                      .map((t) => t.name)
                      .join(", ")
                  : role === "team-admin"
                    ? "Select teams"
                    : "Select team"
              }
              placeholder={role === "team-admin" ? "Select teams" : "Select team"}
              options={teams.map((t) => ({ value: t.id, label: t.name }))}
              selected={selectedTeamIds}
              multiple={role === "team-admin"}
              singleShowsValue={role === "reviewer"}
              onChange={(vals) => {
                setSelectedTeamIds(vals);
                setAssignedJobIds((prev) =>
                  prev.filter((jid) => {
                    const job = jobs.find((j) => j.id === jid);
                    return Boolean(job?.teamId && vals.includes(job.teamId));
                  })
                );
              }}
            />
          </div>

          {role === "reviewer" && selectedTeamIds.length > 0 && eligibleJobs.length > 0 && (
            <div className={s.field}>
              <span className={`${s.fieldLabel} text-style-label-2`}>
                Assign roles to review
              </span>
              <Dropdown
                variant="form"
                size="lg"
                fullWidth
                multiple
                label={
                  assignedJobIds.length > 0
                    ? eligibleJobs
                        .filter((j) => assignedJobIds.includes(j.id))
                        .map((j) => j.role)
                        .join(", ")
                    : "Assign roles"
                }
                placeholder="Assign roles"
                options={eligibleJobs.map((job) => ({
                  value: String(job.id),
                  label: job.role,
                  description: job.status === "active" ? "Active" : "Paused",
                }))}
                selected={assignedJobIds.map(String)}
                onChange={(vals) => setAssignedJobIds(vals.map(Number))}
              />
              <span className={`${s.hintText} text-style-caption`}>
                Optional — you can also assign roles later.
              </span>
            </div>
          )}
        </form>
      </Drawer.Body>

      <Drawer.Footer className={s.drawerFooter}>
        <div className={s.drawerFooterRow}>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="invite-member-form" variant="primary" size="md">
            Send invite
          </Button>
        </div>
      </Drawer.Footer>
    </Drawer>
  );
}
