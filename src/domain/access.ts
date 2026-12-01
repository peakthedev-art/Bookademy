import type { RoleId, RuleResult } from "./types";

export type ReservableResource = {
  isLab: boolean;
  isActive: boolean;
};

export function checkCanReserve(roleId: RoleId, resource: ReservableResource): RuleResult {
  throw new Error("Not implemented");
}
