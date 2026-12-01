"use server";

import { revalidatePath } from "next/cache";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { changePassword, updateProfile } from "@/server/profile/profile";
import { readText } from "./formData";

export type ProfileFormState = {
  error: string | null;
  success: string | null;
};

function readRaw(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function updateProfileAction(_previousState: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER, ROLE.MANAGER);
  const result = await updateProfile(
    user.id,
    { name: readText(formData, "name"), surname: readText(formData, "surname"), email: readText(formData, "email") },
    readRaw(formData, "currentPassword"),
  );
  if (!result.ok) {
    return { error: result.message, success: null };
  }
  revalidatePath("/", "layout");
  return { error: null, success: "Informations enregistrées." };
}

export async function changePasswordAction(_previousState: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER, ROLE.MANAGER);
  const result = await changePassword(
    user.id,
    readRaw(formData, "currentPassword"),
    readRaw(formData, "password"),
    readRaw(formData, "confirmation"),
  );
  if (!result.ok) {
    return { error: result.message, success: null };
  }
  return { error: null, success: "Mot de passe modifié." };
}
