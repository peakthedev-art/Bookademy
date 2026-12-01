import { parisLocalToUtc } from "@/domain/parisTime";
import type { ReservationAction } from "@/server/reservations/history";
import type { HistoryFilters } from "./queries";

export type HistorySearchParams = {
  resourceId?: string;
  userId?: string;
  action?: string;
  from?: string;
  to?: string;
};

export const HISTORY_ACTIONS: ReservationAction[] = ["requested", "approved", "rejected", "cancelled"];

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function parseId(value: string | undefined): number | null {
  return value && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : null;
}

function parseAction(value: string | undefined): ReservationAction | null {
  return HISTORY_ACTIONS.find((action) => action === value) ?? null;
}

function parseParisDayStart(value: string | undefined): Date | null {
  if (!value) {
    return null;
  }
  const result = parisLocalToUtc(value, "00:00");
  return result.ok ? result.utc : null;
}

export function parseHistoryFilters(params: HistorySearchParams): HistoryFilters {
  const toDayStart = parseParisDayStart(params.to);
  return {
    resourceId: parseId(params.resourceId),
    userId: parseId(params.userId),
    action: parseAction(params.action),
    from: parseParisDayStart(params.from),
    to: toDayStart ? new Date(toDayStart.getTime() + ONE_DAY_MS) : null,
  };
}

export function readHistorySearchParams(searchParams: URLSearchParams): HistorySearchParams {
  const read = (name: string): string | undefined => searchParams.get(name) ?? undefined;
  return { resourceId: read("resourceId"), userId: read("userId"), action: read("action"), from: read("from"), to: read("to") };
}
