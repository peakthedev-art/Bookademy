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

export type TestResourceOptions = {
  type?: "room" | "equipment";
  isLab?: boolean;
  requiresValidation?: boolean;
  isActive?: boolean;
};

export async function createResource(options: TestResourceOptions = {}): Promise<number> {
  const [result] = await getPool().execute<ResultSetHeader>(
    "INSERT INTO resources (name, type, is_lab, requires_validation, is_active) VALUES (?, ?, ?, ?, ?)",
    [
      `Resource ${randomUUID()}`,
      options.type ?? "room",
      options.isLab ?? false,
      options.requiresValidation ?? false,
      options.isActive ?? true,
    ],
  );
  return result.insertId;
}
