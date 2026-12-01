import { describe, expect, it } from "vitest";
import { checkDuration, checkStartInFuture, getDurationMinutes } from "@/domain/timeRange";
import { addMinutes, expectAccepted, expectRefused, paris, utc } from "./helpers";

const start = utc("2027-01-15T09:00");

function slotOf(minutes: number) {
  return { start, end: addMinutes(start, minutes) };
}

describe("C1 – getDurationMinutes", () => {
  it("C1: a 09:00-10:30 slot lasts 90 minutes", () => {
    expect(getDurationMinutes(slotOf(90))).toBe(90);
  });
});

describe("C1 – checkDuration: bounds", () => {
  it("C1: a zero duration is refused", () => {
    expectRefused(checkDuration(slotOf(0)), "INVALID_DURATION");
  });

  it("C1: a negative duration is refused", () => {
    expectRefused(checkDuration(slotOf(-30)), "INVALID_DURATION");
  });

  it("C1: 4 minutes is refused (minimum is 5 minutes)", () => {
    expectRefused(checkDuration(slotOf(4)), "DURATION_TOO_SHORT");
  });

  it("C1: exactly 5 minutes is accepted", () => {
    expectAccepted(checkDuration(slotOf(5)));
  });

  it("C1: exactly 10 hours is accepted", () => {
    expectAccepted(checkDuration(slotOf(600)));
  });

  it("C1: 10 hours and 1 minute is refused (maximum is 10 hours)", () => {
    expectRefused(checkDuration(slotOf(601)), "DURATION_TOO_LONG");
  });
});

describe("C1 – checkDuration: whole minutes only", () => {
  it("C1: a start with seconds is refused", () => {
    const slot = { start: new Date("2027-01-15T09:00:30.000Z"), end: utc("2027-01-15T10:00") };
    expectRefused(checkDuration(slot), "NOT_WHOLE_MINUTES");
  });

  it("C1: an end with seconds is refused", () => {
    const slot = { start, end: new Date("2027-01-15T09:30:45.000Z") };
    expectRefused(checkDuration(slot), "NOT_WHOLE_MINUTES");
  });

  it("C1: an end with milliseconds is refused", () => {
    const slot = { start, end: new Date("2027-01-15T10:00:00.500Z") };
    expectRefused(checkDuration(slot), "NOT_WHOLE_MINUTES");
  });
});

describe("Edge cases – midnight and daylight saving time", () => {
  it("Edge: a reservation crossing midnight (23:00-01:00 Paris) is accepted and lasts 2 hours", () => {
    const slot = { start: paris("2027-01-15", "23:00"), end: paris("2027-01-16", "01:00") };
    expect(getDurationMinutes(slot)).toBe(120);
    expectAccepted(checkDuration(slot));
  });

  it("Edge: 01:00-04:00 Paris on the fall-back night lasts 4 real hours", () => {
    const slot = { start: paris("2027-10-31", "01:00"), end: paris("2027-10-31", "04:00") };
    expect(getDurationMinutes(slot)).toBe(240);
    expectAccepted(checkDuration(slot));
  });

  it("Edge: 01:00-04:00 Paris on the spring-forward night lasts 2 real hours", () => {
    const slot = { start: paris("2027-03-28", "01:00"), end: paris("2027-03-28", "04:00") };
    expect(getDurationMinutes(slot)).toBe(120);
  });

  it("C1 / edge: 00:00-10:00 Paris on the fall-back night lasts 11 real hours and is refused", () => {
    const slot = { start: paris("2027-10-31", "00:00"), end: paris("2027-10-31", "10:00") };
    expect(getDurationMinutes(slot)).toBe(660);
    expectRefused(checkDuration(slot), "DURATION_TOO_LONG");
  });

  it("C1 / edge: 00:00-10:00 Paris on the spring-forward night lasts 9 real hours and is accepted", () => {
    const slot = { start: paris("2027-03-28", "00:00"), end: paris("2027-03-28", "10:00") };
    expect(getDurationMinutes(slot)).toBe(540);
    expectAccepted(checkDuration(slot));
  });
});

describe("C2 – checkStartInFuture", () => {
  const now = utc("2027-01-15T12:00");

  it("C2: a start equal to now is refused", () => {
    expectRefused(checkStartInFuture(now, now), "START_NOT_IN_FUTURE");
  });

  it("C2: a start in the past is refused", () => {
    expectRefused(checkStartInFuture(addMinutes(now, -60), now), "START_NOT_IN_FUTURE");
  });

  it("C2: a start one minute after now is accepted", () => {
    expectAccepted(checkStartInFuture(addMinutes(now, 1), now));
  });
});
