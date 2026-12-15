import Link from "next/link";
import { AppHeader } from "@/components/AppHeader/AppHeader";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { ReservationForm } from "@/components/ReservationForm/ReservationForm";
import { getQuota } from "@/domain/quota";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listBookableResources } from "@/server/reservations/queries";
import styles from "./new.module.css";

export default async function NewReservationPage() {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER);
  const resources = await listBookableResources(user.roleId);
  const isTeacher = user.roleId === ROLE.TEACHER;

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <PageHeading
          title="Réserver un créneau"
          description="Toutes les dates et heures sont celles de Paris."
          action={
            <Link href="/reservations/recurring" className="btn btn-quiet">
              Réservation récurrente
            </Link>
          }
        />
        <div className={styles.layout}>
          <section className={styles.card}>
            <ReservationForm resources={resources} />
          </section>
          <aside className={styles.rules}>
            <h2>Avant de réserver</h2>
            <ul>
              <li>
                Vous pouvez avoir <strong>{getQuota(user.roleId)} réservations actives</strong> en même temps.
              </li>
              <li>
                {isTeacher
                  ? "Les salles de TP vous sont accessibles."
                  : "Les salles de TP sont réservées aux enseignants."}
              </li>
              <li>Un créneau dure entre 5 minutes et 10 heures et peut passer minuit.</li>
              <li>Certaines ressources demandent une validation : la demande reste en attente jusqu&apos;à la décision d&apos;un gestionnaire.</li>
              <li>Vous pourrez annuler jusqu&apos;à 24 h avant le début.</li>
            </ul>
          </aside>
        </div>
      </main>
    </>
  );
}
