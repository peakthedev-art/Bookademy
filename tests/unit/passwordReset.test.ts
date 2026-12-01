import { describe, expect, it } from "vitest";
import { checkNewPassword, checkPasswordChange, checkResetTokenUsable, getResetTokenExpiry } from "@/domain/passwordReset";
import { addMinutes, expectAccepted, expectRefused, utc } from "./helpers";

const now = utc("2027-01-15T12:00");

describe("Password reset – token expiry", () => {
  it("Reset: a token expires 5 minutes after it is created", () => {
    expect(getResetTokenExpiry(now)).toEqual(addMinutes(now, 5));
  });

  it("Reset: a token can be used 4 minutes 59 seconds after it was created", () => {
    const expiresAt = getResetTokenExpiry(now);
    const justBefore = new Date(expiresAt.getTime() - 1000);
    expectAccepted(checkResetTokenUsable({ expiresAt, usedAt: null }, justBefore));
  });

  it("Reset: a token is refused exactly 5 minutes after it was created", () => {
    const expiresAt = getResetTokenExpiry(now);
    expectRefused(checkResetTokenUsable({ expiresAt, usedAt: null }, expiresAt), "RESET_TOKEN_EXPIRED");
  });

  it("Reset: a token is refused 1 hour later", () => {
    const expiresAt = getResetTokenExpiry(now);
    expectRefused(checkResetTokenUsable({ expiresAt, usedAt: null }, addMinutes(now, 60)), "RESET_TOKEN_EXPIRED");
  });
});

describe("Password reset – single use", () => {
  it("Reset: a token that was already used is refused, even before it expires", () => {
    const expiresAt = getResetTokenExpiry(now);
    expectRefused(
      checkResetTokenUsable({ expiresAt, usedAt: addMinutes(now, 1) }, addMinutes(now, 2)),
      "RESET_TOKEN_ALREADY_USED",
    );
  });
});

describe("Password rules – checkNewPassword (8 to 72 bytes)", () => {
  it("Password: 7 characters is refused", () => {
    expectRefused(checkNewPassword("abcdefg", "abcdefg"), "PASSWORD_TOO_SHORT");
  });

  it("Password: 8 characters is accepted", () => {
    expectAccepted(checkNewPassword("abcdefgh", "abcdefgh"));
  });

  it("Password: 72 ASCII characters is accepted, 73 is refused", () => {
    expectAccepted(checkNewPassword("a".repeat(72), "a".repeat(72)));
    expectRefused(checkNewPassword("a".repeat(73), "a".repeat(73)), "PASSWORD_TOO_LONG");
  });

  it("Password: the limit is in bytes (bcrypt), so 37 accented letters (74 bytes) is refused", () => {
    expectRefused(checkNewPassword("é".repeat(37), "é".repeat(37)), "PASSWORD_TOO_LONG");
  });

  it("Password: a confirmation that differs is refused", () => {
    expectRefused(checkNewPassword("password-one", "password-two"), "PASSWORD_CONFIRMATION_MISMATCH");
  });
});

describe("Password change – checkPasswordChange (current password required)", () => {
  const valid = {
    currentPasswordIsCorrect: true,
    currentPassword: "Ancien-mot-de-passe-1",
    newPassword: "Nouveau-mot-de-passe-1",
    confirmation: "Nouveau-mot-de-passe-1",
  };

  it("Password change: a wrong current password is refused", () => {
    expectRefused(checkPasswordChange({ ...valid, currentPasswordIsCorrect: false }), "CURRENT_PASSWORD_INCORRECT");
  });

  it("Password change: a wrong current password is refused first, even if the new password is also invalid", () => {
    expectRefused(
      checkPasswordChange({ ...valid, currentPasswordIsCorrect: false, newPassword: "court", confirmation: "court" }),
      "CURRENT_PASSWORD_INCORRECT",
    );
  });

  it("Password change: with the correct current password and a valid new password, the change is accepted", () => {
    expectAccepted(checkPasswordChange(valid));
  });

  it("Password change: the new password must follow the rules (8 characters minimum)", () => {
    expectRefused(checkPasswordChange({ ...valid, newPassword: "court", confirmation: "court" }), "PASSWORD_TOO_SHORT");
  });

  it("Password change: the new password must be confirmed", () => {
    expectRefused(checkPasswordChange({ ...valid, confirmation: "autre-chose-123" }), "PASSWORD_CONFIRMATION_MISMATCH");
  });

  it("Password change: the new password must differ from the current one", () => {
    expectRefused(
      checkPasswordChange({ ...valid, newPassword: valid.currentPassword, confirmation: valid.currentPassword }),
      "PASSWORD_UNCHANGED",
    );
  });
});
