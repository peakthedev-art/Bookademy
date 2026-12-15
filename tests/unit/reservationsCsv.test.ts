import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import { formatDuration, reservationsCsvRows } from "@/domain/reservationsCsv";
import type { ReservationExportRow } from "@/domain/reservationsCsv";

const row: ReservationExportRow = {
  reservationId: 12,
  resourceName: "Salle TP Informatique",
  resourceType: "room",
  resourceIsLab: true,
  resourceIsActive: true,
  start: new Date("2027-03-10T09:00:00.000Z"),
  end: new Date("2027-03-10T10:30:00.000Z"),
  status: "approved",
  createdAt: new Date("2027-03-01T14:05:00.000Z"),
  requester: { name: "Paul Durand", email: "paul@test.local", roleId: ROLE.TEACHER },
};

describe("CSV export of reservations – rows", () => {
  it("Export: a user gets one header line then one line per reservation, in Paris time, without requester columns", () => {
    const rows = reservationsCsvRows([row], false);
    expect(rows[0]).toEqual([
      "N°",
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
    ]);
    expect(rows[1]).toEqual([
      "12",
      "Salle TP Informatique",
      "Salle",
      "oui",
      "10/03/2027",
      "10:00",
      "10/03/2027",
      "11:30",
      "1 h 30",
      "Validée",
      "01/03/2027 15:05",
    ]);
  });

  it("Export: the manager's file adds who reserved (name, e-mail, role) after the number", () => {
    const rows = reservationsCsvRows([row], true);
    expect(rows[0]?.slice(0, 5)).toEqual(["N°", "Demandeur", "E-mail", "Rôle", "Ressource"]);
    expect(rows[1]?.slice(0, 5)).toEqual(["12", "Paul Durand", "paul@test.local", "Enseignant", "Salle TP Informatique"]);
    expect(rows[1]).toHaveLength(rows[0]?.length ?? 0);
  });

  it("Export: a reservation crossing midnight shows a different end date", () => {
    const night = { ...row, start: new Date("2027-03-10T22:00:00.000Z"), end: new Date("2027-03-11T00:30:00.000Z") };
    const cells = reservationsCsvRows([night], false)[1];
    expect(cells?.slice(4, 9)).toEqual(["10/03/2027", "23:00", "11/03/2027", "01:30", "2 h 30"]);
  });

  it("Export: equipment, a deactivated resource and other statuses are labelled in French", () => {
    const equipment = {
      ...row,
      resourceName: "Caméra 4K",
      resourceType: "equipment" as const,
      resourceIsLab: false,
      resourceIsActive: false,
      status: "cancelled" as const,
    };
    const cells = reservationsCsvRows([equipment], false)[1];
    expect(cells?.slice(1, 4)).toEqual(["Caméra 4K (désactivée)", "Matériel", "non"]);
    expect(cells?.[9]).toBe("Annulée");
  });

  it("Export: durations are written in hours and minutes", () => {
    expect(formatDuration(5)).toBe("5 min");
    expect(formatDuration(60)).toBe("1 h");
    expect(formatDuration(90)).toBe("1 h 30");
    expect(formatDuration(600)).toBe("10 h");
  });
});
