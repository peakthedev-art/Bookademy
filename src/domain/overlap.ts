import type { ReservationStatus, RuleResult, TimeSlot } from "./types";

export type BookedSlot = TimeSlot & {
  status: ReservationStatus;
};

export function slotsOverlap(a: TimeSlot, b: TimeSlot): boolean {
  throw new Error("Not implemented");
}

export function blocksSlot(status: ReservationStatus): boolean {
  throw new Error("Not implemented");
}

export function checkResourceAvailable(slot: TimeSlot, resourceBookings: BookedSlot[]): RuleResult {
  throw new Error("Not implemented");
}

export function checkUserAvailable(slot: TimeSlot, userBookings: BookedSlot[]): RuleResult {
  throw new Error("Not implemented");
}
