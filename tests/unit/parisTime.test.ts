import { describe, expect, it } from "vitest";
import { formatParis, formatParisDay, formatParisForDisplay, isSameParisDay, parisLocalToUtc } from "@/domain/parisTime";
import { utc } from "./helpers";

describe("Time zone – parisLocalToUtc: normal days", () => {
  it("Time zone: 10:00 in winter (UTC+1) is 09:00 UTC", () => {
    expect(parisLocalToUtc("2027-01-15", "10:00")).toEqual({ ok: true, utc: utc("2027-01-15T09:00"), ambiguous: false });
  });

  it("Time zone: 10:00 in summer (UTC+2) is 08:00 UTC", () => {
    expect(parisLocalToUtc("2027-07-15", "10:00")).toEqual({ ok: true, utc: utc("2027-07-15T08:00"), ambiguous: false });
  });

  it("Time zone: 00:00 in winter is 23:00 UTC the day before", () => {
    expect(parisLocalToUtc("2027-01-15", "00:00")).toEqual({ ok: true, utc: utc("2027-01-14T23:00"), ambiguous: false });
  });
});

describe("Time zone – parisLocalToUtc: spring forward (2027-03-28, 02:00 becomes 03:00)", () => {
  it("Edge: 02:30 does not exist and is refused", () => {
    expect(parisLocalToUtc("2027-03-28", "02:30")).toMatchObject({ ok: false, code: "NONEXISTENT_LOCAL_TIME" });
  });

  it("Edge: 02:00 does not exist and is refused", () => {
    expect(parisLocalToUtc("2027-03-28", "02:00")).toMatchObject({ ok: false, code: "NONEXISTENT_LOCAL_TIME" });
  });

  it("Edge: 01:59 still exists (UTC+1)", () => {
    expect(parisLocalToUtc("2027-03-28", "01:59")).toEqual({ ok: true, utc: utc("2027-03-28T00:59"), ambiguous: false });
  });

  it("Edge: 03:00 exists (UTC+2)", () => {
    expect(parisLocalToUtc("2027-03-28", "03:00")).toEqual({ ok: true, utc: utc("2027-03-28T01:00"), ambiguous: false });
  });
});

describe("Time zone – parisLocalToUtc: fall back (2027-10-31, 03:00 becomes 02:00)", () => {
  it("Edge: 02:30 exists twice, the first occurrence (summer time) is used and flagged", () => {
    expect(parisLocalToUtc("2027-10-31", "02:30")).toEqual({ ok: true, utc: utc("2027-10-31T00:30"), ambiguous: true });
  });

  it("Edge: 02:00 exists twice, the first occurrence (summer time) is used and flagged", () => {
    expect(parisLocalToUtc("2027-10-31", "02:00")).toEqual({ ok: true, utc: utc("2027-10-31T00:00"), ambiguous: true });
  });

  it("Edge: 02:59 exists twice, the first occurrence (summer time) is used and flagged", () => {
    expect(parisLocalToUtc("2027-10-31", "02:59")).toEqual({ ok: true, utc: utc("2027-10-31T00:59"), ambiguous: true });
  });

  it("Edge: 01:59 exists only once (UTC+2)", () => {
    expect(parisLocalToUtc("2027-10-31", "01:59")).toEqual({ ok: true, utc: utc("2027-10-30T23:59"), ambiguous: false });
  });

  it("Edge: 03:00 exists only once (UTC+1)", () => {
    expect(parisLocalToUtc("2027-10-31", "03:00")).toEqual({ ok: true, utc: utc("2027-10-31T02:00"), ambiguous: false });
  });
});

describe("Time zone – parisLocalToUtc: input validation", () => {
  for (const date of ["2027-13-01", "2027-02-30", "2027-00-10", "15/01/2027", "2027-1-5", ""]) {
    it(`Validation: the date "${date}" is refused`, () => {
      expect(parisLocalToUtc(date, "10:00")).toMatchObject({ ok: false, code: "INVALID_DATE_FORMAT" });
    });
  }

  for (const time of ["24:00", "10:60", "9:00", "10:00:30", "10h00", ""]) {
    it(`Validation: the time "${time}" is refused (format HH:MM, whole minutes)`, () => {
      expect(parisLocalToUtc("2027-01-15", time)).toMatchObject({ ok: false, code: "INVALID_TIME_FORMAT" });
    });
  }

  it("Validation: 29 February is accepted in a leap year", () => {
    expect(parisLocalToUtc("2028-02-29", "10:00")).toMatchObject({ ok: true });
  });
});

describe("Time zone – formatParis", () => {
  it("Time zone: 09:00 UTC in winter is displayed as 10:00", () => {
    expect(formatParis(utc("2027-01-15T09:00"))).toEqual({ date: "2027-01-15", time: "10:00" });
  });

  it("Time zone: 08:00 UTC in summer is displayed as 10:00", () => {
    expect(formatParis(utc("2027-07-15T08:00"))).toEqual({ date: "2027-07-15", time: "10:00" });
  });

  it("Time zone: 23:30 UTC in winter is displayed as 00:30 the next day", () => {
    expect(formatParis(utc("2027-01-14T23:30"))).toEqual({ date: "2027-01-15", time: "00:30" });
  });

  it("Edge: both occurrences of 02:30 on the fall-back night are displayed as 02:30", () => {
    expect(formatParis(utc("2027-10-31T00:30"))).toEqual({ date: "2027-10-31", time: "02:30" });
    expect(formatParis(utc("2027-10-31T01:30"))).toEqual({ date: "2027-10-31", time: "02:30" });
  });
});

describe("Time zone – formatParisForDisplay", () => {
  it("Display: an instant is shown as DD/MM/YYYY HH:MM in Paris time", () => {
    expect(formatParisForDisplay(utc("2027-07-15T08:05"))).toBe("15/07/2027 10:05");
  });
});

describe("Time zone – formatParisDay and isSameParisDay", () => {
  it("Display: 23:30 UTC on 14 January is Friday 15 January in Paris", () => {
    expect(formatParisDay(utc("2027-01-14T23:30"))).toEqual({ weekday: "ven", day: "15", month: "janv", year: "2027" });
  });

  it("Display: a reservation from 23:00 to 01:00 Paris spans two Paris days", () => {
    expect(isSameParisDay(utc("2027-01-15T22:00"), utc("2027-01-16T00:00"))).toBe(false);
    expect(isSameParisDay(utc("2027-01-15T08:00"), utc("2027-01-15T09:00"))).toBe(true);
  });
});
