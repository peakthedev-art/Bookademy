import { describe, it } from "vitest";
import { checkCanDecide } from "@/domain/decision";
import type { DecidableReservation, Decision } from "@/domain/decision";
import type { ReservationStatus } from "@/domain/types";
import { addMinutes, expectAccepted, expectRefused, utc } from "./helpers";

const now = utc("2027-01-15T12:00");
const tomorrow = utc("2027-01-16T12:00");
const yesterday = utc("2027-01-14T12:00");

function pending(start: Date): DecidableReservation {
  return { status: "pending", start };
}

describe("R7 – checkCanDecide: pending requests", () => {
  it("R7: a pending request starting in the future can be approved", () => {
    expectAccepted(checkCanDecide(pending(tomorrow), "approve", now));
  });

  it("R7: a pending request starting in the future can be rejected", () => {
    expectAccepted(checkCanDecide(pending(tomorrow), "reject", now));
  });

  it("R7: a pending request whose start has passed cannot be approved", () => {
    expectRefused(checkCanDecide(pending(yesterday), "approve", now), "START_PASSED");
  });

  it("R7: a pending request whose start has passed can still be rejected", () => {
    expectAccepted(checkCanDecide(pending(yesterday), "reject", now));
  });

  it("R7: a pending request starting exactly now cannot be approved", () => {
    expectRefused(checkCanDecide(pending(now), "approve", now), "START_PASSED");
  });

  it("R7: a pending request starting one minute after now can be approved", () => {
    expectAccepted(checkCanDecide(pending(addMinutes(now, 1)), "approve", now));
  });
});

describe("R7 – checkCanDecide: only pending requests can be decided", () => {
  const statuses: ReservationStatus[] = ["approved", "rejected", "cancelled"];
  const decisions: Decision[] = ["approve", "reject"];

  for (const status of statuses) {
    for (const decision of decisions) {
      it(`R7: a reservation with status ${status} cannot be decided (${decision})`, () => {
        expectRefused(checkCanDecide({ status, start: tomorrow }, decision, now), "NOT_PENDING");
      });
    }
  }
});
