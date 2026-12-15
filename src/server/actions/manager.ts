"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Decision } from "@/domain/decision";
import type { ResourceInput } from "@/domain/resources";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { decideReservation } from "@/server/manager/decideReservation";
import { decideSeries } from "@/server/manager/decideSeries";
import { createResource, removeResource, updateResource } from "@/server/manager/resources";
import { readCheckbox, readPositiveInteger, readText } from "./formData";

export type ManagerFormState = {
  error: string | null;
  success: string | null;
};

const EMPTY_STATE: ManagerFormState = { error: null, success: null };

function failure(message: string): ManagerFormState {
  return { error: message, success: null };
}

function readDecision(formData: FormData): Decision | null {
  const value = readText(formData, "decision");
  return value === "approve" || value === "reject" ? value : null;
}

function readResourceInput(formData: FormData): ResourceInput | null {
  const type = readText(formData, "type");
  if (type !== "room" && type !== "equipment") {
    return null;
  }
  return {
    name: readText(formData, "name"),
    type,
    isLab: readCheckbox(formData, "isLab"),
    requiresValidation: readCheckbox(formData, "requiresValidation"),
  };
}

export async function decideRequest(_previousState: ManagerFormState, formData: FormData): Promise<ManagerFormState> {
  const manager = await requireRole(ROLE.MANAGER);
  const reservationId = readPositiveInteger(formData, "reservationId");
  const decision = readDecision(formData);
  if (reservationId === null || decision === null) {
    return failure("Demande invalide.");
  }

  const result = await decideReservation(reservationId, manager.id, decision, new Date());
  if (!result.ok) {
    return failure(result.message);
  }
  revalidatePath("/manager/requests");
  return EMPTY_STATE;
}

export async function decideSeriesRequest(
  _previousState: ManagerFormState,
  formData: FormData,
): Promise<ManagerFormState> {
  const manager = await requireRole(ROLE.MANAGER);
  const seriesId = readPositiveInteger(formData, "seriesId");
  const decision = readDecision(formData);
  if (seriesId === null || decision === null) {
    return failure("Demande invalide.");
  }

  const result = await decideSeries(seriesId, manager.id, decision, new Date());
  if (!result.ok) {
    return failure(result.message);
  }
  revalidatePath("/manager/requests");
  return EMPTY_STATE;
}

export async function createResourceAction(
  _previousState: ManagerFormState,
  formData: FormData,
): Promise<ManagerFormState> {
  const manager = await requireRole(ROLE.MANAGER);
  const input = readResourceInput(formData);
  if (!input) {
    return failure("Type de ressource invalide.");
  }

  const result = await createResource(input, manager.id);
  if (!result.ok) {
    return failure(result.message);
  }
  revalidatePath("/manager/resources");
  return { error: null, success: `Ressource « ${input.name} » créée.` };
}

export async function updateResourceAction(
  _previousState: ManagerFormState,
  formData: FormData,
): Promise<ManagerFormState> {
  const manager = await requireRole(ROLE.MANAGER);
  const resourceId = readPositiveInteger(formData, "resourceId");
  const input = readResourceInput(formData);
  if (resourceId === null || !input) {
    return failure("Formulaire invalide.");
  }

  const result = await updateResource(resourceId, input, manager.id, new Date());
  if (!result.ok) {
    return failure(result.message);
  }
  revalidatePath("/manager/resources");
  revalidatePath(`/manager/resources/${resourceId}`);
  return { error: null, success: "Ressource modifiée." };
}

export async function removeResourceAction(
  _previousState: ManagerFormState,
  formData: FormData,
): Promise<ManagerFormState> {
  const manager = await requireRole(ROLE.MANAGER);
  const resourceId = readPositiveInteger(formData, "resourceId");
  if (resourceId === null) {
    return failure("Ressource invalide.");
  }

  const result = await removeResource(resourceId, manager.id);
  if (!result.ok) {
    return failure(result.message);
  }
  revalidatePath("/manager/resources");
  redirect(result.mode === "delete" ? "/manager/resources?removed=deleted" : "/manager/resources?removed=deactivated");
}
