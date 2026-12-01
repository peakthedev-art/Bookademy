"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { resetPasswordAction } from "@/server/actions/password";
import type { PasswordFormState } from "@/server/actions/password";
import styles from "./ResetPasswordForm.module.css";

type ResetPasswordFormProps = {
  token: string;
};

const initialState: PasswordFormState = { error: null, success: null };

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="token" value={token} />
      <label className={styles.field}>
        <span>Nouveau mot de passe</span>
        <input type="password" name="password" autoComplete="new-password" required minLength={8} />
        <small className={styles.hint}>Au moins 8 caractères.</small>
      </label>
      <label className={styles.field}>
        <span>Confirmer le mot de passe</span>
        <input type="password" name="confirmation" autoComplete="new-password" required minLength={8} />
      </label>
      <FormMessage error={state.error} success={state.success} />
      <button type="submit" className="btn btn-primary" disabled={isPending}>
        {isPending ? "Enregistrement…" : "Changer le mot de passe"}
      </button>
    </form>
  );
}
