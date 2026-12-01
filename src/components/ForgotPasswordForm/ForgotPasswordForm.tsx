"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { requestPasswordResetAction } from "@/server/actions/password";
import type { PasswordFormState } from "@/server/actions/password";
import styles from "./ForgotPasswordForm.module.css";

const initialState: PasswordFormState = { error: null, success: null };

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(requestPasswordResetAction, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.field}>
        <span>E-mail du compte</span>
        <input type="email" name="email" autoComplete="email" required maxLength={255} />
      </label>
      <FormMessage error={state.error} success={state.success} />
      <button type="submit" className="btn btn-primary" disabled={isPending}>
        {isPending ? "Envoi…" : "Recevoir un lien"}
      </button>
    </form>
  );
}
