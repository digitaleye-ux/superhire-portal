import { useMemo, useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Checkbox } from "@/components/shared/Checkbox";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import { XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
import { toast } from "@/components/shared/Toast";
import {
  EMPLOYER_ROLE_LABEL,
  type EmployerMember,
  type EmployerPermissions,
  type EmployerTeam,
  type MarketplaceJob,
} from "@/store";
import s from "./EmployerTeam.module.css";

export interface TeamEditorDrawerProps {
  editingTeam?: EmployerTeam | null;
  members: EmployerMember[];
  onClose: () => void;
  onSave: (
    input: {
      name: string;
      description: string;
      teamAdminIds: string[];
      reviewerIds: string[];
    },
    existingTeamId?: string
  ) => void;
}

export function TeamEditorDrawer({
  editingTeam,
  members,
  onClose,
  onSave,
}: TeamEditorDrawerProps) {
  const [name, setName] = useState(editingTeam?.name ?? "");
  const [selectedAdminIds, setSelectedAdminIds] = useState<string[]>(() =>
    editingTeam
      ? members
          .filter(
            (m) => m.role === "team-admin" && m.teamIds.includes(editingTeam.id)
          )
          .map((m) => m.id)
      : []
  );
  const [selectedReviewerIds, setSelectedReviewerIds] = useState<string[]>(() =>
    editingTeam
      ? members
          .filter(
            (m) => m.role === "reviewer" && m.teamIds.includes(editingTeam.id)
          )
          .map((m) => m.id)
      : []
  );

  const teamAdmins = useMemo(
    () => members.filter((m) => m.role === "team-admin"),
    [members]
  );
  const reviewers = useMemo(
    () => members.filter((m) => m.role === "reviewer"),
    [members]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Team name is required");
      return;
    }
    onSave(
      {
        name: name.trim(),
        description: editingTeam?.description ?? "",
        teamAdminIds: selectedAdminIds,
        reviewerIds: selectedReviewerIds,
      },
      editingTeam?.id
    );
  };

  return (
    <Drawer aria-label={editingTeam ? "Edit team" : "New team"} elevated>
      <Drawer.Header className={s.drawerHeader}>
        <div className={s.drawerHeaderRow}>
          <h2 className={s.drawerTitle}>
            {editingTeam ? `Edit ${editingTeam.name}` : "New team"}
          </h2>
          <IconButton ariaLabel="Close team drawer" size="md" onClick={onClose}>
            <XIcon size="md" />
          </IconButton>
        </div>
      </Drawer.Header>

      <Drawer.Body className={s.drawerBody}>
        <form id="team-editor-form" className={s.drawerForm} onSubmit={handleSubmit}>
          <Input
            id="team-name-input"
            size="lg"
            label="Team name"
            placeholder="e.g. Data & ML Platform"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className={s.field}>
            <span className={`${s.fieldLabel} text-style-label-2`}>
              Team Admin(s)
            </span>
            <Dropdown
              variant="form"
              size="lg"
              fullWidth
              label="Team Admin(s)"
              placeholder={
                teamAdmins.length > 0
                  ? "Assign Team Admins"
                  : "No Team Admins invited yet"
              }
              disabled={teamAdmins.length === 0}
              options={teamAdmins.map((m) => ({
                value: m.id,
                label: m.name,
                description: m.email,
              }))}
              selected={selectedAdminIds}
              multiple
              onChange={setSelectedAdminIds}
            />
            <span className={`${s.hintText} text-style-caption`}>
              Optional — Team Admins can manage all roles in this team.
            </span>
          </div>

          <div className={s.field}>
            <span className={`${s.fieldLabel} text-style-label-2`}>
              Reviewers
            </span>
            <Dropdown
              variant="form"
              size="lg"
              fullWidth
              label="Reviewers"
              placeholder={
                reviewers.length > 0
                  ? "Assign Reviewers"
                  : "No Reviewers invited yet"
              }
              disabled={reviewers.length === 0}
              options={reviewers.map((m) => ({
                value: m.id,
                label: m.name,
                description: m.email,
              }))}
              selected={selectedReviewerIds}
              multiple
              onChange={setSelectedReviewerIds}
            />
            <span className={`${s.hintText} text-style-caption`}>
              Optional — Reviewers screen candidates on assigned team roles.
            </span>
          </div>
        </form>
      </Drawer.Body>

      <Drawer.Footer className={s.drawerFooter}>
        <div className={s.drawerFooterRow}>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="team-editor-form" variant="primary" size="md">
            {editingTeam ? "Save changes" : "Create team"}
          </Button>
        </div>
      </Drawer.Footer>
    </Drawer>
  );
}

