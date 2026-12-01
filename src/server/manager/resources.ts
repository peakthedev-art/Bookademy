import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { checkResourceEdit, checkResourceInput, getRemovalMode } from "@/domain/resources";
import type { RemovalMode, ResourceInput, ResourceType } from "@/domain/resources";
import { getPool } from "@/server/db";
import { serviceFailure } from "@/server/reservations/errors";
import type { ServiceFailure } from "@/server/reservations/errors";
import { withTransaction } from "@/server/transaction";
import { isManager } from "./requireManager";

export type Resource = ResourceInput & {
  id: number;
  isActive: boolean;
};

export type ResourceWriteResult = { ok: true; resourceId: number } | ServiceFailure;
export type RemoveResourceResult = { ok: true; mode: RemovalMode } | ServiceFailure;

type ResourceRow = RowDataPacket & {
  id: number;
  name: string;
  type: ResourceType;
  is_lab: number;
  requires_validation: number;
  is_active: number;
};

type CountRow = RowDataPacket & { total: number };

const RESOURCE_COLUMNS = "id, name, type, is_lab, requires_validation, is_active";

function toResource(row: ResourceRow): Resource {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    isLab: row.is_lab === 1,
    requiresValidation: row.requires_validation === 1,
    isActive: row.is_active === 1,
  };
}

function isDuplicateNameError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

async function mapDuplicateName(work: () => Promise<ResourceWriteResult>): Promise<ResourceWriteResult> {
  try {
    return await work();
  } catch (error) {
    if (isDuplicateNameError(error)) {
      return serviceFailure("RESOURCE_NAME_TAKEN");
    }
    throw error;
  }
}

async function lockResource(connection: PoolConnection, resourceId: number): Promise<Resource | null> {
  const [rows] = await connection.execute<ResourceRow[]>(
    `SELECT ${RESOURCE_COLUMNS} FROM resources WHERE id = ? FOR UPDATE`,
    [resourceId],
  );
  const row = rows[0];
  return row ? toResource(row) : null;
}

async function countReservations(connection: PoolConnection, resourceId: number, activeOnlyAt?: Date): Promise<number> {
  const activeFilter = activeOnlyAt ? "AND status IN ('pending', 'approved') AND end_at > ?" : "";
  const params: (number | Date)[] = activeOnlyAt ? [resourceId, activeOnlyAt] : [resourceId];
  const [rows] = await connection.execute<CountRow[]>(
    `SELECT COUNT(*) AS total FROM reservations WHERE resource_id = ? ${activeFilter}`,
    params,
  );
  return Number(rows[0]?.total ?? 0);
}

export async function listAllResources(): Promise<Resource[]> {
  const [rows] = await getPool().execute<ResourceRow[]>(
    `SELECT ${RESOURCE_COLUMNS} FROM resources ORDER BY is_active DESC, type, name`,
  );
  return rows.map(toResource);
}

export async function findResource(resourceId: number): Promise<Resource | null> {
  const [rows] = await getPool().execute<ResourceRow[]>(`SELECT ${RESOURCE_COLUMNS} FROM resources WHERE id = ?`, [
    resourceId,
  ]);
  const row = rows[0];
  return row ? toResource(row) : null;
}

export async function createResource(input: ResourceInput, managerId: number): Promise<ResourceWriteResult> {
  const rule = checkResourceInput(input);
  if (!rule.ok) {
    return serviceFailure(rule.code);
  }
  return mapDuplicateName(() =>
    withTransaction(async (connection) => {
      if (!(await isManager(connection, managerId))) {
        return serviceFailure("NOT_MANAGER");
      }
      const [result] = await connection.execute<ResultSetHeader>(
        "INSERT INTO resources (name, type, is_lab, requires_validation) VALUES (?, ?, ?, ?)",
        [input.name.trim(), input.type, input.isLab, input.requiresValidation],
      );
      return { ok: true, resourceId: result.insertId };
    }),
  );
}

export async function updateResource(
  resourceId: number,
  input: ResourceInput,
  managerId: number,
  now: Date,
): Promise<ResourceWriteResult> {
  const rule = checkResourceInput(input);
  if (!rule.ok) {
    return serviceFailure(rule.code);
  }
  return mapDuplicateName(() =>
    withTransaction(async (connection) => {
      if (!(await isManager(connection, managerId))) {
        return serviceFailure("NOT_MANAGER");
      }
      const current = await lockResource(connection, resourceId);
      if (!current) {
        return serviceFailure("RESOURCE_NOT_FOUND");
      }
      const hasActiveReservations = (await countReservations(connection, resourceId, now)) > 0;
      const editRule = checkResourceEdit(current, input, hasActiveReservations);
      if (!editRule.ok) {
        return serviceFailure(editRule.code);
      }
      await connection.execute(
        "UPDATE resources SET name = ?, type = ?, is_lab = ?, requires_validation = ? WHERE id = ?",
        [input.name.trim(), input.type, input.isLab, input.requiresValidation, resourceId],
      );
      return { ok: true, resourceId };
    }),
  );
}

export async function removeResource(resourceId: number, managerId: number): Promise<RemoveResourceResult> {
  return withTransaction(async (connection) => {
    if (!(await isManager(connection, managerId))) {
      return serviceFailure("NOT_MANAGER");
    }
    const resource = await lockResource(connection, resourceId);
    if (!resource) {
      return serviceFailure("RESOURCE_NOT_FOUND");
    }
    const mode = getRemovalMode(await countReservations(connection, resourceId));
    if (mode === "delete") {
      await connection.execute("DELETE FROM resources WHERE id = ?", [resourceId]);
    } else {
      await connection.execute("UPDATE resources SET is_active = FALSE WHERE id = ?", [resourceId]);
    }
    return { ok: true, mode };
  });
}
