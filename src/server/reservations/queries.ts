import { ROLE } from "@/domain/types";
import type { ReservationStatus, RoleId } from "@/domain/types";
import type { Frequency } from "@/domain/recurrence";
import { readStore } from "@/server/store/store";

export type MyReservation = {
  id: number;
  userId: number;
  resourceName: string;
  resourceType: "room" | "equipment";
  resourceIsLab: boolean;
  start: Date;
  end: Date;
  status: ReservationStatus;
  seriesId: number | undefined;
  seriesFrequency: Frequency | undefined;
};

export type MySeries = {
  id: number;
  resourceName: string;
  frequency: Frequency;
  startTime: string;
  endTime: string;
  firstStart: Date;
  lastStart: Date;
  slotCount: number;
  pendingCount: number;
  approvedCount: number;
  nextStart: Date | null;
};

export type BookableResource = {
  id: number;
  name: string;
  type: "room" | "equipment";
  isLab: boolean;
  requiresValidation: boolean;
};

const TYPE_ORDER = { room: 0, equipment: 1 } as const;

export function compareResources(
  a: { type: "room" | "equipment"; name: string },
  b: { type: "room" | "equipment"; name: string },
): number {
  return TYPE_ORDER[a.type] - TYPE_ORDER[b.type] || a.name.localeCompare(b.name, "fr");
}

export async function listMyReservations(userId: number): Promise<MyReservation[]> {
  return readStore((data) =>
    data.reservations
      .filter((reservation) => reservation.userId === userId)
      .sort((a, b) => b.startAt.getTime() - a.startAt.getTime())
      .flatMap((reservation) => {
        const resource = data.resources.find((item) => item.id === reservation.resourceId);
        if (!resource) {
          return [];
        }
        return [
          {
            id: reservation.id,
            userId: reservation.userId,
            resourceName: resource.name,
            resourceType: resource.type,
            resourceIsLab: resource.isLab,
            start: reservation.startAt,
            end: reservation.endAt,
            status: reservation.status,
            seriesId: reservation.seriesId,
            seriesFrequency: data.reservationSeries.find((series) => series.id === reservation.seriesId)?.frequency,
          },
        ];
      }),
  );
}

export async function listBookableResources(roleId: RoleId): Promise<BookableResource[]> {
  return readStore((data) =>
    data.resources
      .filter((resource) => resource.isActive && (roleId === ROLE.TEACHER || !resource.isLab))
      .sort(compareResources)
      .map((resource) => ({
        id: resource.id,
        name: resource.name,
        type: resource.type,
        isLab: resource.isLab,
        requiresValidation: resource.requiresValidation,
      })),
  );
}

export async function listMySeries(userId: number, now: Date): Promise<MySeries[]> {
  return readStore((data) =>
    data.reservationSeries
      .filter((series) => series.userId === userId)
      .flatMap((series) => {
        const resource = data.resources.find((item) => item.id === series.resourceId);
        const slots = data.reservations
          .filter((reservation) => reservation.seriesId === series.id)
          .sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
        const first = slots[0];
        const last = slots[slots.length - 1];
        if (!resource || !first || !last) {
          return [];
        }
        const next = slots.find(
          (slot) => (slot.status === "pending" || slot.status === "approved") && slot.startAt > now,
        );
        return [
          {
            id: series.id,
            resourceName: resource.name,
            frequency: series.frequency,
            startTime: series.startTime,
            endTime: series.endTime,
            firstStart: first.startAt,
            lastStart: last.startAt,
            slotCount: slots.length,
            pendingCount: slots.filter((slot) => slot.status === "pending").length,
            approvedCount: slots.filter((slot) => slot.status === "approved").length,
            nextStart: next ? next.startAt : null,
          },
        ];
      })
      .sort((a, b) => b.firstStart.getTime() - a.firstStart.getTime()),
  );
}
