import { RULE_MESSAGES } from "@/domain/errors";
import { checkPasswordChange } from "@/domain/passwordReset";
import { checkProfileInput, isEmailChange, normalizeEmail } from "@/domain/profile";
import type { ProfileInput } from "@/domain/profile";
import type { RuleErrorCode } from "@/domain/types";
import { hashPassword, passwordMatches } from "@/server/password/passwordHash";
import { readStore, sameText, writeStore } from "@/server/store/store";

export type Profile = ProfileInput & { id: number };

export type ProfileResult = { ok: true } | { ok: false; code: RuleErrorCode | "USER_NOT_FOUND"; message: string };

function failure(code: RuleErrorCode): ProfileResult {
  return { ok: false, code, message: RULE_MESSAGES[code] };
}

const USER_NOT_FOUND: ProfileResult = { ok: false, code: "USER_NOT_FOUND", message: "Utilisateur introuvable." };

export async function getProfile(userId: number): Promise<Profile | null> {
  return readStore((data) => {
    const user = data.users.find((item) => item.id === userId);
    return user ? { id: user.id, name: user.name, surname: user.surname, email: user.email } : null;
  });
}

export async function updateProfile(userId: number, input: ProfileInput, currentPassword: string): Promise<ProfileResult> {
  const rule = checkProfileInput(input);
  if (!rule.ok) {
    return failure(rule.code);
  }
  return writeStore(async (data) => {
    const user = data.users.find((item) => item.id === userId);
    if (!user) {
      return USER_NOT_FOUND;
    }
    if (isEmailChange(user.email, input.email) && !(await passwordMatches(currentPassword, user.password))) {
      return failure("CURRENT_PASSWORD_INCORRECT");
    }
    const email = normalizeEmail(input.email);
    if (data.users.some((item) => item.id !== userId && sameText(item.email, email))) {
      return failure("EMAIL_TAKEN");
    }
    user.name = input.name.trim();
    user.surname = input.surname.trim();
    user.email = email;
    return { ok: true };
  });
}

export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string,
  confirmation: string,
): Promise<ProfileResult> {
  return writeStore(async (data) => {
    const user = data.users.find((item) => item.id === userId);
    if (!user) {
      return USER_NOT_FOUND;
    }
    const rule = checkPasswordChange({
      currentPasswordIsCorrect: await passwordMatches(currentPassword, user.password),
      currentPassword,
      newPassword,
      confirmation,
    });
    if (!rule.ok) {
      return failure(rule.code);
    }
    user.password = await hashPassword(newPassword);
    return { ok: true };
  });
}
