import type { RowDataPacket } from "mysql2/promise";
import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import type { TimeSlot } from "@/domain/types";
import { getPool } from "@/server/db";
import { cancelReservation } from "@/server/reservations/cancelReservation";
import { createReservation } from "@/server/reservations/createReservation";
import type { CreateReservationResult } from "@/server/reservations/createReservation";
import { changeRole, createResource, createUser } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");

function slot(day: number, startHour: number, endHour: number): TimeSlot {
  const date = `2027-01-${String(day).padStart(2, "0")}`;
  return {
    start: new Date(`${date}T${String(startHour).padStart(2, "0")}:00:00.000Z`),
    end: new Date(`${date}T${String(endHour).padStart(2, "0")}:00:00.000Z`),
  };
}

async function reserve(userId: number, resourceId: number, timeSlot: TimeSlot): Promise<CreateReservationResult> {
  return createReservation({ userId, resourceId, slot: timeSlot }, now);
}

async function reserveOrFail(userId: number, resourceId: number, timeSlot: TimeSlot): Promise<number> {
  const result = await reserve(userId, resourceId, timeSlot);
  if (!result.ok) {
    throw new Error(`Reservation failed in test: ${result.code}`);
  }
  return result.reservationId;
}

async function countRows(sql: string, params: number[]): Promise<number> {
  const [rows] = await getPool().execute<RowDataPacket[]>(sql, params);
  return Number(rows[0]?.total);
}

async function eventsOf(reservationId: number): Promise<RowDataPacket[]> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    "SELECT actor_id, action, old_status, new_status FROM reservation_events WHERE reservation_id = ? ORDER BY id",
    [reservationId],
  );
  return rows;
}

function codesOf(results: CreateReservationResult[]): string[] {
  return results.map((result) => (result.ok ? "OK" : result.code)).sort();
}

describe("Concurrency – simultaneous requests", () => {
  it("R1 / concurrency: two parallel requests on the same slot of the same resource, only one succeeds", async () => {
    const resourceId = await createResource();
    const studentA = await createUser(ROLE.STUDENT);
    const studentB = await createUser(ROLE.STUDENT);

    const results = await Promise.all([
      reserve(studentA.id, resourceId, slot(20, 9, 10)),
      reserve(studentB.id, resourceId, slot(20, 9, 10)),
    ]);

    expect(codesOf(results)).toEqual(["OK", "RESOURCE_SLOT_TAKEN"]);
    expect(await countRows("SELECT COUNT(*) AS total FROM reservations WHERE resource_id = ?", [resourceId])).toBe(1);
  });

  it("R3 / concurrency: a student with 1 quota place left sends two parallel requests on two resources, only one succeeds", async () => {
    const student = await createUser(ROLE.STUDENT);
    const firstResource = await createResource();
    const secondResource = await createResource();
    const thirdResource = await createResource();
    await reserveOrFail(student.id, firstResource, slot(20, 8, 9));

    const results = await Promise.all([
      reserve(student.id, secondResource, slot(21, 9, 10)),
      reserve(student.id, thirdResource, slot(22, 9, 10)),
    ]);

    expect(codesOf(results)).toEqual(["OK", "QUOTA_REACHED"]);
    expect(await countRows("SELECT COUNT(*) AS total FROM reservations WHERE user_id = ?", [student.id])).toBe(2);
  });

  it("C3 / concurrency: the same user sends two parallel requests on the same slot for two resources, only one succeeds", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const firstResource = await createResource();
    const secondResource = await createResource();

    const results = await Promise.all([
      reserve(teacher.id, firstResource, slot(20, 14, 15)),
      reserve(teacher.id, secondResource, slot(20, 14, 15)),
    ]);

    expect(codesOf(results)).toEqual(["OK", "USER_SLOT_TAKEN"]);
  });
});

describe("Reservation rules checked against the database", () => {
  it("R1: a reservation starting at 10:00 right after one ending at 10:00 on the same resource is accepted", async () => {
    const resourceId = await createResource();
    const teacherA = await createUser(ROLE.TEACHER);
    const teacherB = await createUser(ROLE.TEACHER);
    await reserveOrFail(teacherA.id, resourceId, slot(20, 9, 10));
    expect(await reserve(teacherB.id, resourceId, slot(20, 10, 11))).toMatchObject({ ok: true });
  });

  it("R2: a resource that requires validation gives a pending reservation, otherwise approved", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const withValidation = await createResource({ requiresValidation: true });
    const withoutValidation = await createResource({ requiresValidation: false });
    expect(await reserve(teacher.id, withValidation, slot(20, 9, 10))).toMatchObject({ ok: true, status: "pending" });
    expect(await reserve(teacher.id, withoutValidation, slot(21, 9, 10))).toMatchObject({ ok: true, status: "approved" });
  });

  it("R6: a student who asks for a lab is refused", async () => {
    const student = await createUser(ROLE.STUDENT);
    const lab = await createResource({ isLab: true });
    expect(await reserve(student.id, lab, slot(20, 9, 10))).toMatchObject({ ok: false, code: "LAB_TEACHERS_ONLY" });
  });

  it("R6: a teacher who asks for a lab is accepted", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const lab = await createResource({ isLab: true });
    expect(await reserve(teacher.id, lab, slot(20, 9, 10))).toMatchObject({ ok: true });
  });

  it("R6: a deactivated resource cannot be reserved", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const deactivated = await createResource({ isActive: false });
    expect(await reserve(teacher.id, deactivated, slot(20, 9, 10))).toMatchObject({
      ok: false,
      code: "RESOURCE_INACTIVE",
    });
  });

  it("Roles: a manager cannot make a reservation", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const resourceId = await createResource();
    expect(await reserve(manager.id, resourceId, slot(20, 9, 10))).toMatchObject({
      ok: false,
      code: "ROLE_CANNOT_RESERVE",
    });
  });

  it("C1 / C2: an invalid duration or a start in the past is refused before touching the database", async () => {
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    expect(await reserve(student.id, resourceId, slot(20, 10, 10))).toMatchObject({ code: "INVALID_DURATION" });
    expect(await reserve(student.id, resourceId, slot(14, 9, 10))).toMatchObject({ code: "START_NOT_IN_FUTURE" });
    expect(await countRows("SELECT COUNT(*) AS total FROM reservations WHERE user_id = ?", [student.id])).toBe(0);
  });
});