export interface MemberAccessDrawerProps {
  member: EmployerMember;
  permissions: EmployerPermissions;
  teams: EmployerTeam[];
  jobs: MarketplaceJob[];
  onClose: () => void;
  onSave: (input: {
    memberId: string;
    teamIds?: string[];
    assignedJobIds?: number[];
  }) => void;
}

export function MemberAccessDrawer({
  member,
  permissions,
  teams,
  jobs,
  onClose,
  onSave,
}: MemberAccessDrawerProps) {
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>(member.teamIds);
  const [assignedJobIds, setAssignedJobIds] = useState<number[]>(() =>
    jobs.filter((j) => j.reviewerIds?.includes(member.id)).map((j) => j.id)
  );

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

  const toggleJob = (jobId: number) => {
    setAssignedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTeamIds.length === 0) {
      toast.error("Member must belong to at least one team");
      return;
    }
    onSave({
      memberId: member.id,
      teamIds: permissions.canManageTeams ? selectedTeamIds : undefined,
      assignedJobIds: member.role === "reviewer" ? assignedJobIds : undefined,
    });
  };

  return (
    <Drawer aria-label={`Manage access for ${member.name}`} elevated>
      <Drawer.Header className={s.drawerHeader}>
        <div className={s.drawerHeaderRow}>
          <div className={s.drawerTitleGroup}>
            <h2 className={s.drawerTitle}>
              {member.name}
            </h2>
            <p className={`${s.drawerSubtitle} text-style-caption`}>
              {EMPLOYER_ROLE_LABEL[member.role]} · {member.email}
            </p>
          </div>
          <IconButton ariaLabel="Close access drawer" size="md" onClick={onClose}>
            <XIcon size="md" />
          </IconButton>
        </div>
      </Drawer.Header>

      <Drawer.Body className={s.drawerBody}>
        <form id="member-access-form" className={s.drawerForm} onSubmit={handleSubmit}>
          {permissions.canManageTeams && (
            <div className={s.field}>
              <span className={`${s.fieldLabel} text-style-label-2`}>
                {member.role === "team-admin" ? "Assigned team(s)" : "Team"}
              </span>
              <Dropdown
                variant="form"
                size="lg"
                fullWidth
                label="Select team"
                options={teams.map((t) => ({ value: t.id, label: t.name }))}
                selected={selectedTeamIds}
                multiple={member.role === "team-admin"}
                singleShowsValue={member.role === "reviewer"}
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
          )}

          {member.role === "reviewer" && (
            <div className={s.field}>
              <span className={`${s.fieldLabel} text-style-label-2`}>
                Assigned roles ({assignedJobIds.length})
              </span>
              <p className={`${s.hintText} text-style-caption`}>
                Reviewers can only view these roles and shortlist or reject candidates.
              </p>
              {eligibleJobs.length === 0 ? (
                <p className={`${s.hintText} text-style-caption`}>
                  No open roles in the selected team.
                </p>
              ) : (
                <div className={s.jobChecklist}>
                  {eligibleJobs.map((job) => (
                    <div key={job.id} className={s.jobCheckRow}>
                      <Checkbox
                        label={job.role}
                        checked={assignedJobIds.includes(job.id)}
                        onChange={() => toggleJob(job.id)}
                      />
                      <Badge
                        variant={job.status === "active" ? "success" : "warning"}
                        size="sm"
                      >
                        {job.status === "active" ? "Active" : "Paused"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </form>
      </Drawer.Body>

      <Drawer.Footer className={s.drawerFooter}>
        <div className={s.drawerFooterRow}>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="member-access-form" variant="primary" size="md">
            Save access
          </Button>
        </div>
      </Drawer.Footer>
    </Drawer>
  );
}
