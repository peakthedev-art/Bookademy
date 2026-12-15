import { describe, expect, it } from "vitest";
import type { RecurrenceInput } from "@/domain/recurrence";
import { ROLE } from "@/domain/types";
import { decideReservation } from "@/server/manager/decideReservation";
import { decideSeries } from "@/server/manager/decideSeries";
import { listPendingRequests, listPendingSeries } from "@/server/manager/queries";
import { cancelReservation } from "@/server/reservations/cancelReservation";
import { createReservation } from "@/server/reservations/createReservation";
import { cancelSeries, requestSeries } from "@/server/reservations/series";
import { createResource, createUser, eventRows, readData } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");

// Mondays 1, 8, 15 and 22 February 2027, 10:00-11:30 Paris (09:00-10:30 UTC).
const weekly: RecurrenceInput = {
  frequency: "weekly",
  firstDate: "2027-02-01",
  untilDate: "2027-02-22",
  startTime: "10:00",
  endTime: "11:30",
};

async function seriesSlots(seriesId: number) {
  return (await readData()).reservations.filter((reservation) => reservation.seriesId === seriesId);
}

async function requestOk(userId: number, resourceId: number, recurrence: RecurrenceInput = weekly) {
  const result = await requestSeries({ userId, resourceId, recurrence }, now);
  if (!result.ok) {
    throw new Error(`series failed in test: ${result.message}`);
  }
  return result;
}

describe("Recurring reservations – request", () => {
  it("Series: a request creates one pending slot per date, even on a resource without validation, with a history line each", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const resourceId = await createResource({ requiresValidation: false });
    const result = await requestOk(teacher.id, resourceId);

    expect(result.count).toBe(4);
    const slots = await seriesSlots(result.seriesId);
    expect(slots.map((slot) => slot.status)).toEqual(["pending", "pending", "pending", "pending"]);
    expect(slots.map((slot) => slot.startAt.toISOString())).toEqual([
      "2027-02-01T09:00:00.000Z",
      "2027-02-08T09:00:00.000Z",
      "2027-02-15T09:00:00.000Z",
      "2027-02-22T09:00:00.000Z",
    ]);
    for (const slot of slots) {
      expect(await eventRows({ reservationId: slot.id })).toEqual([
        { actor_id: teacher.id, action: "requested", old_status: null, new_status: "pending" },
      ]);
    }
  });

  it("Series: R6 – a student cannot request a recurring reservation of a lab", async () => {
    const student = await createUser(ROLE.STUDENT);
    const labId = await createResource({ isLab: true });
    const result = await requestSeries({ userId: student.id, resourceId: labId, recurrence: weekly }, now);
    expect(result).toMatchObject({ ok: false, code: "LAB_TEACHERS_ONLY" });
  });

  it("Series: R1 – if one date overlaps an existing reservation of the room, the whole request is refused and the date is given", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const other = await createUser(ROLE.TEACHER);
    const resourceId = await createResource();
    const taken = await createReservation(
      {
        userId: other.id,
        resourceId,
        slot: { start: new Date("2027-02-15T10:00:00.000Z"), end: new Date("2027-02-15T11:00:00.000Z") },
      },
      now,
    );
    expect(taken.ok).toBe(true);

    const result = await requestSeries({ userId: teacher.id, resourceId, recurrence: weekly }, now);
    expect(result).toMatchObject({ ok: false, code: "RESOURCE_SLOT_TAKEN" });
    expect(result.ok ? "" : result.message).toContain("15/02/2027 10:00");
    expect((await readData()).reservations.filter((item) => item.userId === teacher.id)).toHaveLength(0);
  });

  it("Series: C3 – a date overlapping one of the user's own reservations (another resource) is refused", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const first = await createResource();
    const second = await createResource();
    await createReservation(
      {
        userId: teacher.id,
        resourceId: first,
        slot: { start: new Date("2027-02-08T09:30:00.000Z"), end: new Date("2027-02-08T10:00:00.000Z") },
      },
      now,
    );
    const result = await requestSeries({ userId: teacher.id, resourceId: second, recurrence: weekly }, now);
    expect(result).toMatchObject({ ok: false, code: "USER_SLOT_TAKEN" });
  });

  it("Series: R3 – a series counts as one reservation in the quota (a student with a series can make one more, not two)", async () => {
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    await requestOk(student.id, resourceId);

    const slot = (day: number) => ({
      start: new Date(`2027-03-0${day}T09:00:00.000Z`),
      end: new Date(`2027-03-0${day}T10:00:00.000Z`),
    });
    expect((await createReservation({ userId: student.id, resourceId, slot: slot(1) }, now)).ok).toBe(true);
    expect(await createReservation({ userId: student.id, resourceId, slot: slot(2) }, now)).toMatchObject({
      ok: false,
      code: "QUOTA_REACHED",
    });
  });

  it("Series: R3 – a new series is refused when the quota is already reached", async () => {
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    await requestOk(student.id, resourceId);
    await requestOk(student.id, resourceId, { ...weekly, startTime: "14:00", endTime: "15:00" });
    const third = await requestSeries(
      { userId: student.id, resourceId, recurrence: { ...weekly, startTime: "16:00", endTime: "17:00" } },
      now,
    );
    expect(third).toMatchObject({ ok: false, code: "QUOTA_REACHED" });
  });

  it("Series: two identical series requested at the same time on the same room: only one passes", async () => {
    const [first, second] = await Promise.all([createUser(ROLE.TEACHER), createUser(ROLE.TEACHER)]);
    const resourceId = await createResource();
    const results = await Promise.all([
      requestSeries({ userId: first.id, resourceId, recurrence: weekly }, now),
      requestSeries({ userId: second.id, resourceId, recurrence: weekly }, now),
    ]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.find((result) => !result.ok)).toMatchObject({ code: "RESOURCE_SLOT_TAKEN" });
  });
});

