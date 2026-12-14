import { RULE_MESSAGES } from "@/domain/errors";
import { checkNewPassword, checkResetTokenUsable, getResetTokenExpiry } from "@/domain/passwordReset";
import type { RuleErrorCode } from "@/domain/types";
import { generateToken, hashToken } from "@/server/auth/tokens";
import { readStore, sameText, takeNextId, writeStore } from "@/server/store/store";
import { hashPassword, passwordMatches } from "./passwordHash";

export const RESET_REQUEST_MESSAGE =
  "Si un compte existe pour cette adresse, un e-mail contenant un lien de réinitialisation vient d'être envoyé. Le lien est valable 5 minutes.";

export type ResetEmail = {
  to: string;
  link: string;
};

export type ResetPasswordResult = { ok: true } | { ok: false; code: RuleErrorCode; message: string };

function failure(code: RuleErrorCode): ResetPasswordResult {
  return { ok: false, code, message: RULE_MESSAGES[code] };
}

export function buildResetLink(baseUrl: string, token: string): string {
  const url = new URL("/reset-password", baseUrl);
  url.searchParams.set("token", token);
  return url.toString();
}

export async function createPasswordResetRequest(
  email: string,
  baseUrl: string,
  now: Date,
): Promise<ResetEmail | null> {
  const cleanEmail = email.trim();
  if (cleanEmail === "" || cleanEmail.length > 255) {
    return null;
  }
  const user = await readStore((data) => data.users.find((item) => sameText(item.email, cleanEmail)));
  if (!user) {
    return null;
  }

  const token = generateToken();
  await writeStore((data) => {
    data.passwordResetTokens = data.passwordResetTokens.filter(
      (item) => item.userId !== user.id || item.usedAt !== null,
    );
    data.passwordResetTokens.push({
      id: takeNextId(data, "passwordResetTokens"),
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: getResetTokenExpiry(now),
      usedAt: null,
      createdAt: now,
    });
  });
  return { to: user.email, link: buildResetLink(baseUrl, token) };
}

export async function resetPassword(
  token: string,
  newPassword: string,
  confirmation: string,
  now: Date,
): Promise<ResetPasswordResult> {
  const passwordRule = checkNewPassword(newPassword, confirmation);
  if (!passwordRule.ok) {
    return failure(passwordRule.code);
  }

  const tokenHash = hashToken(token);
  return writeStore(async (data) => {
    const resetToken = data.passwordResetTokens.find((item) => item.tokenHash === tokenHash);
    const user = resetToken ? data.users.find((item) => item.id === resetToken.userId) : undefined;
    if (!resetToken || !user) {
      return failure("RESET_TOKEN_INVALID");
    }
    const tokenRule = checkResetTokenUsable({ expiresAt: resetToken.expiresAt, usedAt: resetToken.usedAt }, now);
    if (!tokenRule.ok) {
      return failure(tokenRule.code);
    }
    if (await passwordMatches(newPassword, user.password)) {
      return failure("PASSWORD_UNCHANGED");
    }

    user.password = await hashPassword(newPassword);
    resetToken.usedAt = now;
    return { ok: true };
  });
}
