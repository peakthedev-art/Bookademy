import { accept, refuse } from "./errors";
import type { ReservationStatus, RuleResult } from "./types";

export type CancellableReservation = {
  userId: number;
  status: ReservationStatus;
  start: Date;
};

const CANCELLATION_DEADLINE_MS = 24 * 60 * 60 * 1000;
const CANCELLABLE_STATUSES: ReservationStatus[] = ["pending", "approved"];

export function checkCanCancel(reservation: CancellableReservation, currentUserId: number, now: Date): RuleResult {
  if (reservation.userId !== currentUserId) {
    return refuse("NOT_OWNER");
  }
  if (!CANCELLABLE_STATUSES.includes(reservation.status)) {
    return refuse("NOT_CANCELLABLE_STATUS");
  }
  const latestCancellationTime = reservation.start.getTime() - CANCELLATION_DEADLINE_MS;
  if (now.getTime() > latestCancellationTime) {
    return refuse("CANCELLATION_TOO_LATE");
  }
  return accept();
}
