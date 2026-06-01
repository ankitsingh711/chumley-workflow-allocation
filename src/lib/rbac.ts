import type { RoleCode } from "@prisma/client";

export const roleLabels: Record<RoleCode, string> = {
  SUPER_ADMIN: "Super Admin",
  HR_ADMIN: "HR Admin",
  SECTOR_MANAGER: "Sector Manager",
  EMPLOYEE: "Employee"
};

const roleRank: Record<RoleCode, number> = {
  EMPLOYEE: 1,
  SECTOR_MANAGER: 2,
  HR_ADMIN: 3,
  SUPER_ADMIN: 4
};

export function hasRole(userRoles: readonly RoleCode[] | undefined, allowed: readonly RoleCode[]) {
  if (!userRoles?.length) return false;
  return userRoles.some((role) => allowed.includes(role));
}

export function hasMinimumRole(userRoles: readonly RoleCode[] | undefined, minimum: RoleCode) {
  if (!userRoles?.length) return false;
  return userRoles.some((role) => roleRank[role] >= roleRank[minimum]);
}
