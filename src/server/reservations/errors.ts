import { RULE_MESSAGES } from "@/domain/errors";
import type { RuleErrorCode } from "@/domain/types";

export type ServiceErrorCode =
  | RuleErrorCode
  | "RESOURCE_NOT_FOUND"
  | "RESERVATION_NOT_FOUND"
  | "USER_NOT_FOUND"
  | "NOT_MANAGER"
  | "RESOURCE_NAME_TAKEN";

export type ServiceFailure = { ok: false; code: ServiceErrorCode; message: string };

const SERVICE_MESSAGES: Record<ServiceErrorCode, string> = {
  ...RULE_MESSAGES,
  RESOURCE_NOT_FOUND: "Cette ressource n'existe pas.",
  RESERVATION_NOT_FOUND: "Cette réservation n'existe pas.",
  USER_NOT_FOUND: "Utilisateur introuvable.",
  NOT_MANAGER: "Seul un gestionnaire peut faire cette action.",
  RESOURCE_NAME_TAKEN: "Une ressource porte déjà ce nom.",
};

export function serviceFailure(code: ServiceErrorCode): ServiceFailure {
  return { ok: false, code, message: SERVICE_MESSAGES[code] };
}
