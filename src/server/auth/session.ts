import type { RoleId } from "@/domain/types";
import { readStore, takeNextId, writeStore } from "@/server/store/store";
import { toRoleId } from "./roles";
import { generateToken, hashToken } from "./tokens";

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

export function generateSessionToken(): string {
  return generateToken();
}

export function hashSessionToken(token: string): string {
  return hashToken(token);
}

export async function createSession(userId: number, now: Date): Promise<NewSession> {
  const token = generateSessionToken();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS);
  await writeStore((data) => {
    data.sessions = data.sessions.filter((session) => session.userId !== userId || session.expiresAt > now);
    data.sessions.push({
      id: takeNextId(data, "sessions"),
      userId,
      tokenHash: hashSessionToken(token),
      expiresAt,
      createdAt: now,
    });
  });
  return { token, expiresAt };
}

export async function getUserBySessionToken(token: string, now: Date): Promise<CurrentUser | null> {
  const tokenHash = hashSessionToken(token);
  return readStore((data) => {
    const session = data.sessions.find((item) => item.tokenHash === tokenHash && item.expiresAt > now);
    const user = session ? data.users.find((item) => item.id === session.userId) : undefined;
    if (!user) {
      return null;
    }
    return { id: user.id, name: user.name, surname: user.surname, email: user.email, roleId: toRoleId(user.role) };
  });
}

export async function deleteSession(token: string): Promise<void> {
  const tokenHash = hashSessionToken(token);
  await writeStore((data) => {
    data.sessions = data.sessions.filter((session) => session.tokenHash !== tokenHash);
  });
}
