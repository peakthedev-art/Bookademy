import type { RowDataPacket } from "mysql2/promise";
import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import { authenticate } from "@/server/auth/login";
import { hashToken } from "@/server/auth/tokens";
import { getPool } from "@/server/db";
import { createPasswordResetRequest, resetPassword } from "@/server/password/passwordReset";
import { createUser, TEST_PASSWORD } from "./fixtures";

const BASE_URL = "http://localhost:3000";
const now = new Date("2027-01-15T12:00:00.000Z");
const NEW_PASSWORD = "Nouveau-mot-de-passe-1";

function minutesLater(minutes: number): Date {
  return new Date(now.getTime() + minutes * 60_000);
}

function tokenFromLink(link: string): string {
  const token = new URL(link).searchParams.get("token");
  if (!token) {
    throw new Error("no token in link");
  }
  return token;
}

async function requestToken(email: string): Promise<string> {
  const mail = await createPasswordResetRequest(email, BASE_URL, now);
  if (!mail) {
    throw new Error("no mail created");
  }
  return tokenFromLink(mail.link);
}

async function tokenRows(userId: number): Promise<RowDataPacket[]> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    "SELECT token_hash, expires_at, used_at FROM password_reset_tokens WHERE user_id = ? ORDER BY id",
    [userId],
  );
  return rows;
}

describe("Forgot password – request", () => {
  it("Reset: for an existing e-mail, a link is prepared for that address with a token stored hashed, valid 5 minutes", async () => {
    const user = await createUser(ROLE.STUDENT);
    const mail = await createPasswordResetRequest(user.email, BASE_URL, now);

    expect(mail?.to).toBe(user.email);
    expect(mail?.link.startsWith(`${BASE_URL}/reset-password?token=`)).toBe(true);
    const token = tokenFromLink(mail?.link ?? "");
    const rows = await tokenRows(user.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.token_hash).toBe(hashToken(token));
    expect(rows[0]?.token_hash).not.toBe(token);
    expect(rows[0]?.expires_at).toEqual(minutesLater(5));
    expect(rows[0]?.used_at).toBeNull();
  });

  it("Reset: for an unknown e-mail, nothing is prepared and nothing is stored (the page shows the same message)", async () => {
    expect(await createPasswordResetRequest("nobody-here@test.local", BASE_URL, now)).toBeNull();
  });

  it("Reset: a new request replaces the previous unused link", async () => {
    const user = await createUser(ROLE.STUDENT);
    const firstToken = await requestToken(user.email);
    await requestToken(user.email);
    expect(await tokenRows(user.id)).toHaveLength(1);
    expect(await resetPassword(firstToken, NEW_PASSWORD, NEW_PASSWORD, minutesLater(1))).toMatchObject({
      ok: false,
      code: "RESET_TOKEN_INVALID",
    });
  });
});

describe("Forgot password – reset", () => {
  it("Reset: a valid link changes the password; the old one stops working and the new one works", async () => {
    const user = await createUser(ROLE.TEACHER);
    const token = await requestToken(user.email);

    expect(await resetPassword(token, NEW_PASSWORD, NEW_PASSWORD, minutesLater(4))).toEqual({ ok: true });
    expect(await authenticate(user.email, TEST_PASSWORD, minutesLater(5))).toMatchObject({ ok: false });
    expect(await authenticate(user.email, NEW_PASSWORD, minutesLater(5))).toMatchObject({ ok: true });
  });

  it("Reset: a link can only be used once", async () => {
    const user = await createUser(ROLE.STUDENT);
    const token = await requestToken(user.email);
    await resetPassword(token, NEW_PASSWORD, NEW_PASSWORD, minutesLater(1));
    expect(await resetPassword(token, "Encore-un-autre-1", "Encore-un-autre-1", minutesLater(2))).toMatchObject({
      ok: false,
      code: "RESET_TOKEN_ALREADY_USED",
    });
  });

  it("Reset: a link used exactly 5 minutes after the request is refused, and the password does not change", async () => {
    const user = await createUser(ROLE.STUDENT);
    const token = await requestToken(user.email);
    expect(await resetPassword(token, NEW_PASSWORD, NEW_PASSWORD, minutesLater(5))).toMatchObject({
      ok: false,
      code: "RESET_TOKEN_EXPIRED",
    });
    expect(await authenticate(user.email, TEST_PASSWORD, minutesLater(6))).toMatchObject({ ok: true });
  });

  it("Reset: an invented token is refused", async () => {
    expect(await resetPassword("not-a-real-token", NEW_PASSWORD, NEW_PASSWORD, now)).toMatchObject({
      ok: false,
      code: "RESET_TOKEN_INVALID",
    });
  });

  it("Reset: reusing the current password is refused and the link stays usable", async () => {
    const user = await createUser(ROLE.STUDENT);
    const token = await requestToken(user.email);
    expect(await resetPassword(token, TEST_PASSWORD, TEST_PASSWORD, minutesLater(1))).toMatchObject({
      ok: false,
      code: "PASSWORD_UNCHANGED",
    });
    expect(await resetPassword(token, NEW_PASSWORD, NEW_PASSWORD, minutesLater(2))).toEqual({ ok: true });
  });

  it("Reset: a password that is too short is refused before touching the token", async () => {
    const user = await createUser(ROLE.STUDENT);
    const token = await requestToken(user.email);
    expect(await resetPassword(token, "court", "court", minutesLater(1))).toMatchObject({
      ok: false,
      code: "PASSWORD_TOO_SHORT",
    });
    expect((await tokenRows(user.id))[0]?.used_at).toBeNull();
  });

  it("Decision: sessions already open stay valid after a reset", async () => {
    const user = await createUser(ROLE.STUDENT);
    const login = await authenticate(user.email, TEST_PASSWORD, now);
    const token = await requestToken(user.email);
    await resetPassword(token, NEW_PASSWORD, NEW_PASSWORD, minutesLater(1));
    const [sessions] = await getPool().execute<RowDataPacket[]>("SELECT id FROM sessions WHERE user_id = ?", [user.id]);
    expect(login.ok).toBe(true);
    expect(sessions).toHaveLength(1);
  });
});
