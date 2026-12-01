import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { RULE_MESSAGES } from "@/domain/errors";
import { checkNewPassword } from "@/domain/passwordReset";
import { checkProfileInput, isEmailChange, normalizeEmail } from "@/domain/profile";
import type { ProfileInput } from "@/domain/profile";
import type { RuleErrorCode } from "@/domain/types";
import { getPool } from "@/server/db";
import { hashPassword, passwordMatches } from "@/server/password/passwordHash";
import { withTransaction } from "@/server/transaction";

export type Profile = ProfileInput & { id: number };

export type ProfileResult = { ok: true } | { ok: false; code: RuleErrorCode | "USER_NOT_FOUND"; message: string };

type UserRow = RowDataPacket & { id: number; name: string; surname: string; email: string; password: string };

function failure(code: RuleErrorCode): ProfileResult {
  return { ok: false, code, message: RULE_MESSAGES[code] };
}

const USER_NOT_FOUND: ProfileResult = { ok: false, code: "USER_NOT_FOUND", message: "Utilisateur introuvable." };

function isDuplicateEntry(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

async function lockUser(connection: PoolConnection, userId: number): Promise<UserRow | null> {
  const [rows] = await connection.execute<UserRow[]>(
    "SELECT id, name, surname, email, password FROM users WHERE id = ? FOR UPDATE",
    [userId],
  );
  return rows[0] ?? null;
}

export async function getProfile(userId: number): Promise<Profile | null> {
  const [rows] = await getPool().execute<UserRow[]>("SELECT id, name, surname, email FROM users WHERE id = ?", [userId]);
  const row = rows[0];
  return row ? { id: row.id, name: row.name, surname: row.surname, email: row.email } : null;
}

export async function updateProfile(userId: number, input: ProfileInput, currentPassword: string): Promise<ProfileResult> {
  const rule = checkProfileInput(input);
  if (!rule.ok) {
    return failure(rule.code);
  }
  try {
    return await withTransaction(async (connection) => {
      const user = await lockUser(connection, userId);
      if (!user) {
        return USER_NOT_FOUND;
      }
      if (isEmailChange(user.email, input.email) && !(await passwordMatches(currentPassword, user.password))) {
        return failure("CURRENT_PASSWORD_INCORRECT");
      }
      await connection.execute("UPDATE users SET name = ?, surname = ?, email = ? WHERE id = ?", [
        input.name.trim(),
        input.surname.trim(),
        normalizeEmail(input.email),
        userId,
      ]);
      return { ok: true };
    });
  } catch (error) {
    if (isDuplicateEntry(error)) {
      return failure("EMAIL_TAKEN");
    }
    throw error;
  }
}

export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string,
  confirmation: string,
): Promise<ProfileResult> {
  const rule = checkNewPassword(newPassword, confirmation);
  if (!rule.ok) {
    return failure(rule.code);
  }
  return withTransaction(async (connection) => {
    const user = await lockUser(connection, userId);
    if (!user) {
      return USER_NOT_FOUND;
    }
    if (!(await passwordMatches(currentPassword, user.password))) {
      return failure("CURRENT_PASSWORD_INCORRECT");
    }
    if (newPassword === currentPassword) {
      return failure("PASSWORD_UNCHANGED");
    }
    await connection.execute("UPDATE users SET password = ? WHERE id = ?", [await hashPassword(newPassword), userId]);
    return { ok: true };
  });
}
