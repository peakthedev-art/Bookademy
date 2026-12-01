import { toCsv } from "@/domain/csv";
import { ACTION_LABELS, STATUS_LABELS } from "@/domain/labels";
import { formatParis, formatParisForDisplay } from "@/domain/parisTime";
import { ROLE } from "@/domain/types";
import { checkAccess } from "@/server/auth/access";
import { parseHistoryFilters } from "./historyFilters";
import type { HistorySearchParams } from "./historyFilters";
import { listHistory } from "./queries";
import type { HistoryEntry } from "./queries";

export const EXPORT_LIMIT = 10_000;
const UTF8_BOM = "﻿";

export type HistoryExportResult =
  | { ok: true; filename: string; content: string }
  | { ok: false; status: 401 | 403; message: string };

const HEADER = [
  "Date",
  "Action",
  "Par",
  "Demandeur",
  "Ressource",
  "Début",
  "Fin",
  "Ancien statut",
  "Nouveau statut",
  "Réservation n°",
];

function toRow(entry: HistoryEntry): string[] {
  return [
    formatParisForDisplay(entry.createdAt),
    ACTION_LABELS[entry.action],
    entry.actorName,
    entry.requesterName,
    entry.resourceIsActive ? entry.resourceName : `${entry.resourceName} (désactivée)`,
    formatParisForDisplay(entry.start),
    formatParisForDisplay(entry.end),
    entry.oldStatus ? STATUS_LABELS[entry.oldStatus] : "",
    STATUS_LABELS[entry.newStatus],
    String(entry.reservationId),
  ];
}

export function buildHistoryCsv(entries: HistoryEntry[]): string {
  return UTF8_BOM + toCsv([HEADER, ...entries.map(toRow)]);
}

export async function exportHistory(
  token: string | undefined,
  params: HistorySearchParams,
  now: Date,
): Promise<HistoryExportResult> {
  const access = await checkAccess(token, [ROLE.MANAGER], now);
  if (!access.allowed) {
    return access.redirectTo === "/login"
      ? { ok: false, status: 401, message: "Connectez-vous pour exporter l'historique." }
      : { ok: false, status: 403, message: "Seul un gestionnaire peut exporter l'historique." };
  }
  const entries = await listHistory(parseHistoryFilters(params), EXPORT_LIMIT);
  return {
    ok: true,
    filename: `historique-bookademy-${formatParis(now).date}.csv`,
    content: buildHistoryCsv(entries),
  };
}
