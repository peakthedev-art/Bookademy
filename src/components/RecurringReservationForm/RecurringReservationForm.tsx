"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { FREQUENCY_LABELS } from "@/domain/labels";
import { FREQUENCIES, MAX_OCCURRENCES } from "@/domain/recurrence";
import { requestRecurringReservation } from "@/server/actions/reservations";
import type { ReservationFormState } from "@/server/actions/reservations";
import type { BookableResource } from "@/server/reservations/queries";
import styles from "./RecurringReservationForm.module.css";

type RecurringReservationFormProps = {
  resources: BookableResource[];
};

const initialState: ReservationFormState = { error: null, success: null, notices: [] };

function describeResource(resource: BookableResource): string {
  const details = [resource.type === "room" ? "salle" : "matériel"];
  if (resource.isLab) {
    details.push("salle de TP");
  }
  return `${resource.name} (${details.join(", ")})`;
}

export function RecurringReservationForm({ resources }: RecurringReservationFormProps) {
  const [state, formAction, isPending] = useActionState(requestRecurringReservation, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.field}>
        <span>Ressource</span>
        <select name="resourceId" required defaultValue="">
          <option value="" disabled>
            Choisir une ressource…
          </option>
          {resources.map((resource) => (
            <option key={resource.id} value={resource.id}>
              {describeResource(resource)}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span>Récurrence</span>
        <select name="frequency" required defaultValue="weekly">
          {FREQUENCIES.map((frequency) => (
            <option key={frequency} value={frequency}>
              {FREQUENCY_LABELS[frequency]}
            </option>
          ))}
        </select>
      </label>

      <fieldset className={styles.row}>
        <legend>Dates</legend>
        <label className={styles.subfield}>
          <span>Premier créneau le</span>
          <input type="date" name="firstDate" required />
        </label>
        <label className={styles.subfield}>
          <span>Jusqu&apos;au (inclus)</span>
          <input type="date" name="untilDate" required />
        </label>
      </fieldset>

      <fieldset className={styles.row}>
        <legend>Horaire de chaque créneau</legend>
        <label className={styles.subfield}>
          <span>Début</span>
          <input type="time" name="startTime" required step={60} />
        </label>
        <label className={styles.subfield}>
          <span>Fin</span>
          <input type="time" name="endTime" required step={60} />
        </label>
      </fieldset>
      <p className={styles.hint}>
        De 2 à {MAX_OCCURRENCES} créneaux. Une heure de fin avant l&apos;heure de début veut dire que le créneau se
        termine le lendemain. « Chaque mois » garde le même numéro de jour et saute les mois qui ne l&apos;ont pas.
      </p>

      <FormMessage error={state.error} success={state.success} />
      {state.notices.map((notice) => (
        <p key={notice} className={styles.notice}>
          {notice}
        </p>
      ))}

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          {isPending ? "Envoi…" : "Envoyer la demande récurrente"}
        </button>
        {state.success && <Link href="/reservations">Voir mes réservations</Link>}
      </div>
    </form>
  );
}
