import Link from "next/link";
import { AppHeader } from "@/components/AppHeader/AppHeader";
import { CancelReservationButton } from "@/components/CancelReservationButton/CancelReservationButton";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { formatParisForDisplay } from "@/domain/parisTime";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listMyReservations } from "@/server/reservations/queries";
import type { MyReservation } from "@/server/reservations/queries";
import styles from "./reservations.module.css";

function canBeCancelled(reservation: MyReservation): boolean {
  return reservation.status === "pending" || reservation.status === "approved";
}

export default async function ReservationsPage() {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER);
  const reservations = await listMyReservations(user.id);

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <div className={styles.titleRow}>
          <h1>Mes réservations</h1>
          <Link href="/reservations/new" className={styles.newLink}>
            Nouvelle réservation
          </Link>
        </div>

        {reservations.length === 0 ? (
          <p className={styles.empty}>Vous n&apos;avez encore aucune réservation.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Ressource</th>
                <th>Début</th>
                <th>Fin</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td>{reservation.resourceName}</td>
                  <td>{formatParisForDisplay(reservation.start)}</td>
                  <td>{formatParisForDisplay(reservation.end)}</td>
                  <td>
                    <StatusBadge status={reservation.status} />
                  </td>
                  <td>{canBeCancelled(reservation) && <CancelReservationButton reservationId={reservation.id} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className={styles.hint}>Les heures sont affichées en heure de Paris. Annulation possible jusqu&apos;à 24 h avant le début.</p>
      </main>
    </>
  );
}
