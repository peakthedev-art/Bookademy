"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { requireEnv } from "@/server/env";
import { sendPasswordResetEmail } from "@/server/mail/mailer";
import { createPasswordResetRequest, RESET_REQUEST_MESSAGE, resetPassword } from "@/server/password/passwordReset";
import { readText } from "./formData";

export type PasswordFormState = {
  error: string | null;
  success: string | null;
};

export async function requestPasswordResetAction(
  _previousState: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const email = readText(formData, "email");
  const resetEmail = await createPasswordResetRequest(email, requireEnv("APP_BASE_URL"), new Date());
  if (resetEmail) {
    after(async () => {
      try {
        await sendPasswordResetEmail(resetEmail);
      } catch (error) {
        console.error("Password reset e-mail could not be sent:", error);
      }
    });
  }
  return { error: null, success: RESET_REQUEST_MESSAGE };
}

export async function resetPasswordAction(
  _previousState: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const token = readText(formData, "token");
  const password = formData.get("password");
  const confirmation = formData.get("confirmation");
  if (token === "" || typeof password !== "string" || typeof confirmation !== "string") {
    return { error: "Formulaire invalide.", success: null };
  }

  const result = await resetPassword(token, password, confirmation, new Date());
  if (!result.ok) {
    return { error: result.message, success: null };
  }
  redirect("/login?reset=done");
}
