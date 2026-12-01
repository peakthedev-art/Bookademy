"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { decideRequest } from "@/server/actions/manager";
import type { ManagerFormState } from "@/server/actions/manager";
import styles from "./DecisionButtons.module.css";

type DecisionButtonsProps = {
  reservationId: number;
  canApprove: boolean;
};

const initialState: ManagerFormState = { error: null, success: null };

export function DecisionButtons({ reservationId, canApprove }: DecisionButtonsProps) {
  const [state, formAction, isPending] = useActionState(decideRequest, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="reservationId" value={reservationId} />
      <div className={styles.buttons}>
        <button type="submit" name="decision" value="reject" className="btn btn-danger btn-small" disabled={isPending}>
          Refuser
        </button>
        {canApprove && (
          <button type="submit" name="decision" value="approve" className="btn btn-approve btn-small" disabled={isPending}>
            Valider
          </button>
        )}
      </div>
      <FormMessage error={state.error} success={state.success} />
    </form>
  );
}
