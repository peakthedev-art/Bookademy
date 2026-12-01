"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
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
      <button type="submit" className="btn btn-danger btn-small" disabled={isPending}>
        {isPending ? "Annulation…" : "Annuler"}
      </button>
      <FormMessage error={state.error} success={null} />
    </form>
  );
}
