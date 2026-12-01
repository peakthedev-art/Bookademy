import type { RowDataPacket } from "mysql2/promise";
import type { ReservationAction } from "@/server/reservations/history";
import type { ReservationStatus, RoleId } from "@/domain/types";
import { toRoleId } from "@/server/auth/roles";
import { getPool } from "@/server/db";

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

type PendingRow = RowDataPacket & {
  id: number;
  resource_name: string;
  is_lab: number;
  name: string;
  surname: string;
  role: number;
  start_at: Date;
  end_at: Date;
  created_at: Date;
};

type HistoryRow = RowDataPacket & {
  id: number;
  created_at: Date;
  action: ReservationAction;
  old_status: ReservationStatus | null;
  new_status: ReservationStatus;
  actor_name: string;
  actor_surname: string;
  owner_name: string;
  owner_surname: string;
  resource_name: string;
  resource_is_active: number;
  reservation_id: number;
  start_at: Date;
  end_at: Date;
};

type UserRow = RowDataPacket & { id: number; name: string; surname: string; email: string };

export async function listPendingRequests(): Promise<PendingRequest[]> {
  const [rows] = await getPool().execute<PendingRow[]>(
    `SELECT reservations.id, resources.name AS resource_name, resources.is_lab,
            users.name, users.surname, users.role,
            reservations.start_at, reservations.end_at, reservations.created_at
       FROM reservations
       JOIN resources ON resources.id = reservations.resource_id
       JOIN users ON users.id = reservations.user_id
      WHERE reservations.status = 'pending'
      ORDER BY reservations.start_at`,
  );
  return rows.map((row) => ({
    id: row.id,
    resourceName: row.resource_name,
    isLab: row.is_lab === 1,
    requesterName: `${row.name} ${row.surname}`,
    requesterRoleId: toRoleId(row.role),
    start: row.start_at,
    end: row.end_at,
    createdAt: row.created_at,
  }));
}

export async function listHistory(filters: HistoryFilters, limit: number = HISTORY_LIMIT): Promise<HistoryEntry[]> {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error(`Invalid history limit: ${limit}`);
  }
  const conditions: string[] = [];
  const params: (number | string | Date)[] = [];
  if (filters.resourceId !== null) {
    conditions.push("reservations.resource_id = ?");
    params.push(filters.resourceId);
  }
  if (filters.userId !== null) {
    conditions.push("reservations.user_id = ?");
    params.push(filters.userId);
  }
  if (filters.action !== null) {
    conditions.push("reservation_events.action = ?");
    params.push(filters.action);
  }
  if (filters.from !== null) {
    conditions.push("reservation_events.created_at >= ?");
    params.push(filters.from);
  }
  if (filters.to !== null) {
    conditions.push("reservation_events.created_at < ?");
    params.push(filters.to);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const [rows] = await getPool().execute<HistoryRow[]>(
    `SELECT reservation_events.id, reservation_events.created_at, reservation_events.action,
            reservation_events.old_status, reservation_events.new_status,
            actor.name AS actor_name, actor.surname AS actor_surname,
            owner.name AS owner_name, owner.surname AS owner_surname,
            resources.name AS resource_name, resources.is_active AS resource_is_active,
            reservations.id AS reservation_id, reservations.start_at, reservations.end_at
       FROM reservation_events
       JOIN reservations ON reservations.id = reservation_events.reservation_id
       JOIN resources ON resources.id = reservations.resource_id
       JOIN users AS actor ON actor.id = reservation_events.actor_id
       JOIN users AS owner ON owner.id = reservations.user_id
       ${where}
      ORDER BY reservation_events.created_at DESC, reservation_events.id DESC
      LIMIT ${limit}`,
    params,
  );
  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    action: row.action,
    oldStatus: row.old_status,
    newStatus: row.new_status,
    actorName: `${row.actor_name} ${row.actor_surname}`,
    requesterName: `${row.owner_name} ${row.owner_surname}`,
    resourceName: row.resource_name,
    resourceIsActive: row.resource_is_active === 1,
    reservationId: row.reservation_id,
    start: row.start_at,
    end: row.end_at,
  }));
}

export async function listUserOptions(): Promise<UserOption[]> {
  const [rows] = await getPool().execute<UserRow[]>("SELECT id, name, surname, email FROM users ORDER BY surname, name");
  return rows.map((row) => ({ id: row.id, label: `${row.surname} ${row.name} (${row.email})` }));
}
