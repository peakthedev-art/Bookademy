import { RESOURCE_TYPE_LABELS, ROLE_LABELS, STATUS_LABELS } from "./labels";
import { formatParis, formatParisForDisplay } from "./parisTime";
import { getDurationMinutes } from "./timeRange";
import type { ReservationStatus, RoleId } from "./types";

export type ReservationExportRow = {
  reservationId: number;
  resourceName: string;
  resourceType: "room" | "equipment";
  resourceIsLab: boolean;
  resourceIsActive: boolean;
  start: Date;
  end: Date;
  status: ReservationStatus;
  createdAt: Date;
  requester: { name: string; email: string; roleId: RoleId };
};

const REQUESTER_HEADER = ["Demandeur", "E-mail", "Rôle"];
const RESERVATION_HEADER = [
  "Ressource",
  "Type",
  "Salle de TP",
  "Date de début",
  "Heure de début",
  "Date de fin",
  "Heure de fin",
  "Durée",
  "Statut",
  "Demandée le",
];

function frenchDate(instant: Date): { date: string; time: string } {
  const { date, time } = formatParis(instant);
  const [year, month, day] = date.split("-");
  return { date: `${day}/${month}/${year}`, time };
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, "0")}`;
}

function reservationCells(row: ReservationExportRow): string[] {
  const start = frenchDate(row.start);
  const end = frenchDate(row.end);
  return [
    row.resourceIsActive ? row.resourceName : `${row.resourceName} (désactivée)`,
    RESOURCE_TYPE_LABELS[row.resourceType],
    row.resourceIsLab ? "oui" : "non",
    start.date,
    start.time,
    end.date,
    end.time,
    formatDuration(getDurationMinutes({ start: row.start, end: row.end })),
    STATUS_LABELS[row.status],
    formatParisForDisplay(row.createdAt),
  ];
}

export function reservationsCsvRows(rows: ReservationExportRow[], withRequester: boolean): string[][] {
  const header = ["N°", ...(withRequester ? REQUESTER_HEADER : []), ...RESERVATION_HEADER];
  const lines = rows.map((row) => [
    String(row.reservationId),
    ...(withRequester ? [row.requester.name, row.requester.email, ROLE_LABELS[row.requester.roleId]] : []),
    ...reservationCells(row),
  ]);
  return [header, ...lines];
}
