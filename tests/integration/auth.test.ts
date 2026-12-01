import type { RowDataPacket } from "mysql2/promise";
import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import { checkAccess } from "@/server/auth/access";
import { authenticate, INVALID_CREDENTIALS_MESSAGE } from "@/server/auth/login";
import {
  createSession,
  deleteSession,
  getUserBySessionToken,
  hashSessionToken,
  SESSION_DURATION_MS,
} from "@/server/auth/session";
import { getPool } from "@/server/db";
import { changeRole, createUser, TEST_PASSWORD } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");
const ONE_MINUTE_MS = 60 * 1000;

async function loginToken(email: string): Promise<string> {
  const result = await authenticate(email, TEST_PASSWORD, now);
  if (!result.ok) {
    throw new Error(`Login failed in test: ${result.message}`);
  }
  return result.token;
}

describe("Auth – login", () => {
  it("Login: a correct e-mail and password open a session and return the user's role", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const result = await authenticate(teacher.email, TEST_PASSWORD, now);
    expect(result).toMatchObject({ ok: true, roleId: ROLE.TEACHER });
  });

  it("Login: an unknown e-mail and a wrong password give exactly the same error message", async () => {
    const student = await createUser(ROLE.STUDENT);
    const unknownEmail = await authenticate("nobody@test.local", TEST_PASSWORD, now);
    const wrongPassword = await authenticate(student.email, "wrong-password", now);
    expect(unknownEmail).toEqual({ ok: false, message: INVALID_CREDENTIALS_MESSAGE });
    expect(wrongPassword).toEqual({ ok: false, message: INVALID_CREDENTIALS_MESSAGE });
  });

  it("Login: the session token is stored hashed (SHA-256) with an expiry 8 hours later", async () => {
    const student = await createUser(ROLE.STUDENT);
    const token = await loginToken(student.email);
    const [rows] = await getPool().execute<RowDataPacket[]>(
      "SELECT token_hash, expires_at FROM sessions WHERE user_id = ?",
      [student.id],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]?.token_hash).toBe(hashSessionToken(token));
    expect(rows[0]?.token_hash).not.toBe(token);
    expect(rows[0]?.expires_at).toEqual(new Date(now.getTime() + SESSION_DURATION_MS));
  });

  it("Login: the sessions table has no role column (the role is never stored in the session)", async () => {
    const [columns] = await getPool().query<RowDataPacket[]>("SHOW COLUMNS FROM sessions");
    const names = columns.map((column) => String(column.Field));
    expect(names).not.toContain("role");
  });
});

describe("Auth – sessions", () => {
  it("Session: a valid session gives the current user", async () => {
    const student = await createUser(ROLE.STUDENT);
    const token = await loginToken(student.email);
    expect(await getUserBySessionToken(token, now)).toMatchObject({ id: student.id, roleId: ROLE.STUDENT });
  });

  it("Session: one minute before expiry the session still works", async () => {
    const student = await createUser(ROLE.STUDENT);
    const session = await createSession(student.id, now);
    const justBefore = new Date(session.expiresAt.getTime() - ONE_MINUTE_MS);
    expect(await getUserBySessionToken(session.token, justBefore)).not.toBeNull();
  });

  it("Session: an expired session no longer gives access", async () => {
    const student = await createUser(ROLE.STUDENT);
    const session = await createSession(student.id, now);
    expect(await getUserBySessionToken(session.token, session.expiresAt)).toBeNull();
    expect(await checkAccess(session.token, [ROLE.STUDENT], session.expiresAt)).toEqual({
      allowed: false,
      redirectTo: "/login",
    });
  });

  it("Session: a deleted session (logout) no longer gives access", async () => {
    const student = await createUser(ROLE.STUDENT);
    const token = await loginToken(student.email);
    await deleteSession(token);
    expect(await getUserBySessionToken(token, now)).toBeNull();
  });

  it("Session: an unknown token gives no access", async () => {
    expect(await getUserBySessionToken("not-a-real-token", now)).toBeNull();
  });
});

describe("Auth – route protection by role", () => {
  it("Access: without a session, a protected page redirects to /login", async () => {
    expect(await checkAccess(undefined, [ROLE.MANAGER], now)).toEqual({ allowed: false, redirectTo: "/login" });
  });

  it("Access: a student who opens a manager page is refused (/forbidden)", async () => {
    const student = await createUser(ROLE.STUDENT);
    const token = await loginToken(student.email);
    expect(await checkAccess(token, [ROLE.MANAGER], now)).toEqual({ allowed: false, redirectTo: "/forbidden" });
  });

  it("Access: a teacher who opens a manager page is refused (/forbidden)", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const token = await loginToken(teacher.email);
    expect(await checkAccess(token, [ROLE.MANAGER], now)).toEqual({ allowed: false, redirectTo: "/forbidden" });
  });

  it("Access: a manager who opens the reservation pages is refused (managers do not reserve)", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const token = await loginToken(manager.email);
    expect(await checkAccess(token, [ROLE.STUDENT, ROLE.TEACHER], now)).toEqual({
      allowed: false,
      redirectTo: "/forbidden",
    });
  });

  it("Access: a manager can open a manager page", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const token = await loginToken(manager.email);
    expect(await checkAccess(token, [ROLE.MANAGER], now)).toMatchObject({ allowed: true });
  });
});

describe("Auth – role re-read from the database on every request", () => {
  it("Role change: a student promoted to manager gets access immediately, without logging in again", async () => {
    const user = await createUser(ROLE.STUDENT);
    const token = await loginToken(user.email);
    expect(await checkAccess(token, [ROLE.MANAGER], now)).toMatchObject({ allowed: false });
    await changeRole(user.id, ROLE.MANAGER);
    expect(await checkAccess(token, [ROLE.MANAGER], now)).toMatchObject({ allowed: true });
  });

  it("Role change: a manager demoted to student loses access immediately, with the same session", async () => {
    const user = await createUser(ROLE.MANAGER);
    const token = await loginToken(user.email);
    await changeRole(user.id, ROLE.STUDENT);
    expect(await checkAccess(token, [ROLE.MANAGER], now)).toEqual({ allowed: false, redirectTo: "/forbidden" });
  });
});
