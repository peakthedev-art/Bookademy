"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { decideSeriesRequest } from "@/server/actions/manager";
import type { ManagerFormState } from "@/server/actions/manager";
import styles from "./SeriesDecisionButtons.module.css";

type SeriesDecisionButtonsProps = {
  seriesId: number;
  canApprove: boolean;
};

const initialState: ManagerFormState = { error: null, success: null };

export function SeriesDecisionButtons({ seriesId, canApprove }: SeriesDecisionButtonsProps) {
  const [state, formAction, isPending] = useActionState(decideSeriesRequest, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="seriesId" value={seriesId} />
      <div className={styles.buttons}>
        <button type="submit" name="decision" value="reject" className="btn btn-danger btn-small" disabled={isPending}>
          Refuser la série
        </button>
        {canApprove && (
          <button type="submit" name="decision" value="approve" className="btn btn-approve btn-small" disabled={isPending}>
            Valider la série
          </button>
        )}
      </div>
      <FormMessage error={state.error} success={state.success} />
    </form>
  );
}
