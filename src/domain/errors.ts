import type { RuleErrorCode, RuleResult } from "./types";

export const RULE_MESSAGES: Record<RuleErrorCode, string> = {
  RESOURCE_SLOT_TAKEN: "Cette ressource est déjà réservée sur ce créneau.",
  USER_SLOT_TAKEN: "Vous avez déjà une réservation sur ce créneau.",
  QUOTA_REACHED: "Vous avez atteint votre nombre maximum de réservations actives.",
  NOT_OWNER: "Vous ne pouvez annuler que vos propres réservations.",
  NOT_CANCELLABLE_STATUS: "Seule une réservation en attente ou validée peut être annulée.",
  CANCELLATION_TOO_LATE: "Une réservation ne peut plus être annulée moins de 24 heures avant son début.",
  ROLE_CANNOT_RESERVE: "Un gestionnaire ne peut pas faire de réservation.",
  RESOURCE_INACTIVE: "Cette ressource est désactivée et ne peut plus être réservée.",
  LAB_TEACHERS_ONLY: "Seuls les enseignants peuvent réserver une salle de TP.",
  NOT_PENDING: "Seule une demande en attente peut être validée ou refusée.",
  START_PASSED: "Le début de cette demande est passé : elle peut seulement être refusée.",
  NOT_WHOLE_MINUTES: "Les heures doivent être en minutes entières (sans secondes).",
  INVALID_DURATION: "L'heure de fin doit être après l'heure de début.",
  DURATION_TOO_SHORT: "Une réservation doit durer au moins 5 minutes.",
  DURATION_TOO_LONG: "Une réservation ne peut pas durer plus de 10 heures.",
  START_NOT_IN_FUTURE: "Le début de la réservation doit être dans le futur.",
  INVALID_DATE_FORMAT: "La date est invalide (format attendu : AAAA-MM-JJ).",
  INVALID_TIME_FORMAT: "L'heure est invalide (format attendu : HH:MM).",
  NONEXISTENT_LOCAL_TIME:
    "Cette heure n'existe pas à Paris ce jour-là (passage à l'heure d'été) : choisissez une autre heure.",
  INVALID_RESOURCE_NAME: "Le nom de la ressource est obligatoire (100 caractères maximum).",
  LAB_MUST_BE_ROOM: "Seule une salle peut être une salle de TP, pas un matériel.",
  RESOURCE_HAS_ACTIVE_RESERVATIONS:
    "Cette ressource a des réservations actives : seul son nom peut être modifié (type, salle de TP et validation requise sont bloqués).",
  RESET_TOKEN_INVALID: "Ce lien de réinitialisation n'est pas valide. Demandez un nouveau lien.",
  RESET_TOKEN_EXPIRED: "Ce lien a expiré (il est valable 5 minutes). Demandez un nouveau lien.",
  RESET_TOKEN_ALREADY_USED: "Ce lien a déjà été utilisé. Demandez un nouveau lien si besoin.",
  PASSWORD_TOO_SHORT: "Le mot de passe doit contenir au moins 8 caractères.",
  PASSWORD_TOO_LONG: "Le mot de passe est trop long (72 octets au maximum, les lettres accentuées comptent double).",
  PASSWORD_CONFIRMATION_MISMATCH: "Les deux mots de passe saisis ne sont pas identiques.",
  PASSWORD_UNCHANGED: "Le nouveau mot de passe doit être différent de l'ancien.",
  INVALID_PERSON_NAME: "Le prénom et le nom sont obligatoires (100 caractères maximum chacun).",
  INVALID_EMAIL: "L'adresse e-mail n'est pas valide.",
  EMAIL_TAKEN: "Cette adresse e-mail est déjà utilisée par un autre compte.",
  CURRENT_PASSWORD_INCORRECT: "Le mot de passe actuel est incorrect.",
  INVALID_FREQUENCY: "Choisissez une récurrence : tous les jours, chaque semaine ou chaque mois.",
  RECURRENCE_END_BEFORE_START: "La date de fin de la récurrence doit être après la date du premier créneau.",
  RECURRENCE_TOO_MANY: "Une réservation récurrente compte au plus 16 créneaux : rapprochez la date de fin.",
  RECURRENCE_TOO_FEW: "Une réservation récurrente compte au moins 2 créneaux : éloignez la date de fin.",
};

export function accept(): RuleResult {
  return { ok: true };
}

export function refuse(code: RuleErrorCode): RuleResult {
  return { ok: false, code, message: RULE_MESSAGES[code] };
}
