import { accept, refuse } from "./errors";
import type { RuleResult, TimeSlot } from "./types";

const MS_PER_MINUTE = 60 * 1000;
const MIN_DURATION_MINUTES = 5;
const MAX_DURATION_MINUTES = 10 * 60;

function isWholeMinute(date: Date): boolean {
  return date.getTime() % MS_PER_MINUTE === 0;
}

export function getDurationMinutes(slot: TimeSlot): number {
  return (slot.end.getTime() - slot.start.getTime()) / MS_PER_MINUTE;
}

export function checkDuration(slot: TimeSlot): RuleResult {
  if (!isWholeMinute(slot.start) || !isWholeMinute(slot.end)) {
    return refuse("NOT_WHOLE_MINUTES");
  }
  const minutes = getDurationMinutes(slot);
  if (minutes <= 0) {
    return refuse("INVALID_DURATION");
  }
  if (minutes < MIN_DURATION_MINUTES) {
    return refuse("DURATION_TOO_SHORT");
  }
  if (minutes > MAX_DURATION_MINUTES) {
    return refuse("DURATION_TOO_LONG");
  }
  return accept();
}

export function checkStartInFuture(start: Date, now: Date): RuleResult {
  return start.getTime() > now.getTime() ? accept() : refuse("START_NOT_IN_FUTURE");
}
