import { AppHeader } from "@/components/AppHeader/AppHeader";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import styles from "./reservations.module.css";

export default async function ReservationsPage() {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER);

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <h1>Mes réservations</h1>
        <p className={styles.placeholder}>La liste des réservations arrive à l&apos;étape 1.5.</p>
      </main>
    </>
  );
}
