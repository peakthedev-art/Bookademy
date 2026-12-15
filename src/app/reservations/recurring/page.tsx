import { AppHeader } from "@/components/AppHeader/AppHeader";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { RecurringReservationForm } from "@/components/RecurringReservationForm/RecurringReservationForm";
import { getQuota } from "@/domain/quota";
import { MAX_OCCURRENCES } from "@/domain/recurrence";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listBookableResources } from "@/server/reservations/queries";
import styles from "./recurring.module.css";

export default async function RecurringReservationPage() {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER);
  const resources = await listBookableResources(user.roleId);

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <PageHeading
          title="Réservation récurrente"
          description="Le même créneau tous les jours, chaque semaine ou chaque mois. Heures de Paris."
        />
        <div className={styles.layout}>
          <section className={styles.card}>
            <RecurringReservationForm resources={resources} />
          </section>
          <aside className={styles.rules}>
            <h2>Comment ça marche</h2>
            <ul>
              <li>
                La demande est toujours <strong>validée par un gestionnaire</strong>, pour toute la série d&apos;un coup.
              </li>
              <li>
                Toute la série compte pour <strong>une seule réservation</strong> dans votre quota (
                {getQuota(user.roleId)} au maximum).
              </li>
              <li>Si un seul créneau est déjà pris (par la ressource ou par vous), toute la demande est refusée.</li>
              <li>De 2 à {MAX_OCCURRENCES} créneaux, chacun entre 5 minutes et 10 heures.</li>
              <li>
                Vous pourrez annuler toute la série ou un seul créneau, jusqu&apos;à 24 h avant chaque créneau.
              </li>
            </ul>
          </aside>
        </div>
      </main>
    </>
  );
}
