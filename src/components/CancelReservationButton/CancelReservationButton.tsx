"use client";

import { useActionState } from "react";
import { cancelMyReservation } from "@/server/actions/reservations";
import type { CancelFormState } from "@/server/actions/reservations";
import styles from "./CancelReservationButton.module.css";

type CancelReservationButtonProps = {
  reservationId: number;
};

const initialState: CancelFormState = { error: null };

export function CancelReservationButton({ reservationId }: CancelReservationButtonProps) {
  const [state, formAction, isPending] = useActionState(cancelMyReservation, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="reservationId" value={reservationId} />
      <button type="submit" className={styles.button} disabled={isPending}>
        {isPending ? "Annulation…" : "Annuler"}
      </button>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
