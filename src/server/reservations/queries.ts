import { ROLE } from "@/domain/types";
import type { ReservationStatus, RoleId } from "@/domain/types";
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
