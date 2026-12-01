"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { changePasswordAction } from "@/server/actions/profile";
import type { ProfileFormState } from "@/server/actions/profile";
import styles from "./ChangePasswordForm.module.css";

const initialState: ProfileFormState = { error: null, success: null };

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.field}>
        <span>Mot de passe actuel</span>
        <input type="password" name="currentPassword" required autoComplete="current-password" />
      </label>
      <label className={styles.field}>
        <span>Nouveau mot de passe</span>
        <input type="password" name="password" required minLength={8} autoComplete="new-password" />
        <small className={styles.hint}>Au moins 8 caractères, différent de l&apos;actuel.</small>
      </label>
      <label className={styles.field}>
        <span>Confirmer le nouveau mot de passe</span>
        <input type="password" name="confirmation" required minLength={8} autoComplete="new-password" />
      </label>
      <FormMessage error={state.error} success={state.success} />
      <button type="submit" className="btn btn-primary" disabled={isPending}>
        {isPending ? "Enregistrement…" : "Changer le mot de passe"}
      </button>
    </form>
  );
}