describe("Recurring reservations – manager decision", () => {
  it("Series: the manager approves the whole series at once, with a history line per slot", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const teacher = await createUser(ROLE.TEACHER);
    const resourceId = await createResource();
    const { seriesId } = await requestOk(teacher.id, resourceId);

    expect((await listPendingSeries()).some((item) => item.seriesId === seriesId && item.pendingCount === 4)).toBe(true);
    const slots = await seriesSlots(seriesId);
    expect((await listPendingRequests()).some((item) => slots.some((slot) => slot.id === item.id))).toBe(false);

    expect(await decideSeries(seriesId, manager.id, "approve", now)).toEqual({ ok: true, status: "approved", count: 4 });
    for (const slot of await seriesSlots(seriesId)) {
      expect(slot.status).toBe("approved");
      expect((await eventRows({ reservationId: slot.id })).at(-1)).toEqual({
        actor_id: manager.id,
        action: "approved",
        old_status: "pending",
        new_status: "approved",
      });
    }
    expect((await listPendingSeries()).some((item) => item.seriesId === seriesId)).toBe(false);
  });

  it("Series: one slot of a series cannot be decided alone", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const teacher = await createUser(ROLE.TEACHER);
    const { seriesId } = await requestOk(teacher.id, await createResource());
    const [slot] = await seriesSlots(seriesId);
    expect(await decideReservation(slot?.id ?? 0, manager.id, "approve", now)).toMatchObject({
      ok: false,
      code: "SERIES_DECIDED_TOGETHER",
    });
  });

  it("Series: R7 – once its first slot has started, a series can only be rejected", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const teacher = await createUser(ROLE.TEACHER);
    const { seriesId } = await requestOk(teacher.id, await createResource());
    const later = new Date("2027-02-01T09:00:00.000Z");
    expect(await decideSeries(seriesId, manager.id, "approve", later)).toMatchObject({ ok: false, code: "START_PASSED" });
    expect(await decideSeries(seriesId, manager.id, "reject", later)).toMatchObject({ ok: true, status: "rejected" });
    expect(await decideSeries(seriesId, manager.id, "reject", later)).toMatchObject({ ok: false, code: "NOT_PENDING" });
  });

  it("Series: a teacher cannot decide a series", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const { seriesId } = await requestOk(teacher.id, await createResource());
    expect(await decideSeries(seriesId, teacher.id, "approve", now)).toMatchObject({ ok: false, code: "NOT_MANAGER" });
  });
});

describe("Recurring reservations – cancellation", () => {
  it("Series: R4 – cancelling the series cancels every slot except those starting in less than 24 h", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const { seriesId } = await requestOk(teacher.id, await createResource());
    const dayBeforeFirst = new Date("2027-01-31T12:00:00.000Z");

    expect(await cancelSeries(seriesId, teacher.id, dayBeforeFirst)).toEqual({ ok: true, cancelled: 3, tooLate: 1 });
    expect((await seriesSlots(seriesId)).map((slot) => slot.status)).toEqual([
      "pending",
      "cancelled",
      "cancelled",
      "cancelled",
    ]);
  });

  it("Series: one slot can be cancelled alone; the rest of the series stays", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const { seriesId } = await requestOk(teacher.id, await createResource());
    const [, second] = await seriesSlots(seriesId);
    expect(await cancelReservation(second?.id ?? 0, teacher.id, now)).toEqual({ ok: true });
    expect((await seriesSlots(seriesId)).map((slot) => slot.status)).toEqual([
      "pending",
      "cancelled",
      "pending",
      "pending",
    ]);
  });

  it("Series: R4 – a user cannot cancel someone else's series", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const other = await createUser(ROLE.TEACHER);
    const { seriesId } = await requestOk(teacher.id, await createResource());
    expect(await cancelSeries(seriesId, other.id, now)).toMatchObject({ ok: false, code: "NOT_OWNER" });
  });
});
