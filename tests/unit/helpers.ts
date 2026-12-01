import { expect } from "vitest";
import { parisLocalToUtc } from "@/domain/parisTime";
import type { RuleErrorCode, RuleResult } from "@/domain/types";

export function utc(dateTime: string): Date {
  return new Date(`${dateTime}:00.000Z`);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function paris(date: string, time: string): Date {
  const result = parisLocalToUtc(date, time);
  if (!result.ok) {
    throw new Error(`Invalid Paris time in test: ${date} ${time}`);
  }
  return result.utc;
}

export function expectAccepted(result: RuleResult): void {
  expect(result).toEqual({ ok: true });
}

export function expectRefused(result: RuleResult, code: RuleErrorCode): void {
  expect(result).toMatchObject({ ok: false, code });
}
