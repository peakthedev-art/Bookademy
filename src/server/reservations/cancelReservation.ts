import type { RowDataPacket } from "mysql2/promise";
import { checkCanCancel } from "@/domain/cancellation";
import type { ReservationStatus } from "@/domain/types";
import { withTransaction } from "@/server/transaction";
import { serviceFailure } from "./errors";
import type { ServiceFailure } from "./errors";
import { recordReservationEvent } from "./history";

export type CancelReservationResult = { ok: true } | ServiceFailure;

type ReservationRow = RowDataPacket & { id: number; user_id: number; status: ReservationStatus; start_at: Date };

export async function cancelReservation(
  reservationId: number,
  currentUserId: number,
  now: Date,
): Promise<CancelReservationResult> {
  return withTransaction(async (connection) => {
    const [rows] = await connection.execute<ReservationRow[]>(
      "SELECT id, user_id, status, start_at FROM reservations WHERE id = ? FOR UPDATE",
      [reservationId],
    );
    const reservation = rows[0];
    if (!reservation) {
      return serviceFailure("RESERVATION_NOT_FOUND");
    }

    const rule = checkCanCancel(
      { userId: reservation.user_id, status: reservation.status, start: reservation.start_at },
      currentUserId,
      now,
    );
    if (!rule.ok) {
      return serviceFailure(rule.code);
    }

    await connection.execute("UPDATE reservations SET status = 'cancelled' WHERE id = ?", [reservation.id]);
    await recordReservationEvent(connection, {
      reservationId: reservation.id,
      actorId: currentUserId,
      action: "cancelled",
      oldStatus: reservation.status,
      newStatus: "cancelled",
    });
    return { ok: true };
  });
}
