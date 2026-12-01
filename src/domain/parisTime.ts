export type ParisToUtcResult =
  | { ok: true; utc: Date; ambiguous: boolean }
  | { ok: false; code: "INVALID_DATE_FORMAT" | "INVALID_TIME_FORMAT" | "NONEXISTENT_LOCAL_TIME"; message: string };

export type ParisDateTime = {
  date: string;
  time: string;
};

export function parisLocalToUtc(date: string, time: string): ParisToUtcResult {
  throw new Error("Not implemented");
}

export function formatParis(instant: Date): ParisDateTime {
  throw new Error("Not implemented");
}
