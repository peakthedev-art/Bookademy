import { accept, refuse } from "./errors";
import type { ReservationStatus, RuleResult, TimeSlot } from "./types";

export type BookedSlot = TimeSlot & {
  status: ReservationStatus;
};

export function slotsOverlap(a: TimeSlot, b: TimeSlot): boolean {
  return a.start.getTime() < b.end.getTime() && b.start.getTime() < a.end.getTime();
}

export function blocksSlot(status: ReservationStatus): boolean {
  return status === "pending" || status === "approved";
}

function hasBlockingOverlap(slot: TimeSlot, bookings: BookedSlot[]): boolean {
  return bookings.some((booking) => blocksSlot(booking.status) && slotsOverlap(slot, booking));
}

export function checkResourceAvailable(slot: TimeSlot, resourceBookings: BookedSlot[]): RuleResult {
  return hasBlockingOverlap(slot, resourceBookings) ? refuse("RESOURCE_SLOT_TAKEN") : accept();
}

export function checkUserAvailable(slot: TimeSlot, userBookings: BookedSlot[]): RuleResult {
  return hasBlockingOverlap(slot, userBookings) ? refuse("USER_SLOT_TAKEN") : accept();
}
