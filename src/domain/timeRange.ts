import type { RuleResult, TimeSlot } from "./types";

export function getDurationMinutes(slot: TimeSlot): number {
  throw new Error("Not implemented");
}

export function checkDuration(slot: TimeSlot): RuleResult {
  throw new Error("Not implemented");
}

export function checkStartInFuture(start: Date, now: Date): RuleResult {
  throw new Error("Not implemented");
}
