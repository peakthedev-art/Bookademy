import { describe, expect, it } from "vitest";
import { MAX_OCCURRENCES, planOccurrences, reservationsForQuota } from "@/domain/recurrence";
import type { RecurrenceInput } from "@/domain/recurrence";

function plan(input: Partial<RecurrenceInput>) {
  return planOccurrences({
    frequency: "weekly",
    firstDate: "2027-03-01",
    untilDate: "2027-03-22",
    startTime: "10:00",
    endTime: "11:30",
    ...input,
  });
}

function startsOf(input: Partial<RecurrenceInput>): string[] {
  const result = plan(input);
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.occurrences.map((occurrence) => occurrence.start.toISOString());
}

describe("Recurrence – planning the slots of a series", () => {
  it("Recurrence: weekly from Monday 1 March to Monday 22 March gives 4 slots, same Paris time", () => {
    expect(startsOf({})).toEqual([
      "2027-03-01T09:00:00.000Z",
      "2027-03-08T09:00:00.000Z",
      "2027-03-15T09:00:00.000Z",
      "2027-03-22T09:00:00.000Z",
    ]);
  });

  it("Recurrence: every slot keeps its duration and its end date", () => {
    const result = plan({});
    if (!result.ok) {
      throw new Error(result.message);
    }
    expect(result.occurrences[0]?.end.toISOString()).toBe("2027-03-01T10:30:00.000Z");
    expect(result.occurrences[0]?.date).toBe("2027-03-01");
  });

  it("Recurrence: daily gives one slot per day, end date included", () => {
    expect(startsOf({ frequency: "daily", firstDate: "2027-03-01", untilDate: "2027-03-03" })).toHaveLength(3);
  });

  it("Recurrence: monthly keeps the day number and skips months that do not have it (31st)", () => {
    expect(startsOf({ frequency: "monthly", firstDate: "2027-01-31", untilDate: "2027-05-31" })).toEqual([
      "2027-01-31T09:00:00.000Z",
      "2027-03-31T08:00:00.000Z",
      "2027-05-31T08:00:00.000Z",
    ]);
  });

  it("Recurrence: across the switch to winter time, the slot stays at 10:00 Paris (UTC hour changes)", () => {
    expect(startsOf({ firstDate: "2027-10-24", untilDate: "2027-11-07" })).toEqual([
      "2027-10-24T08:00:00.000Z",
      "2027-10-31T09:00:00.000Z",
      "2027-11-07T09:00:00.000Z",
    ]);
  });

  it("Recurrence: an end time earlier than the start time means the slot ends the next day (crosses midnight)", () => {
    const result = plan({ startTime: "23:00", endTime: "01:00", untilDate: "2027-03-08" });
    if (!result.ok) {
      throw new Error(result.message);
    }
    expect(result.occurrences[0]?.end.toISOString()).toBe("2027-03-02T00:00:00.000Z");
  });

  it("Recurrence: a time that does not exist on one of the dates (summer time) is refused, with that date", () => {
    const result = plan({ firstDate: "2027-03-21", untilDate: "2027-04-04", startTime: "02:30", endTime: "04:00" });
    expect(result).toMatchObject({ ok: false, code: "NONEXISTENT_LOCAL_TIME", date: "2027-03-28" });
  });

  it(`Recurrence: more than ${MAX_OCCURRENCES} slots is refused, ${MAX_OCCURRENCES} is accepted`, () => {
    expect(plan({ frequency: "daily", firstDate: "2027-03-01", untilDate: "2027-03-17" })).toMatchObject({
      ok: false,
      code: "RECURRENCE_TOO_MANY",
    });
    expect(startsOf({ frequency: "daily", firstDate: "2027-03-01", untilDate: "2027-03-16" })).toHaveLength(16);
  });

  it("Recurrence: a series must have at least 2 slots", () => {
    expect(plan({ untilDate: "2027-03-01" })).toMatchObject({ ok: false, code: "RECURRENCE_TOO_FEW" });
  });

  it("Recurrence: an end date before the first date is refused", () => {
    expect(plan({ untilDate: "2027-02-28" })).toMatchObject({ ok: false, code: "RECURRENCE_END_BEFORE_START" });
  });

  it("Recurrence: an unknown frequency or a badly written date is refused", () => {
    expect(plan({ frequency: "yearly" as "weekly" })).toMatchObject({ ok: false, code: "INVALID_FREQUENCY" });
    expect(plan({ untilDate: "22/03/2027" })).toMatchObject({ ok: false, code: "INVALID_DATE_FORMAT" });
  });
});

describe("Recurrence – quota (a series counts as one reservation)", () => {
  const now = new Date("2027-03-01T12:00:00.000Z");
  const future = (day: number) => ({
    status: "approved" as const,
    end: new Date(`2027-03-${String(day).padStart(2, "0")}T10:00:00.000Z`),
  });

  it("Quota: a series with several slots to come counts once; single reservations each count", () => {
    const counted = reservationsForQuota(
      [
        { ...future(8), seriesId: 4 },
        { ...future(15), seriesId: 4 },
        { ...future(22), seriesId: 4 },
        { ...future(9), seriesId: undefined },
        { ...future(10), seriesId: undefined },
      ],
      now,
    );
    expect(counted).toHaveLength(3);
  });

  it("Quota: a series whose slots are all past or cancelled no longer counts", () => {
    const counted = reservationsForQuota(
      [
        { status: "approved", end: new Date("2027-02-20T10:00:00.000Z"), seriesId: 7 },
        { status: "cancelled", end: new Date("2027-03-20T10:00:00.000Z"), seriesId: 7 },
      ],
      now,
    );
    expect(counted).toHaveLength(0);
  });
});
