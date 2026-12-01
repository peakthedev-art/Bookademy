import type { RowDataPacket } from "mysql2/promise";
import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import type { TimeSlot } from "@/domain/types";
import { getPool } from "@/server/db";
import { decideReservation } from "@/server/manager/decideReservation";
import { listHistory, listPendingRequests } from "@/server/manager/queries";
import type { HistoryFilters } from "@/server/manager/queries";
import { createResource as createResourceAsManager, removeResource, updateResource } from "@/server/manager/resources";
import { cancelReservation } from "@/server/reservations/cancelReservation";
import { createReservation } from "@/server/reservations/createReservation";
import { createResource, createUser } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");
const afterStart = new Date("2027-01-20T09:30:00.000Z");
const noFilters: HistoryFilters = { resourceId: null, userId: null, action: null, from: null, to: null };

function slot(day: number, startHour: number, endHour: number): TimeSlot {
  const date = `2027-01-${String(day).padStart(2, "0")}`;
  return {
    start: new Date(`${date}T${String(startHour).padStart(2, "0")}:00:00.000Z`),
    end: new Date(`${date}T${String(endHour).padStart(2, "0")}:00:00.000Z`),
  };
}

async function pendingRequest(): Promise<{ reservationId: number; requesterId: number; resourceId: number }> {
  const requester = await createUser(ROLE.TEACHER);
  const resourceId = await createResource({ requiresValidation: true });
  const result = await createReservation({ userId: requester.id, resourceId, slot: slot(20, 9, 10) }, now);
  if (!result.ok || result.status !== "pending") {
    throw new Error("Could not create a pending request in test");
  }
  return { reservationId: result.reservationId, requesterId: requester.id, resourceId };
}

async function statusOf(reservationId: number): Promise<string> {
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT status FROM reservations WHERE id = ?", [
    reservationId,
  ]);
  return String(rows[0]?.status);
}

async function eventsOf(reservationId: number): Promise<RowDataPacket[]> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    "SELECT actor_id, action, old_status, new_status FROM reservation_events WHERE reservation_id = ? ORDER BY id",
    [reservationId],
  );
  return rows;
}

async function resourceRow(resourceId: number): Promise<RowDataPacket | undefined> {
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT id, is_active FROM resources WHERE id = ?", [
    resourceId,
  ]);
  return rows[0];
}

describe("R7 – manager decisions", () => {
  it("R7: a manager approves a pending request starting in the future, with a history line", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId } = await pendingRequest();

    expect(await decideReservation(reservationId, manager.id, "approve", now)).toEqual({ ok: true, status: "approved" });
    expect(await statusOf(reservationId)).toBe("approved");
    expect((await eventsOf(reservationId)).at(-1)).toEqual({
      actor_id: manager.id,
      action: "approved",
      old_status: "pending",
      new_status: "approved",
    });
  });

  it("R7: a manager rejects a pending request, with a history line", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId } = await pendingRequest();

    expect(await decideReservation(reservationId, manager.id, "reject", now)).toEqual({ ok: true, status: "rejected" });
    expect((await eventsOf(reservationId)).at(-1)).toEqual({
      actor_id: manager.id,
      action: "rejected",
      old_status: "pending",
      new_status: "rejected",
    });
  });

  it("R7: approving a request whose start has passed is refused, and nothing changes", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId } = await pendingRequest();

    expect(await decideReservation(reservationId, manager.id, "approve", afterStart)).toMatchObject({
      ok: false,
      code: "START_PASSED",
    });
    expect(await statusOf(reservationId)).toBe("pending");
    expect(await eventsOf(reservationId)).toHaveLength(1);
  });

  it("R7: a request whose start has passed can still be rejected", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId } = await pendingRequest();
    expect(await decideReservation(reservationId, manager.id, "reject", afterStart)).toEqual({
      ok: true,
      status: "rejected",
    });
  });

  it("R7: an already approved request cannot be decided again", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId } = await pendingRequest();
    await decideReservation(reservationId, manager.id, "approve", now);
    expect(await decideReservation(reservationId, manager.id, "reject", now)).toMatchObject({
      ok: false,
      code: "NOT_PENDING",
    });
  });

  it("R7: a cancelled request cannot be approved", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId, requesterId } = await pendingRequest();
    await cancelReservation(reservationId, requesterId, now);
    expect(await decideReservation(reservationId, manager.id, "approve", now)).toMatchObject({
      ok: false,
      code: "NOT_PENDING",
    });
  });

  it("Roles: a teacher cannot approve a request (checked in the service, not only on the page)", async () => {
    const teacher = await createUser(ROLE.TEACHER);
    const { reservationId } = await pendingRequest();
    expect(await decideReservation(reservationId, teacher.id, "approve", now)).toMatchObject({
      ok: false,
      code: "NOT_MANAGER",
    });
    expect(await statusOf(reservationId)).toBe("pending");
  });

  it("R1: a rejected request frees the slot for someone else", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const other = await createUser(ROLE.TEACHER);
    const { reservationId, resourceId } = await pendingRequest();
    await decideReservation(reservationId, manager.id, "reject", now);
    expect(await createReservation({ userId: other.id, resourceId, slot: slot(20, 9, 10) }, now)).toMatchObject({
      ok: true,
    });
  });

  it("R7: the pending list contains the request until it is decided", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId } = await pendingRequest();
    expect((await listPendingRequests()).map((request) => request.id)).toContain(reservationId);
    await decideReservation(reservationId, manager.id, "approve", now);
    expect((await listPendingRequests()).map((request) => request.id)).not.toContain(reservationId);
  });
});

