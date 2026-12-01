import { describe, it } from "vitest";
import { checkCanCancel } from "@/domain/cancellation";
import type { CancellableReservation } from "@/domain/cancellation";
import { addMinutes, expectAccepted, expectRefused, utc } from "./helpers";

const OWNER_ID = 1;
const OTHER_USER_ID = 2;
const start = utc("2027-01-20T10:00");

function reservation(overrides: Partial<CancellableReservation> = {}): CancellableReservation {
  return { userId: OWNER_ID, status: "approved", start, ...overrides };
}

describe("R4 – checkCanCancel: 24h deadline", () => {
  it("R4: cancelling exactly 24h before the start is allowed", () => {
    expectAccepted(checkCanCancel(reservation(), OWNER_ID, addMinutes(start, -24 * 60)));
  });

  it("R4: cancelling 24h minus one minute before the start is refused", () => {
    expectRefused(checkCanCancel(reservation(), OWNER_ID, addMinutes(start, -24 * 60 + 1)), "CANCELLATION_TOO_LATE");
  });

  it("R4: cancelling 24h and one minute before the start is allowed", () => {
    expectAccepted(checkCanCancel(reservation(), OWNER_ID, addMinutes(start, -24 * 60 - 1)));
  });

  it("R4: cancelling after the start is refused", () => {
    expectRefused(checkCanCancel(reservation(), OWNER_ID, addMinutes(start, 30)), "CANCELLATION_TOO_LATE");
  });
});

describe("R4 – checkCanCancel: real 24h across daylight saving time changes", () => {
  it("R4: spring forward – same wall-clock time the day before is only 23 real hours, so it is refused", () => {
    const startAt = utc("2027-03-28T08:00");
    expectRefused(checkCanCancel(reservation({ start: startAt }), OWNER_ID, utc("2027-03-27T09:00")), "CANCELLATION_TOO_LATE");
  });

  it("R4: spring forward – exactly 24 real hours before is allowed", () => {
    const startAt = utc("2027-03-28T08:00");
    expectAccepted(checkCanCancel(reservation({ start: startAt }), OWNER_ID, utc("2027-03-27T08:00")));
  });

  it("R4: fall back – same wall-clock time the day before is 25 real hours, so it is allowed", () => {
    const startAt = utc("2027-10-31T09:00");
    expectAccepted(checkCanCancel(reservation({ start: startAt }), OWNER_ID, utc("2027-10-30T08:00")));
  });

  it("R4: fall back – 24 real hours minus one minute before is refused", () => {
    const startAt = utc("2027-10-31T09:00");
    expectRefused(checkCanCancel(reservation({ start: startAt }), OWNER_ID, utc("2027-10-30T09:01")), "CANCELLATION_TOO_LATE");
  });
});

describe("R4 – checkCanCancel: status and owner", () => {
  const earlyEnough = addMinutes(start, -48 * 60);

  it("R4: a pending reservation can be cancelled", () => {
    expectAccepted(checkCanCancel(reservation({ status: "pending" }), OWNER_ID, earlyEnough));
  });

  it("R4: an approved reservation can be cancelled", () => {
    expectAccepted(checkCanCancel(reservation({ status: "approved" }), OWNER_ID, earlyEnough));
  });

  it("R4: a rejected reservation cannot be cancelled", () => {
    expectRefused(checkCanCancel(reservation({ status: "rejected" }), OWNER_ID, earlyEnough), "NOT_CANCELLABLE_STATUS");
  });

  it("R4: an already cancelled reservation cannot be cancelled again", () => {
    expectRefused(checkCanCancel(reservation({ status: "cancelled" }), OWNER_ID, earlyEnough), "NOT_CANCELLABLE_STATUS");
  });

  it("R4: a user cannot cancel someone else's reservation (including a manager)", () => {
    expectRefused(checkCanCancel(reservation(), OTHER_USER_ID, earlyEnough), "NOT_OWNER");
  });
});
