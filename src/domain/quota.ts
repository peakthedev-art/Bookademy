import type { ReservationStatus, RoleId, RuleResult } from "./types";

export type QuotaReservation = {
  status: ReservationStatus;
  end: Date;
};

export function getQuota(roleId: RoleId): number {
  throw new Error("Not implemented");
}

export function isActive(reservation: QuotaReservation, now: Date): boolean {
  throw new Error("Not implemented");
}

export function checkQuota(roleId: RoleId, reservations: QuotaReservation[], now: Date): RuleResult {
  throw new Error("Not implemented");
}