describe("R6 – resource removal", () => {
  it("R6: removing a resource that has reservations deactivates it; reservations and history stay readable", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const teacher = await createUser(ROLE.TEACHER);
    const resourceId = await createResource();
    const reservation = await createReservation({ userId: teacher.id, resourceId, slot: slot(20, 9, 10) }, now);
    if (!reservation.ok) {
      throw new Error("setup failed");
    }

    expect(await removeResource(resourceId, manager.id)).toEqual({ ok: true, mode: "deactivate" });
    expect(await resourceRow(resourceId)).toMatchObject({ id: resourceId, is_active: 0 });
    expect(await statusOf(reservation.reservationId)).toBe("approved");
    expect(await listHistory({ ...noFilters, resourceId })).toHaveLength(1);
  });

  it("R6: a deactivated resource can no longer be reserved", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const teacher = await createUser(ROLE.TEACHER);
    const resourceId = await createResource();
    await createReservation({ userId: teacher.id, resourceId, slot: slot(20, 9, 10) }, now);
    await removeResource(resourceId, manager.id);
    expect(await createReservation({ userId: teacher.id, resourceId, slot: slot(21, 9, 10) }, now)).toMatchObject({
      ok: false,
      code: "RESOURCE_INACTIVE",
    });
  });

  it("R6: a resource whose only reservation was cancelled still has history, so it is deactivated, not deleted", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const teacher = await createUser(ROLE.TEACHER);
    const resourceId = await createResource();
    const reservation = await createReservation({ userId: teacher.id, resourceId, slot: slot(20, 9, 10) }, now);
    if (!reservation.ok) {
      throw new Error("setup failed");
    }
    await cancelReservation(reservation.reservationId, teacher.id, now);
    expect(await removeResource(resourceId, manager.id)).toEqual({ ok: true, mode: "deactivate" });
  });

  it("R6: a resource that was never reserved is deleted for real", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const resourceId = await createResource();
    expect(await removeResource(resourceId, manager.id)).toEqual({ ok: true, mode: "delete" });
    expect(await resourceRow(resourceId)).toBeUndefined();
  });

  it("D4: a pending request on a deactivated resource can still be approved", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId, resourceId } = await pendingRequest();
    await removeResource(resourceId, manager.id);
    expect(await decideReservation(reservationId, manager.id, "approve", now)).toEqual({ ok: true, status: "approved" });
  });

  it("Roles: a student cannot remove a resource", async () => {
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    expect(await removeResource(resourceId, student.id)).toMatchObject({ ok: false, code: "NOT_MANAGER" });
  });
});

describe("Resources – create and update", () => {
  it("Resources: a manager creates a lab room", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const result = await createResourceAsManager(
      { name: `Lab ${Date.now()}`, type: "room", isLab: true, requiresValidation: true },
      manager.id,
    );
    expect(result).toMatchObject({ ok: true });
  });

  it("Resources: two resources cannot have the same name", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const name = `Same name ${Date.now()}`;
    await createResourceAsManager({ name, type: "room", isLab: false, requiresValidation: false }, manager.id);
    expect(
      await createResourceAsManager({ name, type: "equipment", isLab: false, requiresValidation: false }, manager.id),
    ).toMatchObject({ ok: false, code: "RESOURCE_NAME_TAKEN" });
  });

  it("D16: a resource with an active reservation cannot become a lab, but can be renamed", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    await createReservation({ userId: student.id, resourceId, slot: slot(20, 9, 10) }, now);

    expect(
      await updateResource(
        resourceId,
        { name: `Renamed ${resourceId}`, type: "room", isLab: true, requiresValidation: false },
        manager.id,
        now,
      ),
    ).toMatchObject({ ok: false, code: "RESOURCE_HAS_ACTIVE_RESERVATIONS" });
    expect(
      await updateResource(
        resourceId,
        { name: `Renamed ${resourceId}`, type: "room", isLab: false, requiresValidation: false },
        manager.id,
        now,
      ),
    ).toEqual({ ok: true, resourceId });
  });

  it("D16: once its reservations are finished, the resource can be changed again", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const student = await createUser(ROLE.STUDENT);
    const resourceId = await createResource();
    await createReservation({ userId: student.id, resourceId, slot: slot(20, 9, 10) }, now);
    const afterEnd = new Date("2027-01-20T10:00:00.000Z");
    expect(
      await updateResource(
        resourceId,
        { name: `Lab later ${resourceId}`, type: "room", isLab: true, requiresValidation: true },
        manager.id,
        afterEnd,
      ),
    ).toEqual({ ok: true, resourceId });
  });
});

describe("History – filters", () => {
  it("History: filtering by resource, requester and action returns only the matching lines", async () => {
    const manager = await createUser(ROLE.MANAGER);
    const { reservationId, requesterId, resourceId } = await pendingRequest();
    await decideReservation(reservationId, manager.id, "approve", now);

    const byResource = await listHistory({ ...noFilters, resourceId });
    expect(byResource.map((entry) => entry.action)).toEqual(["approved", "requested"]);

    const byRequesterAndAction = await listHistory({ ...noFilters, userId: requesterId, action: "requested" });
    expect(byRequesterAndAction).toHaveLength(1);
    expect(byRequesterAndAction[0]?.reservationId).toBe(reservationId);
  });

  it("History: filtering by period excludes lines outside the dates", async () => {
    const { resourceId } = await pendingRequest();
    const future = new Date("2099-01-01T00:00:00.000Z");
    expect(await listHistory({ ...noFilters, resourceId, from: future })).toHaveLength(0);
    expect(await listHistory({ ...noFilters, resourceId, to: future })).toHaveLength(1);
  });
});
