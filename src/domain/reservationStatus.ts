import type { ReservationStatus } from "./types";

export function getInitialStatus(requiresValidation: boolean): ReservationStatus {
  return requiresValidation ? "pending" : "approved";
}
