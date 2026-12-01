import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { checkCanReserve } from "@/domain/access";
import { checkResourceAvailable, checkUserAvailable } from "@/domain/overlap";
import type { BookedSlot } from "@/domain/overlap";
import { checkQuota } from "@/domain/quota";
import { getInitialStatus } from "@/domain/reservationStatus";
import { checkDuration, checkStartInFuture } from "@/domain/timeRange";
import type { ReservationStatus, RuleResult, TimeSlot } from "@/domain/types";
import { toRoleId } from "@/server/auth/roles";
import { withTransaction } from "@/server/transaction";
import { serviceFailure } from "./errors";
import type { ServiceFailure } from "./errors";
import { recordReservationEvent } from "./history";

export type CreateReservationInput = {
  userId: number;
  resourceId: number;
  slot: TimeSlot;
};

export type CreateReservationResult = { ok: true; reservationId: number; status: ReservationStatus } | ServiceFailure;

type UserRow = RowDataPacket & { id: number; role: number };
type ResourceRow = RowDataPacket & { id: number; is_lab: number; is_active: number; requires_validation: number };
type SlotRow = RowDataPacket & { status: ReservationStatus; start_at: Date; end_at: Date };

const BLOCKING_STATUSES_SQL = "status IN ('pending', 'approved')";

function firstFailure(results: RuleResult[]): ServiceFailure | null {
  for (const result of results) {
    if (!result.ok) {
      return serviceFailure(result.code);
    }
  }
  return null;
}

function toBookedSlots(rows: SlotRow[]): BookedSlot[] {
  return rows.map((row) => ({ status: row.status, start: row.start_at, end: row.end_at }));
}

async function lockUser(connection: PoolConnection, userId: number): Promise<UserRow | null> {
  const [rows] = await connection.execute<UserRow[]>("SELECT id, role FROM users WHERE id = ? FOR UPDATE", [userId]);
  return rows[0] ?? null;
}

async function lockResource(connection: PoolConnection, resourceId: number): Promise<ResourceRow | null> {
  const [rows] = await connection.execute<ResourceRow[]>(
    "SELECT id, is_lab, is_active, requires_validation FROM resources WHERE id = ? FOR UPDATE",
    [resourceId],
  );
  return rows[0] ?? null;
}

async function findUserActiveReservations(connection: PoolConnection, userId: number, now: Date): Promise<SlotRow[]> {
  const [rows] = await connection.execute<SlotRow[]>(
    `SELECT status, start_at, end_at FROM reservations
      WHERE user_id = ? AND ${BLOCKING_STATUSES_SQL} AND end_at > ?`,
    [userId, now],
  );
  return rows;
}

async function findResourceOverlaps(connection: PoolConnection, resourceId: number, slot: TimeSlot): Promise<SlotRow[]> {
  const [rows] = await connection.execute<SlotRow[]>(
    `SELECT status, start_at, end_at FROM reservations
      WHERE resource_id = ? AND ${BLOCKING_STATUSES_SQL} AND start_at < ? AND end_at > ?`,
    [resourceId, slot.end, slot.start],
  );
  return rows;
}

async function insertReservation(
  connection: PoolConnection,
  input: CreateReservationInput,
  status: ReservationStatus,
): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    "INSERT INTO reservations (user_id, resource_id, start_at, end_at, status) VALUES (?, ?, ?, ?, ?)",
    [input.userId, input.resourceId, input.slot.start, input.slot.end, status],
  );
  return result.insertId;
}

export async function createReservation(input: CreateReservationInput, now: Date): Promise<CreateReservationResult> {
  const inputFailure = firstFailure([checkDuration(input.slot), checkStartInFuture(input.slot.start, now)]);
  if (inputFailure) {
    return inputFailure;
  }

  return withTransaction(async (connection) => {
    const user = await lockUser(connection, input.userId);
    if (!user) {
      return serviceFailure("USER_NOT_FOUND");
    }
    const resource = await lockResource(connection, input.resourceId);
    if (!resource) {
      return serviceFailure("RESOURCE_NOT_FOUND");
    }

    const roleId = toRoleId(user.role);
    const userReservations = toBookedSlots(await findUserActiveReservations(connection, user.id, now));
    const resourceOverlaps = toBookedSlots(await findResourceOverlaps(connection, resource.id, input.slot));

    const ruleFailure = firstFailure([
      checkCanReserve(roleId, { isLab: resource.is_lab === 1, isActive: resource.is_active === 1 }),
      checkQuota(roleId, userReservations, now),
      checkUserAvailable(input.slot, userReservations),
      checkResourceAvailable(input.slot, resourceOverlaps),
    ]);
    if (ruleFailure) {
      return ruleFailure;
    }

    const status = getInitialStatus(resource.requires_validation === 1);
    const reservationId = await insertReservation(connection, input, status);
    await recordReservationEvent(connection, {
      reservationId,
      actorId: user.id,
      action: "requested",
      oldStatus: null,
      newStatus: status,
    });
    return { ok: true, reservationId, status };
  });
}
