"use client";

import { useActionState } from "react";
import { login } from "@/server/actions/auth";
import type { LoginFormState } from "@/server/actions/auth";
import styles from "./LoginForm.module.css";

const initialState: LoginFormState = { error: null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.field}>
        <span>E-mail</span>
        <input type="email" name="email" autoComplete="username" required maxLength={255} />
      </label>
      <label className={styles.field}>
        <span>Mot de passe</span>
        <input type="password" name="password" autoComplete="current-password" required maxLength={72} />
      </label>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className={styles.button} disabled={isPending}>
        {isPending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
