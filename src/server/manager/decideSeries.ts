import type { Decision } from "@/domain/decision";
import type { ReservationStatus } from "@/domain/types";
import { serviceFailure } from "@/server/reservations/errors";
import type { ServiceFailure } from "@/server/reservations/errors";
import { recordReservationEvent } from "@/server/reservations/history";
import { writeStore } from "@/server/store/store";
import { isManager } from "./requireManager";

export type DecideSeriesResult = { ok: true; status: ReservationStatus; count: number } | ServiceFailure;

const NEW_STATUS: Record<Decision, ReservationStatus> = {
  approve: "approved",
  reject: "rejected",
};

// The manager decides a whole series at once: every pending slot gets the same decision.
// Like R7, a series can no longer be approved once one of its pending slots has started.
export async function decideSeries(
  seriesId: number,
  managerId: number,
  decision: Decision,
  now: Date,
): Promise<DecideSeriesResult> {
  return writeStore((data) => {
    if (!isManager(data, managerId)) {
      return serviceFailure("NOT_MANAGER");
    }
    if (!data.reservationSeries.some((item) => item.id === seriesId)) {
      return serviceFailure("SERIES_NOT_FOUND");
    }
    const pending = data.reservations.filter((item) => item.seriesId === seriesId && item.status === "pending");
    if (pending.length === 0) {
      return serviceFailure("NOT_PENDING");
    }
    if (decision === "approve" && pending.some((item) => item.startAt.getTime() <= now.getTime())) {
      return serviceFailure("START_PASSED");
    }

    const newStatus = NEW_STATUS[decision];
    for (const reservation of pending) {
      reservation.status = newStatus;
      recordReservationEvent(data, {
        reservationId: reservation.id,
        actorId: managerId,
        action: decision === "approve" ? "approved" : "rejected",
        oldStatus: "pending",
        newStatus,
      });
    }
    return { ok: true, status: newStatus, count: pending.length };
  });
}
