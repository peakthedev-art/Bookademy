import { checkCanDecide } from "@/domain/decision";
import type { Decision } from "@/domain/decision";
import type { ReservationStatus } from "@/domain/types";
import { serviceFailure } from "@/server/reservations/errors";
import type { ServiceFailure } from "@/server/reservations/errors";
import { recordReservationEvent } from "@/server/reservations/history";
import { writeStore } from "@/server/store/store";
import { isManager } from "./requireManager";

export type DecideReservationResult = { ok: true; status: ReservationStatus } | ServiceFailure;

const NEW_STATUS: Record<Decision, ReservationStatus> = {
  approve: "approved",
  reject: "rejected",
};

const EVENT_ACTION = {
  approve: "approved",
  reject: "rejected",
} as const;

export async function decideReservation(
  reservationId: number,
  managerId: number,
  decision: Decision,
  now: Date,
): Promise<DecideReservationResult> {
  return writeStore((data) => {
    if (!isManager(data, managerId)) {
      return serviceFailure("NOT_MANAGER");
    }

    const reservation = data.reservations.find((item) => item.id === reservationId);
    if (!reservation) {
      return serviceFailure("RESERVATION_NOT_FOUND");
    }
    if (reservation.seriesId !== undefined) {
      return serviceFailure("SERIES_DECIDED_TOGETHER");
    }

    const rule = checkCanDecide({ status: reservation.status, start: reservation.startAt }, decision, now);
    if (!rule.ok) {
      return serviceFailure(rule.code);
    }

    const oldStatus = reservation.status;
    const newStatus = NEW_STATUS[decision];
    reservation.status = newStatus;
    recordReservationEvent(data, {
      reservationId: reservation.id,
      actorId: managerId,
      action: EVENT_ACTION[decision],
      oldStatus,
      newStatus,
    });
    return { ok: true, status: newStatus };
  });
}
