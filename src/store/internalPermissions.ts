import type { InternalAdminRole, InternalTeamMember } from "./marketplace.types";

export const INTERNAL_ROLE_LABEL: Record<InternalAdminRole, string> = {
  "super-admin": "Super Admin",
  "vetting-specialist": "Vetting Specialist",
  "account-manager": "Account Manager",
  "finance-admin": "Finance Admin",
};

export interface InternalPermissions {
  role: InternalAdminRole;
  canVetCandidates: boolean;
  canProxyCandidates: boolean;
  canManageEmployers: boolean;
  canManagePlansAndCredits: boolean;
  canManageRoles: boolean;
  canManageRecruiters: boolean;
  canResolveEscalations: boolean;
  canManageFinance: boolean;
  canManageInternalTeam: boolean;
}

export function getInternalPermissions(
  member: Pick<InternalTeamMember, "role">
): InternalPermissions {
  const isSuper = member.role === "super-admin";
  const isVetting = member.role === "vetting-specialist";
  const isAM = member.role === "account-manager";
  const isFinance = member.role === "finance-admin";

  return {
    role: member.role,
    canVetCandidates: isSuper || isVetting || isAM,
    canProxyCandidates: isSuper || isAM,
    canManageEmployers: isSuper || isAM,
    canManagePlansAndCredits: isSuper || isAM || isFinance,
    canManageRoles: isSuper || isAM,
    canManageRecruiters: isSuper || isAM || isFinance,
    canResolveEscalations: isSuper || isAM || isVetting || isFinance,
    canManageFinance: isSuper || isFinance,
    canManageInternalTeam: isSuper,
  };
}
