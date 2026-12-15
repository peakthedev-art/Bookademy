import type { ReservationAction } from "@/server/reservations/history";
import type { ReservationStatus, RoleId } from "@/domain/types";
import { toRoleId } from "@/server/auth/roles";
import type { StoreData, UserRecord } from "@/server/store/records";
import type { Frequency } from "@/domain/recurrence";
import { readStore } from "@/server/store/store";

export type PendingRequest = {
  id: number;
  resourceName: string;
  isLab: boolean;
  requesterName: string;
  requesterRoleId: RoleId;
  start: Date;
  end: Date;
  createdAt: Date;
};

export type PendingSeries = {
  seriesId: number;
  resourceName: string;
  isLab: boolean;
  requesterName: string;
  requesterRoleId: RoleId;
  frequency: Frequency;
  startTime: string;
  endTime: string;
  pendingCount: number;
  firstStart: Date;
  lastStart: Date;
  createdAt: Date;
};

export type HistoryFilters = {
  resourceId: number | null;
  userId: number | null;
  action: ReservationAction | null;
  from: Date | null;
  to: Date | null;
};

export type HistoryEntry = {
  id: number;
  createdAt: Date;
  action: ReservationAction;
  oldStatus: ReservationStatus | null;
  newStatus: ReservationStatus;
  actorName: string;
  requesterName: string;
  resourceName: string;
  resourceIsActive: boolean;
  reservationId: number;
  start: Date;
  end: Date;
};

export type UserOption = {
  id: number;
  label: string;
};

export const HISTORY_LIMIT = 500;

function fullName(user: UserRecord | undefined): string {
  return user ? `${user.name} ${user.surname}` : "";
}

function findUser(data: Readonly<StoreData>, userId: number): UserRecord | undefined {
  return data.users.find((user) => user.id === userId);
}

export async function listPendingRequests(): Promise<PendingRequest[]> {
  return readStore((data) =>
    data.reservations
      .filter((reservation) => reservation.status === "pending" && reservation.seriesId === undefined)
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())
      .flatMap((reservation) => {
        const resource = data.resources.find((item) => item.id === reservation.resourceId);
        const requester = findUser(data, reservation.userId);
        if (!resource || !requester) {
          return [];
        }
        return [
          {
            id: reservation.id,
            resourceName: resource.name,
            isLab: resource.isLab,
            requesterName: fullName(requester),
            requesterRoleId: toRoleId(requester.role),
            start: reservation.startAt,
            end: reservation.endAt,
            createdAt: reservation.createdAt,
          },
        ];
      }),
  );
}

export async function listHistory(filters: HistoryFilters, limit: number = HISTORY_LIMIT): Promise<HistoryEntry[]> {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error(`Invalid history limit: ${limit}`);
  }
  return readStore((data) => {
    const entries: HistoryEntry[] = [];
    for (const event of data.reservationEvents) {
      const reservation = data.reservations.find((item) => item.id === event.reservationId);
      const resource = reservation ? data.resources.find((item) => item.id === reservation.resourceId) : undefined;
      const actor = findUser(data, event.actorId);
      const owner = reservation ? findUser(data, reservation.userId) : undefined;
      if (!reservation || !resource || !actor || !owner) {
        continue;
      }
      const matches =
        (filters.resourceId === null || reservation.resourceId === filters.resourceId) &&
        (filters.userId === null || reservation.userId === filters.userId) &&
        (filters.action === null || event.action === filters.action) &&
        (filters.from === null || event.createdAt >= filters.from) &&
        (filters.to === null || event.createdAt < filters.to);
      if (!matches) {
        continue;
      }
      entries.push({
        id: event.id,
        createdAt: event.createdAt,
        action: event.action,
        oldStatus: event.oldStatus,
        newStatus: event.newStatus,
        actorName: fullName(actor),
        requesterName: fullName(owner),
        resourceName: resource.name,
        resourceIsActive: resource.isActive,
        reservationId: reservation.id,
        start: reservation.startAt,
        end: reservation.endAt,
      });
    }
    entries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return entries.slice(0, limit);
  });
}

export async function listUserOptions(): Promise<UserOption[]> {
  return readStore((data) =>
    [...data.users]
      .sort((a, b) => a.surname.localeCompare(b.surname, "fr") || a.name.localeCompare(b.name, "fr"))
      .map((user) => ({ id: user.id, label: `${user.surname} ${user.name} (${user.email})` })),
  );
}

export async function listPendingSeries(): Promise<PendingSeries[]> {
  return readStore((data) =>
    data.reservationSeries
      .flatMap((series) => {
        const pending = data.reservations
          .filter((reservation) => reservation.seriesId === series.id && reservation.status === "pending")
          .sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
        const resource = data.resources.find((item) => item.id === series.resourceId);
        const requester = findUser(data, series.userId);
        const first = pending[0];
        const last = pending[pending.length - 1];
        if (!resource || !requester || !first || !last) {
          return [];
        }
        return [
          {
            seriesId: series.id,
            resourceName: resource.name,
            isLab: resource.isLab,
            requesterName: fullName(requester),
            requesterRoleId: toRoleId(requester.role),
            frequency: series.frequency,
            startTime: series.startTime,
            endTime: series.endTime,
            pendingCount: pending.length,
            firstStart: first.startAt,
            lastStart: last.startAt,
            createdAt: series.createdAt,
          },
        ];
      })
      .sort((a, b) => a.firstStart.getTime() - b.firstStart.getTime()),
  );
}
