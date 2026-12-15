import { refuse } from "./errors";
import { parisLocalToUtc } from "./parisTime";
import { isActive } from "./quota";
import type { QuotaReservation } from "./quota";
import type { RuleErrorCode, TimeSlot } from "./types";

export type Frequency = "daily" | "weekly" | "monthly";

export const FREQUENCIES: Frequency[] = ["daily", "weekly", "monthly"];
export const MIN_OCCURRENCES = 2;
export const MAX_OCCURRENCES = 16;

export type RecurrenceInput = {
  frequency: Frequency;
  firstDate: string;
  untilDate: string;
  startTime: string;
  endTime: string;
};

export type Occurrence = TimeSlot & {
  date: string;
  ambiguous: boolean;
};

export type RecurrencePlan =
  | { ok: true; occurrences: Occurrence[] }
  | { ok: false; code: RuleErrorCode; message: string; date?: string };

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

type CalendarDate = { year: number; month: number; day: number };

function parseDate(text: string): CalendarDate | null {
  const match = DATE_PATTERN.exec(text);
  if (!match) {
    return null;
  }
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(Date.UTC(year, month - 1, day));
  return check.getUTCMonth() === month - 1 && check.getUTCDate() === day ? { year, month, day } : null;
}

function toText(date: CalendarDate): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
}

function addDays(date: CalendarDate, days: number): CalendarDate {
  const moved = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return { year: moved.getUTCFullYear(), month: moved.getUTCMonth() + 1, day: moved.getUTCDate() };
}

// Same day number in the following months; a month that does not have it (31st, 30 February…) is skipped.
function monthlyDates(first: CalendarDate, untilText: string): string[] {
  const dates: string[] = [];
  for (let offset = 0; dates.length <= MAX_OCCURRENCES; offset++) {
    const monthIndex = first.month - 1 + offset;
    const candidate = { year: first.year + Math.floor(monthIndex / 12), month: (monthIndex % 12) + 1, day: first.day };
    const text = toText(candidate);
    if (text > untilText) {
      break;
    }
    if (parseDate(text)) {
      dates.push(text);
    }
  }
  return dates;
}

function stepDates(first: CalendarDate, untilText: string, stepDays: number): string[] {
  const dates: string[] = [];
  for (let date = first; toText(date) <= untilText && dates.length <= MAX_OCCURRENCES; date = addDays(date, stepDays)) {
    dates.push(toText(date));
  }
  return dates;
}

function failure(code: RuleErrorCode, date?: string): RecurrencePlan {
  const rule = refuse(code);
  const message = rule.ok ? "" : rule.message;
  return date === undefined ? { ok: false, code, message } : { ok: false, code, message, date };
}

export function planOccurrences(input: RecurrenceInput): RecurrencePlan {
  if (!FREQUENCIES.includes(input.frequency)) {
    return failure("INVALID_FREQUENCY");
  }
  const first = parseDate(input.firstDate);
  const until = parseDate(input.untilDate);
  if (!first || !until) {
    return failure("INVALID_DATE_FORMAT");
  }
  if (input.untilDate < input.firstDate) {
    return failure("RECURRENCE_END_BEFORE_START");
  }

  const dates =
    input.frequency === "monthly"
      ? monthlyDates(first, input.untilDate)
      : stepDates(first, input.untilDate, input.frequency === "daily" ? 1 : 7);
  if (dates.length > MAX_OCCURRENCES) {
    return failure("RECURRENCE_TOO_MANY");
  }
  if (dates.length < MIN_OCCURRENCES) {
    return failure("RECURRENCE_TOO_FEW");
  }

  const endsNextDay = input.endTime <= input.startTime;
  const occurrences: Occurrence[] = [];
  for (const date of dates) {
    const start = parisLocalToUtc(date, input.startTime);
    if (!start.ok) {
      return failure(start.code, date);
    }
    const parsedDate = parseDate(date);
    const endDate = endsNextDay && parsedDate ? toText(addDays(parsedDate, 1)) : date;
    const end = parisLocalToUtc(endDate, input.endTime);
    if (!end.ok) {
      return failure(end.code, date);
    }
    occurrences.push({ date, start: start.utc, end: end.utc, ambiguous: start.ambiguous || end.ambiguous });
  }
  return { ok: true, occurrences };
}

// For the quota, a series counts as one reservation as long as one of its slots is still active.
export function reservationsForQuota<T extends QuotaReservation & { seriesId?: number | undefined }>(
  reservations: T[],
  now: Date,
): T[] {
  const countedSeries = new Set<number>();
  return reservations.filter((reservation) => {
    if (!isActive(reservation, now)) {
      return false;
    }
    if (reservation.seriesId === undefined) {
      return true;
    }
    if (countedSeries.has(reservation.seriesId)) {
      return false;
    }
    countedSeries.add(reservation.seriesId);
    return true;
  });
}
