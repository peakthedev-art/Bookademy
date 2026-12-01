import type { ReservationStatus, RuleResult } from "./types";

export type CancellableReservation = {
  userId: number;
  status: ReservationStatus;
  start: Date;
};

export function checkCanCancel(reservation: CancellableReservation, currentUserId: number, now: Date): RuleResult {
  throw new Error("Not implemented");
}
