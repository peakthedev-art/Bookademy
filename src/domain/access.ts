import { accept, refuse } from "./errors";
import { ROLE } from "./types";
import type { RoleId, RuleResult } from "./types";

export type ReservableResource = {
  isLab: boolean;
  isActive: boolean;
};

export function checkCanReserve(roleId: RoleId, resource: ReservableResource): RuleResult {
  if (roleId === ROLE.MANAGER) {
    return refuse("ROLE_CANNOT_RESERVE");
  }
  if (!resource.isActive) {
    return refuse("RESOURCE_INACTIVE");
  }
  if (resource.isLab && roleId !== ROLE.TEACHER) {
    return refuse("LAB_TEACHERS_ONLY");
  }
  return accept();
}
