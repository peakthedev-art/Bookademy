"use client";

import { useActionState, useState } from "react";
import { requestReservation } from "@/server/actions/reservations";
import type { ReservationFormState } from "@/server/actions/reservations";
import type { BookableResource } from "@/server/reservations/queries";
import styles from "./ReservationForm.module.css";

type ReservationFormProps = {
  resources: BookableResource[];
};

const initialState: ReservationFormState = { error: null, success: null, notices: [] };

function describeResource(resource: BookableResource): string {
  const details = [resource.type === "room" ? "salle" : "matériel"];
  if (resource.isLab) {
    details.push("salle de TP");
  }
  if (resource.requiresValidation) {
    details.push("validation requise");
  }
  return `${resource.name} (${details.join(", ")})`;
}

export function ReservationForm({ resources }: ReservationFormProps) {
  const [state, formAction, isPending] = useActionState(requestReservation, initialState);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  function handleStartDateChange(value: string) {
    if (endDate === "" || endDate === startDate) {
      setEndDate(value);
    }
    setStartDate(value);
  }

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

      <fieldset className={styles.row}>
        <legend>Début (heure de Paris)</legend>
        <input
          type="date"
          name="startDate"
          required
          value={startDate}
          onChange={(event) => handleStartDateChange(event.target.value)}
        />
        <input type="time" name="startTime" required step={60} />
      </fieldset>

      <fieldset className={styles.row}>
        <legend>Fin (heure de Paris)</legend>
        <input type="date" name="endDate" required value={endDate} onChange={(event) => setEndDate(event.target.value)} />
        <input type="time" name="endTime" required step={60} />
      </fieldset>

      <p className={styles.hint}>Durée : entre 5 minutes et 10 heures. Une réservation peut passer minuit.</p>

      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className={styles.success} role="status">
          {state.success}
        </p>
      )}
      {state.notices.map((notice) => (
        <p key={notice} className={styles.notice}>
          {notice}
        </p>
      ))}

      <button type="submit" className={styles.button} disabled={isPending}>
        {isPending ? "Envoi…" : "Demander la réservation"}
      </button>
    </form>
  );
}
