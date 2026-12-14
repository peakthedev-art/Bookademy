import type { ReservationStatus } from "@/domain/types";
import type { ReservationAction, StoreData } from "@/server/store/records";
import { takeNextId } from "@/server/store/store";

export type { ReservationAction } from "@/server/store/records";

export type ReservationEvent = {
  reservationId: number;
  actorId: number;
  action: ReservationAction;
  oldStatus: ReservationStatus | null;
  newStatus: ReservationStatus;
};

export function recordReservationEvent(data: StoreData, event: ReservationEvent): void {
  data.reservationEvents.push({ id: takeNextId(data, "reservationEvents"), ...event, createdAt: new Date() });
}
