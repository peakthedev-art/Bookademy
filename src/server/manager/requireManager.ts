import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { ROLE } from "@/domain/types";

type RoleRow = RowDataPacket & { role: number };

export async function isManager(connection: PoolConnection, userId: number): Promise<boolean> {
  const [rows] = await connection.execute<RoleRow[]>("SELECT role FROM users WHERE id = ?", [userId]);
  return rows[0]?.role === ROLE.MANAGER;
}
