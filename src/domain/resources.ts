import { accept, refuse } from "./errors";
import type { RuleResult } from "./types";

export type ResourceType = "room" | "equipment";

export type ResourceInput = {
  name: string;
  type: ResourceType;
  isLab: boolean;
  requiresValidation: boolean;
};

export type RemovalMode = "delete" | "deactivate";

const MAX_RESOURCE_NAME_LENGTH = 100;

export function checkResourceInput(input: ResourceInput): RuleResult {
  const name = input.name.trim();
  if (name.length === 0 || name.length > MAX_RESOURCE_NAME_LENGTH) {
    return refuse("INVALID_RESOURCE_NAME");
  }
  if (input.isLab && input.type !== "room") {
    return refuse("LAB_MUST_BE_ROOM");
  }
  return accept();
}

export function checkResourceEdit(
  current: ResourceInput,
  next: ResourceInput,
  hasActiveReservations: boolean,
): RuleResult {
  const rulesChanged =
    current.type !== next.type ||
    current.isLab !== next.isLab ||
    current.requiresValidation !== next.requiresValidation;
  if (hasActiveReservations && rulesChanged) {
    return refuse("RESOURCE_HAS_ACTIVE_RESERVATIONS");
  }
  return accept();
}

export function getRemovalMode(reservationCount: number): RemovalMode {
  return reservationCount > 0 ? "deactivate" : "delete";
}
