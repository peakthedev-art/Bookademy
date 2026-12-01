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
