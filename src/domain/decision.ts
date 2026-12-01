import { accept, refuse } from "./errors";
import type { ReservationStatus, RuleResult } from "./types";

export type Decision = "approve" | "reject";

export type DecidableReservation = {
  status: ReservationStatus;
  start: Date;
};

export function checkCanDecide(reservation: DecidableReservation, decision: Decision, now: Date): RuleResult {
  if (reservation.status !== "pending") {
    return refuse("NOT_PENDING");
  }
  const startHasPassed = reservation.start.getTime() <= now.getTime();
  if (decision === "approve" && startHasPassed) {
    return refuse("START_PASSED");
  }
  return accept();
}
