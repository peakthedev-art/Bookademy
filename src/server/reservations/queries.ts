import type { RowDataPacket } from "mysql2/promise";
import { ROLE } from "@/domain/types";
import type { ReservationStatus, RoleId } from "@/domain/types";
import { getPool } from "@/server/db";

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

type MyReservationRow = RowDataPacket & {
  id: number;
  user_id: number;
  resource_name: string;
  resource_type: "room" | "equipment";
  resource_is_lab: number;
  start_at: Date;
  end_at: Date;
  status: ReservationStatus;
};

type ResourceRow = RowDataPacket & {
  id: number;
  name: string;
  type: "room" | "equipment";
  is_lab: number;
  requires_validation: number;
};

export async function listMyReservations(userId: number): Promise<MyReservation[]> {
  const [rows] = await getPool().execute<MyReservationRow[]>(
    `SELECT reservations.id, reservations.user_id, resources.name AS resource_name, resources.type AS resource_type,
            resources.is_lab AS resource_is_lab, reservations.start_at, reservations.end_at, reservations.status
       FROM reservations
       JOIN resources ON resources.id = reservations.resource_id
      WHERE reservations.user_id = ?
      ORDER BY reservations.start_at DESC`,
    [userId],
  );
  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    resourceName: row.resource_name,
    resourceType: row.resource_type,
    resourceIsLab: row.resource_is_lab === 1,
    start: row.start_at,
    end: row.end_at,
    status: row.status,
  }));
}

export async function listBookableResources(roleId: RoleId): Promise<BookableResource[]> {
  const labFilter = roleId === ROLE.TEACHER ? "" : "AND is_lab = FALSE";
  const [rows] = await getPool().execute<ResourceRow[]>(
    `SELECT id, name, type, is_lab, requires_validation
       FROM resources
      WHERE is_active = TRUE ${labFilter}
      ORDER BY type, name`,
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    type: row.type,
    isLab: row.is_lab === 1,
    requiresValidation: row.requires_validation === 1,
  }));
}
