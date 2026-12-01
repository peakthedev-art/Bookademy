"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { removeResourceAction } from "@/server/actions/manager";
import type { ManagerFormState } from "@/server/actions/manager";
import styles from "./RemoveResourceButton.module.css";

type RemoveResourceButtonProps = {
  resourceId: number;
};

const initialState: ManagerFormState = { error: null, success: null };

export function RemoveResourceButton({ resourceId }: RemoveResourceButtonProps) {
  const [state, formAction, isPending] = useActionState(removeResourceAction, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="resourceId" value={resourceId} />
      <p className={styles.hint}>
        Une ressource jamais réservée est supprimée. Une ressource déjà réservée est seulement désactivée : elle ne
        peut plus être réservée, mais ses réservations et son historique restent consultables.
      </p>
      <FormMessage error={state.error} success={state.success} />
      <button type="submit" className="btn btn-danger" disabled={isPending}>
        Supprimer ou désactiver
      </button>
    </form>
  );
}
