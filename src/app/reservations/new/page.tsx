import Link from "next/link";
import { AppHeader } from "@/components/AppHeader/AppHeader";
import { ReservationForm } from "@/components/ReservationForm/ReservationForm";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listBookableResources } from "@/server/reservations/queries";
import styles from "./new.module.css";

export default async function NewReservationPage() {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER);
  const resources = await listBookableResources(user.roleId);

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <Link href="/reservations">← Mes réservations</Link>
        <h1>Nouvelle réservation</h1>
        <ReservationForm resources={resources} />
      </main>
    </>
  );
}
