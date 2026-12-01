import { accept, refuse } from "./errors";
import type { RuleResult } from "./types";

export type ProfileInput = {
  name: string;
  surname: string;
  email: string;
};

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 255;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidName(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_NAME_LENGTH;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function checkProfileInput(input: ProfileInput): RuleResult {
  if (!isValidName(input.name) || !isValidName(input.surname)) {
    return refuse("INVALID_PERSON_NAME");
  }
  const email = input.email.trim();
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return refuse("INVALID_EMAIL");
  }
  return accept();
}

export function isEmailChange(currentEmail: string, newEmail: string): boolean {
  return normalizeEmail(currentEmail) !== normalizeEmail(newEmail);
}
