import type { RowDataPacket } from "mysql2/promise";
import { RULE_MESSAGES } from "@/domain/errors";
import { checkNewPassword, checkResetTokenUsable, getResetTokenExpiry } from "@/domain/passwordReset";
import type { RuleErrorCode } from "@/domain/types";
import { generateToken, hashToken } from "@/server/auth/tokens";
import { getPool } from "@/server/db";
import { withTransaction } from "@/server/transaction";
import { hashPassword, passwordMatches } from "./passwordHash";

export const RESET_REQUEST_MESSAGE =
  "Si un compte existe pour cette adresse, un e-mail contenant un lien de réinitialisation vient d'être envoyé. Le lien est valable 5 minutes.";

export type ResetEmail = {
  to: string;
  link: string;
};

export type ResetPasswordResult = { ok: true } | { ok: false; code: RuleErrorCode; message: string };

type UserRow = RowDataPacket & { id: number; email: string };
type TokenRow = RowDataPacket & {
  id: number;
  user_id: number;
  expires_at: Date;
  used_at: Date | null;
  password: string;
};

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
  const [users] = await getPool().execute<UserRow[]>("SELECT id, email FROM users WHERE email = ?", [cleanEmail]);
  const user = users[0];
  if (!user) {
    return null;
  }

  const token = generateToken();
  await withTransaction(async (connection) => {
    await connection.execute("DELETE FROM password_reset_tokens WHERE user_id = ? AND used_at IS NULL", [user.id]);
    await connection.execute(
      "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
      [user.id, hashToken(token), getResetTokenExpiry(now)],
    );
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

  return withTransaction(async (connection) => {
    const [rows] = await connection.execute<TokenRow[]>(
      `SELECT password_reset_tokens.id, password_reset_tokens.user_id, password_reset_tokens.expires_at,
              password_reset_tokens.used_at, users.password
         FROM password_reset_tokens
         JOIN users ON users.id = password_reset_tokens.user_id
        WHERE password_reset_tokens.token_hash = ?
        FOR UPDATE`,
      [hashToken(token)],
    );
    const row = rows[0];
    if (!row) {
      return failure("RESET_TOKEN_INVALID");
    }
    const tokenRule = checkResetTokenUsable({ expiresAt: row.expires_at, usedAt: row.used_at }, now);
    if (!tokenRule.ok) {
      return failure(tokenRule.code);
    }
    if (await passwordMatches(newPassword, row.password)) {
      return failure("PASSWORD_UNCHANGED");
    }

    await connection.execute("UPDATE users SET password = ? WHERE id = ?", [await hashPassword(newPassword), row.user_id]);
    await connection.execute("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?", [now, row.id]);
    return { ok: true };
  });
}
