import { accept, refuse } from "./errors";
import { blocksSlot } from "./overlap";
import { ROLE } from "./types";
import type { ReservationStatus, RoleId, RuleResult } from "./types";

export type QuotaReservation = {
  status: ReservationStatus;
  end: Date;
};

const QUOTA_BY_ROLE: Record<RoleId, number> = {
  [ROLE.STUDENT]: 2,
  [ROLE.TEACHER]: 5,
  [ROLE.MANAGER]: 0,
};

export function getQuota(roleId: RoleId): number {
  return QUOTA_BY_ROLE[roleId];
}

export function isActive(reservation: QuotaReservation, now: Date): boolean {
  return blocksSlot(reservation.status) && reservation.end.getTime() > now.getTime();
}

export function checkQuota(roleId: RoleId, reservations: QuotaReservation[], now: Date): RuleResult {
  const activeCount = reservations.filter((reservation) => isActive(reservation, now)).length;
  return activeCount < getQuota(roleId) ? accept() : refuse("QUOTA_REACHED");
}
