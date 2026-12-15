import { RULE_MESSAGES } from "@/domain/errors";
import type { RuleErrorCode } from "@/domain/types";

export type ServiceErrorCode =
  | RuleErrorCode
  | "RESOURCE_NOT_FOUND"
  | "RESERVATION_NOT_FOUND"
  | "USER_NOT_FOUND"
  | "NOT_MANAGER"
  | "RESOURCE_NAME_TAKEN"
  | "SERIES_NOT_FOUND"
  | "SERIES_DECIDED_TOGETHER";

export type ServiceFailure = { ok: false; code: ServiceErrorCode; message: string };

const SERVICE_MESSAGES: Record<ServiceErrorCode, string> = {
  ...RULE_MESSAGES,
  RESOURCE_NOT_FOUND: "Cette ressource n'existe pas.",
  RESERVATION_NOT_FOUND: "Cette réservation n'existe pas.",
  USER_NOT_FOUND: "Utilisateur introuvable.",
  NOT_MANAGER: "Seul un gestionnaire peut faire cette action.",
  RESOURCE_NAME_TAKEN: "Une ressource porte déjà ce nom.",
  SERIES_NOT_FOUND: "Cette réservation récurrente n'existe pas.",
  SERIES_DECIDED_TOGETHER:
    "Ce créneau fait partie d'une réservation récurrente : validez ou refusez toute la série depuis « Demandes récurrentes ».",
};

export function serviceFailure(code: ServiceErrorCode): ServiceFailure {
  return { ok: false, code, message: SERVICE_MESSAGES[code] };
}
