import Link from "next/link";
import { AppHeader } from "@/components/AppHeader/AppHeader";
import { CancelReservationButton } from "@/components/CancelReservationButton/CancelReservationButton";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { ReservationRow } from "@/components/ReservationRow/ReservationRow";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { checkCanCancel } from "@/domain/cancellation";
import { CancelSeriesButton } from "@/components/CancelSeriesButton/CancelSeriesButton";
import { FREQUENCY_LABELS, RESOURCE_TYPE_LABELS } from "@/domain/labels";
import { formatParisForDisplay } from "@/domain/parisTime";
import { reservationsForQuota } from "@/domain/recurrence";
import { getQuota, isActive } from "@/domain/quota";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listMyReservations, listMySeries } from "@/server/reservations/queries";
import type { MyReservation } from "@/server/reservations/queries";
import styles from "./reservations.module.css";

function describe(reservation: MyReservation): string {
  const type = RESOURCE_TYPE_LABELS[reservation.resourceType];
  const parts = [reservation.resourceIsLab ? `${type} · salle de TP` : type];
  if (reservation.seriesFrequency) {
    parts.push(`récurrente (${FREQUENCY_LABELS[reservation.seriesFrequency].toLowerCase()})`);
  }
  return parts.join(" · ");
}

function CancelArea({ reservation, now }: { reservation: MyReservation; now: Date }) {
  const rule = checkCanCancel(
    { userId: reservation.userId, status: reservation.status, start: reservation.start },
    reservation.userId,
    now,
  );
  if (rule.ok) {
    return <CancelReservationButton reservationId={reservation.id} />;
  }
  if (rule.code === "CANCELLATION_TOO_LATE") {
    return <p className={styles.note}>Annulation impossible à moins de 24 h du début.</p>;
  }
  return null;
}

export default async function ReservationsPage() {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER);
  const now = new Date();
  const [reservations, series] = await Promise.all([listMyReservations(user.id), listMySeries(user.id, now)]);
  const activeSeries = series.filter((item) => item.nextStart !== null);

  const upcoming = reservations
    .filter((reservation) => isActive(reservation, now))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const past = reservations.filter((reservation) => !isActive(reservation, now));
  const quota = getQuota(user.roleId);
  const usedQuota = reservationsForQuota(reservations, now).length;

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <PageHeading
          title="Mes réservations"
          description="Heures de Paris. Une réservation peut être annulée jusqu'à 24 h avant son début."
          action={
            <div className={styles.actions}>
              <a href="/reservations/export" className="btn btn-quiet" download>
                Exporter mes réservations (CSV)
              </a>
              <Link href="/reservations/recurring" className="btn btn-quiet">
                Réservation récurrente
              </Link>
              <Link href="/reservations/new" className="btn btn-primary">
                Réserver un créneau
              </Link>
            </div>
          }
        />

        <div className={styles.quota}>
          <div className={styles.quotaBar} aria-hidden="true">
            {Array.from({ length: quota }, (_, index) => (
              <span key={index} className={index < usedQuota ? styles.quotaUsed : styles.quotaFree} />
            ))}
          </div>
          <p className={styles.quotaText}>
            <strong className="tabular">
              {Math.min(usedQuota, quota)} sur {quota}
            </strong>{" "}
            réservations actives utilisées (une réservation récurrente compte pour une)
            {usedQuota >= quota && " : annulez-en une ou attendez qu'elle soit passée pour en demander une autre."}
          </p>
        </div>

        {activeSeries.length > 0 && (
          <section className={styles.section} aria-labelledby="series-title">
            <h2 id="series-title">Mes réservations récurrentes</h2>
            <ul className={styles.list}>
              {activeSeries.map((item) => (
                <li key={item.id} className={styles.series}>
                  <div>
                    <p className={styles.seriesTitle}>{item.resourceName}</p>
                    <p className={styles.seriesDetails}>
                      {FREQUENCY_LABELS[item.frequency]}, {item.startTime}–{item.endTime} · {item.slotCount} créneaux du{" "}
                      {formatParisForDisplay(item.firstStart).slice(0, 10)} au{" "}
                      {formatParisForDisplay(item.lastStart).slice(0, 10)}
                    </p>
                    <p className={styles.seriesDetails}>
                      {item.pendingCount > 0
                        ? `${item.pendingCount} en attente de validation par un gestionnaire`
                        : `${item.approvedCount} validés`}
                      {item.nextStart && ` · prochain créneau le ${formatParisForDisplay(item.nextStart)}`}
                    </p>
                  </div>
                  <CancelSeriesButton seriesId={item.id} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={styles.section} aria-labelledby="upcoming-title">
          <h2 id="upcoming-title">À venir</h2>
          {upcoming.length === 0 ? (
            <div className={styles.empty}>
              <p>Aucune réservation à venir.</p>
              <Link href="/reservations/new">Réserver une salle ou du matériel</Link>
            </div>
          ) : (
            <ul className={styles.list}>
              {upcoming.map((reservation) => (
                <ReservationRow
                  key={reservation.id}
                  start={reservation.start}
                  end={reservation.end}
                  title={reservation.resourceName}
                  details={describe(reservation)}
                  status={<StatusBadge status={reservation.status} />}
                  actions={<CancelArea reservation={reservation} now={now} />}
                />
              ))}
            </ul>
          )}
        </section>

        {past.length > 0 && (
          <section className={styles.section} aria-labelledby="past-title">
            <h2 id="past-title">Terminées, refusées ou annulées</h2>
            <ul className={styles.list}>
              {past.map((reservation) => (
                <ReservationRow
                  key={reservation.id}
                  start={reservation.start}
                  end={reservation.end}
                  title={reservation.resourceName}
                  details={describe(reservation)}
                  status={<StatusBadge status={reservation.status} />}
                  muted
                />
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
