import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import { authenticate } from "@/server/auth/login";
import { decideReservation } from "@/server/manager/decideReservation";
import { exportHistory } from "@/server/manager/historyExport";
import { createReservation } from "@/server/reservations/createReservation";
import { getPool } from "@/server/db";
import { createResource, createUser, TEST_PASSWORD } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");
const slot = { start: new Date("2027-01-20T09:00:00.000Z"), end: new Date("2027-01-20T10:00:00.000Z") };

async function tokenFor(email: string): Promise<string> {
  const result = await authenticate(email, TEST_PASSWORD, now);
  if (!result.ok) {
    throw new Error("login failed in test");
  }
  return result.token;
}

async function approvedRequest(): Promise<{ resourceId: number; reservationId: number; managerToken: string }> {
  const manager = await createUser(ROLE.MANAGER);
  const teacher = await createUser(ROLE.TEACHER);
  const resourceId = await createResource({ requiresValidation: true });
  const reservation = await createReservation({ userId: teacher.id, resourceId, slot }, now);
  if (!reservation.ok) {
    throw new Error("setup failed");
  }
  await decideReservation(reservation.reservationId, manager.id, "approve", now);
  return { resourceId, reservationId: reservation.reservationId, managerToken: await tokenFor(manager.email) };
}

function lines(content: string): string[] {
  return content.replace(/^﻿/, "").trimEnd().split("\r\n");
}

describe("Bonus – CSV export of the history", () => {
  it("Export: a manager gets a UTF-8 (BOM) CSV with a header and one line per event, filtered by resource", async () => {
    const { resourceId, reservationId, managerToken } = await approvedRequest();
    const result = await exportHistory(managerToken, { resourceId: String(resourceId) }, now);
    if (!result.ok) {
      throw new Error("export refused");
    }

    expect(result.content.startsWith("﻿")).toBe(true);
    expect(result.filename).toBe("historique-bookademy-2027-01-15.csv");
    const [header, ...rows] = lines(result.content);
    expect(header).toBe(
      "Date;Action;Par;Demandeur;Ressource;Début;Fin;Ancien statut;Nouveau statut;Réservation n°",
    );
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain(";Validation;");
    expect(rows[0]).toContain(";20/01/2027 10:00;20/01/2027 11:00;En attente;Validée;");
    expect(rows[0]?.endsWith(`;${reservationId}`)).toBe(true);
    expect(rows[1]).toContain(";Demande;");
  });

  it("Export: the action filter is applied like on the page", async () => {
    const { resourceId, managerToken } = await approvedRequest();
    const result = await exportHistory(managerToken, { resourceId: String(resourceId), action: "requested" }, now);
    expect(result.ok && lines(result.content)).toHaveLength(2);
  });

  it("Security: a resource name starting with '=' is neutralised in the CSV", async () => {
    const { resourceId, managerToken } = await approvedRequest();
    await getPool().execute("UPDATE resources SET name = ? WHERE id = ?", [`=CMD|' /C calc'!A0 ${resourceId}`, resourceId]);
    const result = await exportHistory(managerToken, { resourceId: String(resourceId) }, now);
    expect(result.ok && result.content).toContain(`;'=CMD|' /C calc'!A0 ${resourceId};`);
  });

  it("Roles: a teacher cannot export the history (403)", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    expect(await exportHistory(await tokenFor(teacher.email), {}, now)).toMatchObject({ ok: false, status: 403 });
  });

  it("Roles: without a session, the export is refused (401)", async () => {
    expect(await exportHistory(undefined, {}, now)).toMatchObject({ ok: false, status: 401 });
  });
});
