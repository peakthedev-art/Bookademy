import { RULE_MESSAGES } from "./errors";

export type ParisToUtcResult =
  | { ok: true; utc: Date; ambiguous: boolean }
  | { ok: false; code: "INVALID_DATE_FORMAT" | "INVALID_TIME_FORMAT" | "NONEXISTENT_LOCAL_TIME"; message: string };

export type ParisDateTime = {
  date: string;
  time: string;
};

type WallClock = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

const MS_PER_MINUTE = 60 * 1000;
const SUMMER_OFFSET_MINUTES = 120;
const WINTER_OFFSET_MINUTES = 60;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const parisFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function readParisWallClock(instant: Date): WallClock {
  const parts = parisFormatter.formatToParts(instant);
  const valueOf = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: valueOf("year"),
    month: valueOf("month"),
    day: valueOf("day"),
    hour: valueOf("hour"),
    minute: valueOf("minute"),
  };
}

function sameWallClock(a: WallClock, b: WallClock): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day && a.hour === b.hour && a.minute === b.minute;
}

function parseDate(date: string): { year: number; month: number; day: number } | null {
  const match = DATE_PATTERN.exec(date);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day;
  return isRealDate ? { year, month, day } : null;
}

function parseTime(time: string): { hour: number; minute: number } | null {
  const match = TIME_PATTERN.exec(time);
  if (!match) {
    return null;
  }
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function parisLocalToUtc(date: string, time: string): ParisToUtcResult {
  const parsedDate = parseDate(date);
  if (!parsedDate) {
    return { ok: false, code: "INVALID_DATE_FORMAT", message: RULE_MESSAGES.INVALID_DATE_FORMAT };
  }
  const parsedTime = parseTime(time);
  if (!parsedTime) {
    return { ok: false, code: "INVALID_TIME_FORMAT", message: RULE_MESSAGES.INVALID_TIME_FORMAT };
  }

  const wanted: WallClock = { ...parsedDate, ...parsedTime };
  const wallClockAsUtc = Date.UTC(wanted.year, wanted.month - 1, wanted.day, wanted.hour, wanted.minute);

  const matchingInstants = [SUMMER_OFFSET_MINUTES, WINTER_OFFSET_MINUTES]
    .map((offset) => new Date(wallClockAsUtc - offset * MS_PER_MINUTE))
    .filter((instant) => sameWallClock(readParisWallClock(instant), wanted));

  const firstOccurrence = matchingInstants[0];
  if (!firstOccurrence) {
    return { ok: false, code: "NONEXISTENT_LOCAL_TIME", message: RULE_MESSAGES.NONEXISTENT_LOCAL_TIME };
  }
  return { ok: true, utc: firstOccurrence, ambiguous: matchingInstants.length > 1 };
}

export function formatParis(instant: Date): ParisDateTime {
  const clock = readParisWallClock(instant);
  return {
    date: `${clock.year}-${pad(clock.month)}-${pad(clock.day)}`,
    time: `${pad(clock.hour)}:${pad(clock.minute)}`,
  };
}

export function formatParisForDisplay(instant: Date): string {
  const { date, time } = formatParis(instant);
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year} ${time}`;
}

export type ParisDayParts = {
  weekday: string;
  day: string;
  month: string;
  year: string;
};

const parisDayFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatParisDay(instant: Date): ParisDayParts {
  const parts = parisDayFormatter.formatToParts(instant);
  const valueOf = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value.replace(".", "") ?? "";
  return { weekday: valueOf("weekday"), day: valueOf("day"), month: valueOf("month"), year: valueOf("year") };
}

export function isSameParisDay(a: Date, b: Date): boolean {
  return formatParis(a).date === formatParis(b).date;
}
