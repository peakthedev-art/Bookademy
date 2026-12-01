import type { ReservationStatus, RuleResult } from "./types";

export type Decision = "approve" | "reject";

export type DecidableReservation = {
  status: ReservationStatus;
  start: Date;
};

export function checkCanDecide(reservation: DecidableReservation, decision: Decision, now: Date): RuleResult {
  throw new Error("Not implemented");
}