describe("Role change – teacher becomes student", () => {
  it("Role change: a teacher with 4 active reservations (one in a lab) who becomes a student keeps them, and a new request is refused", async () => {
    const user = await createUser(ROLE.TEACHER);
    const lab = await createResource({ isLab: true });
    const room = await createResource();
    const reservationIds = [
      await reserveOrFail(user.id, lab, slot(20, 9, 10)),
      await reserveOrFail(user.id, room, slot(21, 9, 10)),
      await reserveOrFail(user.id, room, slot(22, 9, 10)),
      await reserveOrFail(user.id, room, slot(23, 9, 10)),
    ];

    await changeRole(user.id, ROLE.STUDENT);

    const [rows] = await getPool().execute<RowDataPacket[]>(
      "SELECT id, status FROM reservations WHERE user_id = ? ORDER BY id",
      [user.id],
    );
    expect(rows.map((row) => row.id)).toEqual(reservationIds);
    expect(rows.every((row) => row.status === "approved")).toBe(true);

    const otherRoom = await createResource();
    expect(await reserve(user.id, otherRoom, slot(25, 9, 10))).toMatchObject({ ok: false, code: "QUOTA_REACHED" });
  });
});

describe("R5 – history", () => {
  it("R5: each request creates one 'requested' line in reservation_events (NULL → status)", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const withValidation = await createResource({ requiresValidation: true });
    const withoutValidation = await createResource();

    const pendingId = await reserveOrFail(teacher.id, withValidation, slot(20, 9, 10));
    const approvedId = await reserveOrFail(teacher.id, withoutValidation, slot(21, 9, 10));

    expect(await eventsOf(pendingId)).toEqual([
      { actor_id: teacher.id, action: "requested", old_status: null, new_status: "pending" },
    ]);
    expect(await eventsOf(approvedId)).toEqual([
      { actor_id: teacher.id, action: "requested", old_status: null, new_status: "approved" },
    ]);
  });

  it("R5: each cancellation creates one 'cancelled' line in reservation_events (old status → cancelled)", async () => {
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    const reservationId = await reserveOrFail(student.id, resourceId, slot(20, 9, 10));

    expect(await cancelReservation(reservationId, student.id, now)).toEqual({ ok: true });

    expect(await eventsOf(reservationId)).toEqual([
      { actor_id: student.id, action: "requested", old_status: null, new_status: "approved" },
      { actor_id: student.id, action: "cancelled", old_status: "approved", new_status: "cancelled" },
    ]);
  });

  it("R5: a refused request writes nothing (no reservation, no history line)", async () => {
    const student = await createUser(ROLE.STUDENT);
    const lab = await createResource({ isLab: true });
    await reserve(student.id, lab, slot(20, 9, 10));
    expect(
      await countRows(
        `SELECT COUNT(*) AS total FROM reservation_events
           JOIN reservations ON reservations.id = reservation_events.reservation_id
          WHERE reservations.user_id = ?`,
        [student.id],
      ),
    ).toBe(0);
  });
});

describe("R4 – cancellation against the database", () => {
  it("R4: cancelling less than 24h before the start is refused and the reservation stays unchanged", async () => {
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    const reservationId = await reserveOrFail(student.id, resourceId, slot(16, 10, 11));

    const tooLate = new Date("2027-01-15T10:01:00.000Z");
    expect(await cancelReservation(reservationId, student.id, tooLate)).toMatchObject({
      ok: false,
      code: "CANCELLATION_TOO_LATE",
    });
    expect(await eventsOf(reservationId)).toHaveLength(1);
  });

  it("R4: a user cannot cancel someone else's reservation", async () => {
    const owner = await createUser(ROLE.STUDENT);
    const other = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    const reservationId = await reserveOrFail(owner.id, resourceId, slot(20, 9, 10));
    expect(await cancelReservation(reservationId, other.id, now)).toMatchObject({ ok: false, code: "NOT_OWNER" });
  });

  it("R4: an already cancelled reservation cannot be cancelled again", async () => {
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    const reservationId = await reserveOrFail(student.id, resourceId, slot(20, 9, 10));
    await cancelReservation(reservationId, student.id, now);
    expect(await cancelReservation(reservationId, student.id, now)).toMatchObject({
      ok: false,
      code: "NOT_CANCELLABLE_STATUS",
    });
  });

  it("R1 / R3: a cancelled reservation frees the slot and the quota place", async () => {
    const student = await createUser(ROLE.STUDENT);
    const other = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    const reservationId = await reserveOrFail(student.id, resourceId, slot(20, 9, 10));
    await reserveOrFail(student.id, await createResource(), slot(21, 9, 10));

    await cancelReservation(reservationId, student.id, now);

    expect(await reserve(other.id, resourceId, slot(20, 9, 10))).toMatchObject({ ok: true });
    expect(await reserve(student.id, await createResource(), slot(22, 9, 10))).toMatchObject({ ok: true });
  });
});
