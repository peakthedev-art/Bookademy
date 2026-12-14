import { checkCanCancel } from "@/domain/cancellation";
import { writeStore } from "@/server/store/store";
import { serviceFailure } from "./errors";
import type { ServiceFailure } from "./errors";
import { recordReservationEvent } from "./history";

export type CancelReservationResult = { ok: true } | ServiceFailure;

export async function cancelReservation(
  reservationId: number,
  currentUserId: number,
  now: Date,
): Promise<CancelReservationResult> {
  return writeStore((data) => {
    const reservation = data.reservations.find((item) => item.id === reservationId);
    if (!reservation) {
      return serviceFailure("RESERVATION_NOT_FOUND");
    }

    const rule = checkCanCancel(
      { userId: reservation.userId, status: reservation.status, start: reservation.startAt },
      currentUserId,
      now,
    );
    if (!rule.ok) {
      return serviceFailure(rule.code);
    }

    const oldStatus = reservation.status;
    reservation.status = "cancelled";
    recordReservationEvent(data, {
      reservationId: reservation.id,
      actorId: currentUserId,
      action: "cancelled",
      oldStatus,
      newStatus: "cancelled",
    });
    return { ok: true };
  });
}
