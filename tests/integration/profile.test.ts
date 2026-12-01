import type { RowDataPacket } from "mysql2/promise";
import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import { authenticate } from "@/server/auth/login";
import { getUserBySessionToken } from "@/server/auth/session";
import { getPool } from "@/server/db";
import { changePassword, getProfile, updateProfile } from "@/server/profile/profile";
import { createUser, TEST_PASSWORD } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");
const NEW_PASSWORD = "Nouveau-mot-de-passe-1";

function uniqueEmail(): string {
  return `profile-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
}

describe("Profile – personal information", () => {
  it("Profile: first and last name can be changed without the password", async () => {
    const user = await createUser(ROLE.STUDENT);
    expect(await updateProfile(user.id, { name: "Inès", surname: "Durand", email: user.email }, "")).toEqual({ ok: true });
    expect(await getProfile(user.id)).toMatchObject({ name: "Inès", surname: "Durand", email: user.email });
  });

  it("Profile: changing the e-mail with the correct current password works, and login uses the new e-mail", async () => {
    const user = await createUser(ROLE.STUDENT);
    const newEmail = uniqueEmail();
    expect(await updateProfile(user.id, { name: "Test", surname: "User", email: newEmail }, TEST_PASSWORD)).toEqual({
      ok: true,
    });
    expect(await authenticate(newEmail, TEST_PASSWORD, now)).toMatchObject({ ok: true });
    expect(await authenticate(user.email, TEST_PASSWORD, now)).toMatchObject({ ok: false });
  });

  it("Profile: changing the e-mail with a wrong current password is refused, and nothing changes", async () => {
    const user = await createUser(ROLE.STUDENT);
    expect(
      await updateProfile(user.id, { name: "Autre", surname: "Nom", email: uniqueEmail() }, "wrong-password"),
    ).toMatchObject({ ok: false, code: "CURRENT_PASSWORD_INCORRECT" });
    expect(await getProfile(user.id)).toMatchObject({ name: "Test", surname: "User", email: user.email });
  });

  it("Profile: an e-mail already used by another account is refused", async () => {
    const user = await createUser(ROLE.STUDENT);
    const other = await createUser(ROLE.TEACHER);
    expect(
      await updateProfile(user.id, { name: "Test", surname: "User", email: other.email }, TEST_PASSWORD),
    ).toMatchObject({ ok: false, code: "EMAIL_TAKEN" });
  });

  it("Profile: the role cannot be changed from the profile (it stays the same)", async () => {
    const user = await createUser(ROLE.STUDENT);
    await updateProfile(user.id, { name: "Test", surname: "User", email: user.email }, "");
    const [rows] = await getPool().execute<RowDataPacket[]>("SELECT role FROM users WHERE id = ?", [user.id]);
    expect(rows[0]?.role).toBe(ROLE.STUDENT);
  });
});

describe("Profile – change password", () => {
  it("Password: with the correct current password, the password changes (old refused, new accepted)", async () => {
    const user = await createUser(ROLE.TEACHER);
    expect(await changePassword(user.id, TEST_PASSWORD, NEW_PASSWORD, NEW_PASSWORD)).toEqual({ ok: true });
    expect(await authenticate(user.email, TEST_PASSWORD, now)).toMatchObject({ ok: false });
    expect(await authenticate(user.email, NEW_PASSWORD, now)).toMatchObject({ ok: true });
  });

  it("Password: a wrong current password is refused and the password does not change", async () => {
    const user = await createUser(ROLE.TEACHER);
    expect(await changePassword(user.id, "wrong-password", NEW_PASSWORD, NEW_PASSWORD)).toMatchObject({
      ok: false,
      code: "CURRENT_PASSWORD_INCORRECT",
    });
    expect(await authenticate(user.email, TEST_PASSWORD, now)).toMatchObject({ ok: true });
  });

  it("Password: the new password must differ from the current one", async () => {
    const user = await createUser(ROLE.TEACHER);
    expect(await changePassword(user.id, TEST_PASSWORD, TEST_PASSWORD, TEST_PASSWORD)).toMatchObject({
      ok: false,
      code: "PASSWORD_UNCHANGED",
    });
  });

  it("Password: a new password that is too short or not confirmed is refused", async () => {
    const user = await createUser(ROLE.TEACHER);
    expect(await changePassword(user.id, TEST_PASSWORD, "court", "court")).toMatchObject({ code: "PASSWORD_TOO_SHORT" });
    expect(await changePassword(user.id, TEST_PASSWORD, NEW_PASSWORD, "autre-chose-123")).toMatchObject({
      code: "PASSWORD_CONFIRMATION_MISMATCH",
    });
  });

  it("D23: the session already open stays valid after a password change", async () => {
    const user = await createUser(ROLE.STUDENT);
    const login = await authenticate(user.email, TEST_PASSWORD, now);
    if (!login.ok) {
      throw new Error("login failed");
    }
    await changePassword(user.id, TEST_PASSWORD, NEW_PASSWORD, NEW_PASSWORD);
    expect(await getUserBySessionToken(login.token, now)).not.toBeNull();
  });
});
