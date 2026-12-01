import type { RowDataPacket } from "mysql2/promise";
import { checkCanDecide } from "@/domain/decision";
import type { Decision } from "@/domain/decision";
import type { ReservationStatus } from "@/domain/types";
import { serviceFailure } from "@/server/reservations/errors";
import type { ServiceFailure } from "@/server/reservations/errors";
import { recordReservationEvent } from "@/server/reservations/history";
import { withTransaction } from "@/server/transaction";
import { isManager } from "./requireManager";

export type DecideReservationResult = { ok: true; status: ReservationStatus } | ServiceFailure;

type ReservationRow = RowDataPacket & { id: number; status: ReservationStatus; start_at: Date };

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
  return withTransaction(async (connection) => {
    if (!(await isManager(connection, managerId))) {
      return serviceFailure("NOT_MANAGER");
    }

    const [rows] = await connection.execute<ReservationRow[]>(
      "SELECT id, status, start_at FROM reservations WHERE id = ? FOR UPDATE",
      [reservationId],
    );
    const reservation = rows[0];
    if (!reservation) {
      return serviceFailure("RESERVATION_NOT_FOUND");
    }

    const rule = checkCanDecide({ status: reservation.status, start: reservation.start_at }, decision, now);
    if (!rule.ok) {
      return serviceFailure(rule.code);
    }

    const newStatus = NEW_STATUS[decision];
    await connection.execute("UPDATE reservations SET status = ? WHERE id = ?", [newStatus, reservation.id]);
    await recordReservationEvent(connection, {
      reservationId: reservation.id,
      actorId: managerId,
      action: EVENT_ACTION[decision],
      oldStatus: reservation.status,
      newStatus,
    });
    return { ok: true, status: newStatus };
  });
}
