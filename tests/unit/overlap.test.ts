import { describe, expect, it } from "vitest";
import { blocksSlot, checkResourceAvailable, checkUserAvailable, slotsOverlap } from "@/domain/overlap";
import type { BookedSlot } from "@/domain/overlap";
import { expectAccepted, expectRefused, utc } from "./helpers";

const nineToTen = { start: utc("2027-01-15T09:00"), end: utc("2027-01-15T10:00") };
const tenToEleven = { start: utc("2027-01-15T10:00"), end: utc("2027-01-15T11:00") };

function booked(slot: { start: Date; end: Date }, status: BookedSlot["status"]): BookedSlot {
  return { ...slot, status };
}

describe("R1 – slotsOverlap", () => {
  it("R1: a slot ending at 10:00 and a slot starting at 10:00 do not overlap", () => {
    expect(slotsOverlap(nineToTen, tenToEleven)).toBe(false);
    expect(slotsOverlap(tenToEleven, nineToTen)).toBe(false);
  });

  it("R1: one minute in common is an overlap (09:59 start against a 09:00-10:00 slot)", () => {
    const slot = { start: utc("2027-01-15T09:59"), end: utc("2027-01-15T11:00") };
    expect(slotsOverlap(nineToTen, slot)).toBe(true);
    expect(slotsOverlap(slot, nineToTen)).toBe(true);
  });

  it("R1: a slot inside another slot overlaps", () => {
    const inside = { start: utc("2027-01-15T09:15"), end: utc("2027-01-15T09:45") };
    expect(slotsOverlap(nineToTen, inside)).toBe(true);
    expect(slotsOverlap(inside, nineToTen)).toBe(true);
  });

  it("R1: identical slots overlap", () => {
    expect(slotsOverlap(nineToTen, { ...nineToTen })).toBe(true);
  });

  it("R1: a slot entirely before another one does not overlap", () => {
    const sevenToEight = { start: utc("2027-01-15T07:00"), end: utc("2027-01-15T08:00") };
    expect(slotsOverlap(sevenToEight, nineToTen)).toBe(false);
  });
});

describe("R1 – blocksSlot", () => {
  it("R1: pending and approved reservations block the slot", () => {
    expect(blocksSlot("pending")).toBe(true);
    expect(blocksSlot("approved")).toBe(true);
  });

  it("R1: rejected and cancelled reservations do not block the slot", () => {
    expect(blocksSlot("rejected")).toBe(false);
    expect(blocksSlot("cancelled")).toBe(false);
  });
});

describe("R1 – checkResourceAvailable", () => {
  it("R1: accepts a slot when the resource has no reservation", () => {
    expectAccepted(checkResourceAvailable(nineToTen, []));
  });

  it("R1: refuses a slot overlapping a pending reservation of the resource", () => {
    expectRefused(checkResourceAvailable(nineToTen, [booked(nineToTen, "pending")]), "RESOURCE_SLOT_TAKEN");
  });

  it("R1: refuses a slot overlapping an approved reservation of the resource", () => {
    expectRefused(checkResourceAvailable(nineToTen, [booked(nineToTen, "approved")]), "RESOURCE_SLOT_TAKEN");
  });

  it("R1: accepts a slot overlapping only rejected or cancelled reservations", () => {
    const bookings = [booked(nineToTen, "rejected"), booked(nineToTen, "cancelled")];
    expectAccepted(checkResourceAvailable(nineToTen, bookings));
  });

  it("R1: accepts a slot starting exactly when another reservation ends (10:00/10:00)", () => {
    expectAccepted(checkResourceAvailable(tenToEleven, [booked(nineToTen, "approved")]));
  });
});

describe("C3 – checkUserAvailable", () => {
  it("C3: refuses a slot overlapping a pending reservation of the same user, whatever the resource", () => {
    expectRefused(checkUserAvailable(nineToTen, [booked(nineToTen, "pending")]), "USER_SLOT_TAKEN");
  });

  it("C3: refuses a slot overlapping an approved reservation of the same user", () => {
    expectRefused(checkUserAvailable(nineToTen, [booked(nineToTen, "approved")]), "USER_SLOT_TAKEN");
  });

  it("C3: accepts back-to-back reservations of the same user (10:00/10:00)", () => {
    expectAccepted(checkUserAvailable(tenToEleven, [booked(nineToTen, "approved")]));
  });

  it("C3: ignores the user's rejected and cancelled reservations", () => {
    const bookings = [booked(nineToTen, "rejected"), booked(nineToTen, "cancelled")];
    expectAccepted(checkUserAvailable(nineToTen, bookings));
  });
});
