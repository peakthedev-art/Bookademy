import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import type { ResultSetHeader } from "mysql2/promise";
import type { RoleId } from "@/domain/types";
import { getPool } from "@/server/db";

export const TEST_PASSWORD = "Test-password-123";

export type TestUser = {
  id: number;
  email: string;
};

export async function createUser(roleId: RoleId): Promise<TestUser> {
  const email = `user-${randomUUID()}@test.local`;
  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 4);
  const [result] = await getPool().execute<ResultSetHeader>(
    "INSERT INTO users (name, surname, role, password, email) VALUES (?, ?, ?, ?, ?)",
    ["Test", "User", roleId, passwordHash, email],
  );
  return { id: result.insertId, email };
}

export async function changeRole(userId: number, roleId: RoleId): Promise<void> {
  await getPool().execute("UPDATE users SET role = ? WHERE id = ?", [roleId, userId]);
}
