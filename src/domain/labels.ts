import type { ReservationStatus, RoleId } from "./types";

export const ROLE_LABELS: Record<RoleId, string> = {
  1: "Étudiant",
  2: "Enseignant",
  3: "Gestionnaire",
};

export const STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: "En attente",
  approved: "Validée",
  rejected: "Refusée",
  cancelled: "Annulée",
};

export const ACTION_LABELS: Record<"requested" | "approved" | "rejected" | "cancelled", string> = {
  requested: "Demande",
  approved: "Validation",
  rejected: "Refus",
  cancelled: "Annulation",
};

export const RESOURCE_TYPE_LABELS: Record<"room" | "equipment", string> = {
  room: "Salle",
  equipment: "Matériel",
};

export const FREQUENCY_LABELS: Record<"daily" | "weekly" | "monthly", string> = {
  daily: "Tous les jours",
  weekly: "Chaque semaine",
  monthly: "Chaque mois",
};
