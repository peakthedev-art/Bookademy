import { describe, expect, it } from "vitest";
import { checkQuota, getQuota, isActive } from "@/domain/quota";
import type { QuotaReservation } from "@/domain/quota";
import { ROLE } from "@/domain/types";
import { addMinutes, expectAccepted, expectRefused, utc } from "./helpers";

const now = utc("2027-01-15T12:00");
const tomorrow = utc("2027-01-16T12:00");
const yesterday = utc("2027-01-14T12:00");

function activeReservations(count: number): QuotaReservation[] {
  return Array.from({ length: count }, () => ({ status: "approved" as const, end: tomorrow }));
}

describe("R3 – getQuota", () => {
  it("R3: a student has a quota of 2 active reservations", () => {
    expect(getQuota(ROLE.STUDENT)).toBe(2);
  });

  it("R3: a teacher has a quota of 5 active reservations", () => {
    expect(getQuota(ROLE.TEACHER)).toBe(5);
  });

  it("R3: a manager has a quota of 0 (managers do not make reservations)", () => {
    expect(getQuota(ROLE.MANAGER)).toBe(0);
  });
});

describe("R3 – isActive", () => {
  it("R3: a pending reservation ending in the future is active", () => {
    expect(isActive({ status: "pending", end: tomorrow }, now)).toBe(true);
  });

  it("R3: an approved reservation ending in the future is active", () => {
    expect(isActive({ status: "approved", end: tomorrow }, now)).toBe(true);
  });

  it("R3: a reservation ending exactly now is no longer active", () => {
    expect(isActive({ status: "approved", end: now }, now)).toBe(false);
  });

  it("R3: a reservation ending one minute after now is still active", () => {
    expect(isActive({ status: "approved", end: addMinutes(now, 1) }, now)).toBe(true);
  });

  it("R3: a reservation that already ended is not active", () => {
    expect(isActive({ status: "approved", end: yesterday }, now)).toBe(false);
  });

  it("R3: rejected and cancelled reservations are not active", () => {
    expect(isActive({ status: "rejected", end: tomorrow }, now)).toBe(false);
    expect(isActive({ status: "cancelled", end: tomorrow }, now)).toBe(false);
  });
});

describe("R3 – checkQuota", () => {
  it("R3: a student with 1 active reservation (just below the quota) can ask for another one", () => {
    expectAccepted(checkQuota(ROLE.STUDENT, activeReservations(1), now));
  });

  it("R3: a student with 2 active reservations (quota reached) is refused", () => {
    expectRefused(checkQuota(ROLE.STUDENT, activeReservations(2), now), "QUOTA_REACHED");
  });

  it("R3: a teacher with 4 active reservations (just below the quota) can ask for another one", () => {
    expectAccepted(checkQuota(ROLE.TEACHER, activeReservations(4), now));
  });

  it("R3: a teacher with 5 active reservations (quota reached) is refused", () => {
    expectRefused(checkQuota(ROLE.TEACHER, activeReservations(5), now), "QUOTA_REACHED");
  });

  it("R3: pending reservations count in the quota", () => {
    const reservations: QuotaReservation[] = [
      { status: "pending", end: tomorrow },
      { status: "pending", end: tomorrow },
    ];
    expectRefused(checkQuota(ROLE.STUDENT, reservations, now), "QUOTA_REACHED");
  });

  it("R3: finished, rejected and cancelled reservations do not count in the quota", () => {
    const reservations: QuotaReservation[] = [
      { status: "approved", end: yesterday },
      { status: "approved", end: now },
      { status: "rejected", end: tomorrow },
      { status: "cancelled", end: tomorrow },
      { status: "approved", end: tomorrow },
    ];
    expectAccepted(checkQuota(ROLE.STUDENT, reservations, now));
  });

  it("R3 / role change: a former teacher with 4 active reservations who is now a student is refused", () => {
    expectRefused(checkQuota(ROLE.STUDENT, activeReservations(4), now), "QUOTA_REACHED");
  });
});
