"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import type { ResourceInput } from "@/domain/resources";
import { createResourceAction, updateResourceAction } from "@/server/actions/manager";
import type { ManagerFormState } from "@/server/actions/manager";
import styles from "./ResourceForm.module.css";

type ResourceFormProps = {
  resourceId?: number;
  initialValues?: ResourceInput;
};

const initialState: ManagerFormState = { error: null, success: null };

export function ResourceForm({ resourceId, initialValues }: ResourceFormProps) {
  const isEdit = resourceId !== undefined;
  const [state, formAction, isPending] = useActionState(
    isEdit ? updateResourceAction : createResourceAction,
    initialState,
  );

  return (
    <form action={formAction} className={styles.form}>
      {isEdit && <input type="hidden" name="resourceId" value={resourceId} />}
      <label className={styles.field}>
        <span>Nom</span>
        <input type="text" name="name" required maxLength={100} defaultValue={initialValues?.name} />
      </label>
      <label className={styles.field}>
        <span>Type</span>
        <select name="type" defaultValue={initialValues?.type ?? "room"}>
          <option value="room">Salle</option>
          <option value="equipment">Matériel</option>
        </select>
      </label>
      <label className={styles.checkbox}>
        <input type="checkbox" name="isLab" defaultChecked={initialValues?.isLab} />
        <span>Salle de TP (réservable seulement par les enseignants)</span>
      </label>
      <label className={styles.checkbox}>
        <input type="checkbox" name="requiresValidation" defaultChecked={initialValues?.requiresValidation} />
        <span>Validation requise par un gestionnaire</span>
      </label>
      <FormMessage error={state.error} success={state.success} />
      <button type="submit" className="btn btn-primary" disabled={isPending}>
        {isEdit ? "Enregistrer" : "Créer la ressource"}
      </button>
    </form>
  );
}
