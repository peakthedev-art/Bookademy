"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { updateProfileAction } from "@/server/actions/profile";
import type { ProfileFormState } from "@/server/actions/profile";
import styles from "./ProfileForm.module.css";

type ProfileFormProps = {
  name: string;
  surname: string;
  email: string;
};

const initialState: ProfileFormState = { error: null, success: null };

export function ProfileForm({ name, surname, email }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);
  const [currentEmail, setCurrentEmail] = useState(email);
  const emailChanged = currentEmail.trim().toLowerCase() !== email.trim().toLowerCase();

  return (
    <form action={formAction} className={styles.form}>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>Prénom</span>
          <input type="text" name="name" required maxLength={100} defaultValue={name} autoComplete="given-name" />
        </label>
        <label className={styles.field}>
          <span>Nom</span>
          <input type="text" name="surname" required maxLength={100} defaultValue={surname} autoComplete="family-name" />
        </label>
      </div>
      <label className={styles.field}>
        <span>E-mail (sert à se connecter)</span>
        <input
          type="email"
          name="email"
          required
          maxLength={255}
          value={currentEmail}
          onChange={(event) => setCurrentEmail(event.target.value)}
          autoComplete="email"
        />
      </label>
      {emailChanged && (
        <label className={styles.field}>
          <span>Mot de passe actuel (obligatoire pour changer d&apos;e-mail)</span>
          <input type="password" name="currentPassword" required autoComplete="current-password" />
        </label>
      )}
      <FormMessage error={state.error} success={state.success} />
      <button type="submit" className="btn btn-primary" disabled={isPending}>
        {isPending ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
