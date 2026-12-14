import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import { createReservation } from "@/server/reservations/createReservation";
import { forgetLoadedData, getDataFilePath, parseStoreData, writeStore } from "@/server/store/store";
import { createResource, createUser, readData } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");
const slot = {
  start: new Date("2027-01-20T09:00:00.000Z"),
  end: new Date("2027-01-20T10:00:00.000Z"),
};

async function reservationWithEvent(): Promise<number> {
  const teacher = await createUser(ROLE.TEACHER);
  const resourceId = await createResource();
  const result = await createReservation({ userId: teacher.id, resourceId, slot }, now);
  if (!result.ok) {
    throw new Error(`Reservation failed in test: ${result.code}`);
  }
  return result.reservationId;
}

describe("R5 – the history is append-only (replaces the MySQL triggers)", () => {
  it("R5: changing an existing history line is refused and nothing is saved", async () => {
    const reservationId = await reservationWithEvent();
    const before = await readData();
    await expect(
      writeStore((data) => {
        const event = data.reservationEvents.find((item) => item.reservationId === reservationId);
        if (event) {
          event.action = "cancelled";
        }
      }),
    ).rejects.toThrow("append-only");
    expect(await readData()).toEqual(before);
  });

  it("R5: deleting a history line is refused and nothing is saved", async () => {
    await reservationWithEvent();
    const before = await readData();
    await expect(
      writeStore((data) => {
        data.reservationEvents.pop();
      }),
    ).rejects.toThrow("append-only");
    expect(await readData()).toEqual(before);
  });
});

describe("Store – JSON file", () => {
  it("Store: an operation that fails changes nothing (like a transaction rollback)", async () => {
    const before = await readData();
    await expect(
      writeStore((data) => {
        data.users = [];
        throw new Error("failure in the middle of the work");
      }),
    ).rejects.toThrow("failure in the middle of the work");
    expect(await readData()).toEqual(before);
  });

  it("Store: every change is written to the JSON file and read back after a restart", async () => {
    const user = await createUser(ROLE.STUDENT);
    const fileData = parseStoreData(await readFile(getDataFilePath(), "utf8"));
    expect(fileData.users.some((item) => item.id === user.id)).toBe(true);

    forgetLoadedData();
    expect((await readData()).users.some((item) => item.id === user.id)).toBe(true);
  });

  it("Store: passwords and session tokens are stored hashed in the file, never in clear", async () => {
    const user = await createUser(ROLE.STUDENT);
    const text = await readFile(getDataFilePath(), "utf8");
    const stored = parseStoreData(text).users.find((item) => item.id === user.id);
    expect(stored?.password.startsWith("$2b$")).toBe(true);
    expect(text).not.toContain("Test-password-123");
  });
});
