import type { PoolConnection } from "mysql2/promise";
import type { ReservationStatus } from "@/domain/types";

export type ReservationAction = "requested" | "approved" | "rejected" | "cancelled";

export type ReservationEvent = {
  reservationId: number;
  actorId: number;
  action: ReservationAction;
  oldStatus: ReservationStatus | null;
  newStatus: ReservationStatus;
};

export async function recordReservationEvent(connection: PoolConnection, event: ReservationEvent): Promise<void> {
  await connection.execute(
    `INSERT INTO reservation_events (reservation_id, actor_id, action, old_status, new_status)
     VALUES (?, ?, ?, ?, ?)`,
    [event.reservationId, event.actorId, event.action, event.oldStatus, event.newStatus],
  );
}
