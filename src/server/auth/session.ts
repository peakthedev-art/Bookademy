import { createHash, randomBytes } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import type { RoleId } from "@/domain/types";
import { getPool } from "@/server/db";
import { toRoleId } from "./roles";

export const SESSION_COOKIE_NAME = "bookademy_session";
export const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export type CurrentUser = {
  id: number;
  name: string;
  surname: string;
  email: string;
  roleId: RoleId;
};

export type NewSession = {
  token: string;
  expiresAt: Date;
};

type SessionUserRow = RowDataPacket & {
  id: number;
  name: string;
  surname: string;
  email: string;
  role: number;
};

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: number, now: Date): Promise<NewSession> {
  const token = generateSessionToken();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS);
  const pool = getPool();
  await pool.execute("DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?", [userId, now]);
  await pool.execute("INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)", [
    userId,
    hashSessionToken(token),
    expiresAt,
  ]);
  return { token, expiresAt };
}

export async function getUserBySessionToken(token: string, now: Date): Promise<CurrentUser | null> {
  const [rows] = await getPool().execute<SessionUserRow[]>(
    `SELECT users.id, users.name, users.surname, users.email, users.role
       FROM sessions
       JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
    [hashSessionToken(token), now],
  );
  const row = rows[0];
  if (!row) {
    return null;
  }
  return { id: row.id, name: row.name, surname: row.surname, email: row.email, roleId: toRoleId(row.role) };
}

export async function deleteSession(token: string): Promise<void> {
  await getPool().execute("DELETE FROM sessions WHERE token_hash = ?", [hashSessionToken(token)]);
}
