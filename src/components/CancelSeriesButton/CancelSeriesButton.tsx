"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { cancelMySeries } from "@/server/actions/reservations";
import type { CancelFormState } from "@/server/actions/reservations";
import styles from "./CancelSeriesButton.module.css";

type CancelSeriesButtonProps = {
  seriesId: number;
};

const initialState: CancelFormState = { error: null };

export function CancelSeriesButton({ seriesId }: CancelSeriesButtonProps) {
  const [state, formAction, isPending] = useActionState(cancelMySeries, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="seriesId" value={seriesId} />
      <button type="submit" className="btn btn-danger btn-small" disabled={isPending}>
        {isPending ? "Annulation…" : "Annuler la série"}
      </button>
      <FormMessage error={state.error} success={null} />
    </form>
  );
}
