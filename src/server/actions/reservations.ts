"use server";

import { revalidatePath } from "next/cache";
import { STATUS_LABELS } from "@/domain/labels";
import { parisLocalToUtc } from "@/domain/parisTime";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { cancelReservation } from "@/server/reservations/cancelReservation";
import { createReservation } from "@/server/reservations/createReservation";

export type ReservationFormState = {
  error: string | null;
  success: string | null;
  notices: string[];
};

export type CancelFormState = {
  error: string | null;
};

function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function readPositiveInteger(formData: FormData, name: string): number | null {
  const text = readText(formData, name);
  return /^[1-9]\d{0,9}$/.test(text) ? Number(text) : null;
}

function failure(message: string): ReservationFormState {
  return { error: message, success: null, notices: [] };
}

function ambiguousNotice(label: string, time: string): string {
  return `L'heure de ${label} (${time}) existe deux fois cette nuit-là (passage à l'heure d'hiver) : la première, en heure d'été, a été retenue.`;
}

export async function requestReservation(
  _previousState: ReservationFormState,
  formData: FormData,
): Promise<ReservationFormState> {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER);

  const resourceId = readPositiveInteger(formData, "resourceId");
  if (resourceId === null) {
    return failure("Veuillez choisir une ressource.");
  }
  const startTime = readText(formData, "startTime");
  const endTime = readText(formData, "endTime");
  const start = parisLocalToUtc(readText(formData, "startDate"), startTime);
  if (!start.ok) {
    return failure(`Début : ${start.message}`);
  }
  const end = parisLocalToUtc(readText(formData, "endDate"), endTime);
  if (!end.ok) {
    return failure(`Fin : ${end.message}`);
  }

  const result = await createReservation(
    { userId: user.id, resourceId, slot: { start: start.utc, end: end.utc } },
    new Date(),
  );
  if (!result.ok) {
    return failure(result.message);
  }

  revalidatePath("/reservations");
  const notices: string[] = [];
  if (start.ambiguous) {
    notices.push(ambiguousNotice("début", startTime));
  }
  if (end.ambiguous) {
    notices.push(ambiguousNotice("fin", endTime));
  }
  const waitingMessage = result.status === "pending" ? " Elle doit maintenant être validée par un gestionnaire." : "";
  return {
    error: null,
    success: `Réservation enregistrée (statut : ${STATUS_LABELS[result.status]}).${waitingMessage}`,
    notices,
  };
}

export async function cancelMyReservation(_previousState: CancelFormState, formData: FormData): Promise<CancelFormState> {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER);
  const reservationId = readPositiveInteger(formData, "reservationId");
  if (reservationId === null) {
    return { error: "Réservation invalide." };
  }

  const result = await cancelReservation(reservationId, user.id, new Date());
  if (!result.ok) {
    return { error: result.message };
  }
  revalidatePath("/reservations");
  return { error: null };
}
