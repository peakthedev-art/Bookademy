import { accept, refuse } from "./errors";
import type { RuleResult } from "./types";

export type ResetTokenState = {
  expiresAt: Date;
  usedAt: Date | null;
};

const RESET_TOKEN_TTL_MS = 5 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

export function getResetTokenExpiry(now: Date): Date {
  return new Date(now.getTime() + RESET_TOKEN_TTL_MS);
}

export function checkResetTokenUsable(token: ResetTokenState, now: Date): RuleResult {
  if (token.usedAt !== null) {
    return refuse("RESET_TOKEN_ALREADY_USED");
  }
  if (now.getTime() >= token.expiresAt.getTime()) {
    return refuse("RESET_TOKEN_EXPIRED");
  }
  return accept();
}

export function checkNewPassword(password: string, confirmation: string): RuleResult {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return refuse("PASSWORD_TOO_SHORT");
  }
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return refuse("PASSWORD_TOO_LONG");
  }
  if (password !== confirmation) {
    return refuse("PASSWORD_CONFIRMATION_MISMATCH");
  }
  return accept();
}

export type PasswordChange = {
  currentPasswordIsCorrect: boolean;
  currentPassword: string;
  newPassword: string;
  confirmation: string;
};

export function checkPasswordChange(change: PasswordChange): RuleResult {
  if (!change.currentPasswordIsCorrect) {
    return refuse("CURRENT_PASSWORD_INCORRECT");
  }
  const newPasswordRule = checkNewPassword(change.newPassword, change.confirmation);
  if (!newPasswordRule.ok) {
    return newPasswordRule;
  }
  if (change.newPassword === change.currentPassword) {
    return refuse("PASSWORD_UNCHANGED");
  }
  return accept();
}
