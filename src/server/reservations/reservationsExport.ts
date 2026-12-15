import { toCsv } from "@/domain/csv";
import { formatParis } from "@/domain/parisTime";
import { reservationsCsvRows } from "@/domain/reservationsCsv";
import type { ReservationExportRow } from "@/domain/reservationsCsv";
import { ROLE } from "@/domain/types";
import { checkAccess } from "@/server/auth/access";
import { toRoleId } from "@/server/auth/roles";
import type { StoreData } from "@/server/store/records";
import { readStore } from "@/server/store/store";

const UTF8_BOM = "﻿";

export type ReservationsExportResult =
  | { ok: true; filename: string; content: string }
  | { ok: false; status: 401 | 403; message: string };

function exportRows(data: Readonly<StoreData>, onlyUserId: number | null): ReservationExportRow[] {
  return data.reservations
    .filter((reservation) => onlyUserId === null || reservation.userId === onlyUserId)
    .sort((a, b) => a.startAt.getTime() - b.startAt.getTime() || a.id - b.id)
    .flatMap((reservation) => {
      const resource = data.resources.find((item) => item.id === reservation.resourceId);
      const requester = data.users.find((item) => item.id === reservation.userId);
      if (!resource || !requester) {
        return [];
      }
      return [
        {
          reservationId: reservation.id,
          resourceName: resource.name,
          resourceType: resource.type,
          resourceIsLab: resource.isLab,
          resourceIsActive: resource.isActive,
          start: reservation.startAt,
          end: reservation.endAt,
          status: reservation.status,
          createdAt: reservation.createdAt,
          requester: {
            name: `${requester.name} ${requester.surname}`,
            email: requester.email,
            roleId: toRoleId(requester.role),
          },
        },
      ];
    });
}

// Students and teachers export their own reservations; the manager exports everyone's, with who reserved.
export async function exportReservations(token: string | undefined, now: Date): Promise<ReservationsExportResult> {
  const access = await checkAccess(token, [ROLE.STUDENT, ROLE.TEACHER, ROLE.MANAGER], now);
  if (!access.allowed) {
    return access.redirectTo === "/login"
      ? { ok: false, status: 401, message: "Connectez-vous pour exporter les réservations." }
      : { ok: false, status: 403, message: "Export des réservations non autorisé." };
  }
  const isManager = access.user.roleId === ROLE.MANAGER;
  const rows = await readStore((data) => exportRows(data, isManager ? null : access.user.id));
  const day = formatParis(now).date;
  return {
    ok: true,
    filename: isManager ? `reservations-bookademy-${day}.csv` : `mes-reservations-bookademy-${day}.csv`,
    content: UTF8_BOM + toCsv(reservationsCsvRows(rows, isManager)),
  };
}
