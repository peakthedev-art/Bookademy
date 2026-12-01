import { ROLE } from "@/domain/types";
import type { RoleId } from "@/domain/types";

export function toRoleId(value: unknown): RoleId {
  if (value === ROLE.STUDENT || value === ROLE.TEACHER || value === ROLE.MANAGER) {
    return value;
  }
  throw new Error(`Unknown role id in database: ${String(value)}`);
}

export function getHomePath(roleId: RoleId): string {
  return roleId === ROLE.MANAGER ? "/manager/requests" : "/reservations";
}
