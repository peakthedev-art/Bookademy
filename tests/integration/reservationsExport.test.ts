import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import { authenticate } from "@/server/auth/login";
import { createReservation } from "@/server/reservations/createReservation";
import { exportReservations } from "@/server/reservations/reservationsExport";
import { createResource, createUser, renameResource, TEST_PASSWORD } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");

async function tokenFor(email: string): Promise<string> {
  const result = await authenticate(email, TEST_PASSWORD, now);
  if (!result.ok) {
    throw new Error("login failed in test");
  }
  return result.token;
}

async function reserve(userId: number, resourceId: number, day: number): Promise<number> {
  const slot = {
    start: new Date(`2027-02-${String(day).padStart(2, "0")}T09:00:00.000Z`),
    end: new Date(`2027-02-${String(day).padStart(2, "0")}T10:00:00.000Z`),
  };
  const result = await createReservation({ userId, resourceId, slot }, now);
  if (!result.ok) {
    throw new Error(`reservation failed in test: ${result.code}`);
  }
  return result.reservationId;
}

function lines(content: string): string[] {
  return content.replace(/^﻿/, "").trimEnd().split("\r\n");
}

describe("CSV export of reservations", () => {
  it("Export: without a session, the export is refused (401)", async () => {
    const result = await exportReservations(undefined, now);
    expect(result).toMatchObject({ ok: false, status: 401 });
  });

  it("Export: a student gets only their own reservations, as a UTF-8 (BOM) CSV, without other people's", async () => {
    const student = await createUser(ROLE.STUDENT);
    const other = await createUser(ROLE.TEACHER);
    const resourceId = await createResource();
    const mine = await reserve(student.id, resourceId, 1);
    const theirs = await reserve(other.id, resourceId, 2);

    const result = await exportReservations(await tokenFor(student.email), now);
    if (!result.ok) {
      throw new Error(result.message);
    }
    expect(result.content.startsWith("﻿")).toBe(true);
    expect(result.filename).toBe("mes-reservations-bookademy-2027-01-15.csv");
    const content = lines(result.content);
    expect(content[0]?.startsWith("N°;Ressource;Type;")).toBe(true);
    expect(content).toHaveLength(2);
    expect(content[1]?.startsWith(`${mine};`)).toBe(true);
    expect(result.content).not.toContain(`\r\n${theirs};`);
    expect(result.content).not.toContain(other.email);
  });

  it("Export: a manager gets every reservation, with who reserved (name, e-mail, role)", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const student = await createUser(ROLE.STUDENT);
    const teacher = await createUser(ROLE.TEACHER);
    const resourceId = await createResource();
    const first = await reserve(student.id, resourceId, 3);
    const second = await reserve(teacher.id, resourceId, 4);

    const result = await exportReservations(await tokenFor(manager.email), now);
    if (!result.ok) {
      throw new Error(result.message);
    }
    expect(result.filename).toBe("reservations-bookademy-2027-01-15.csv");
    const content = lines(result.content);
    expect(content[0]?.startsWith("N°;Demandeur;E-mail;Rôle;Ressource;")).toBe(true);
    expect(content.find((line) => line.startsWith(`${first};`))).toContain(`;${student.email};Étudiant;`);
    expect(content.find((line) => line.startsWith(`${second};`))).toContain(`;${teacher.email};Enseignant;`);
  });

  it("Export: a resource name that looks like a spreadsheet formula is neutralised", async () => {
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    await renameResource(resourceId, `=HYPERLINK("http://evil") ${resourceId}`);
    await reserve(student.id, resourceId, 5);

    const result = await exportReservations(await tokenFor(student.email), now);
    if (!result.ok) {
      throw new Error(result.message);
    }
    expect(result.content).toContain(`"'=HYPERLINK(""http://evil"") ${resourceId}"`);
  });
});
