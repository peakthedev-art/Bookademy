import { AppHeader } from "@/components/AppHeader/AppHeader";
import { DecisionButtons } from "@/components/DecisionButtons/DecisionButtons";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { ReservationRow } from "@/components/ReservationRow/ReservationRow";
import { SeriesDecisionButtons } from "@/components/SeriesDecisionButtons/SeriesDecisionButtons";
import { FREQUENCY_LABELS, ROLE_LABELS } from "@/domain/labels";
import { formatParisForDisplay } from "@/domain/parisTime";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listPendingRequests, listPendingSeries } from "@/server/manager/queries";
import styles from "./requests.module.css";

export default async function ManagerRequestsPage() {
  const user = await requireRole(ROLE.MANAGER);
  const [requests, series] = await Promise.all([listPendingRequests(), listPendingSeries()]);
  const now = new Date();

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <PageHeading
          title="Demandes en attente"
          description="Les plus proches en premier. Une demande dont le début est passé ne peut plus qu'être refusée."
          action={
            <a href="/reservations/export" className="btn btn-quiet" download>
              Exporter toutes les réservations (CSV)
            </a>
          }
        />
        {series.length > 0 && (
          <section className={styles.section} aria-labelledby="series-title">
            <h2 id="series-title">Demandes récurrentes</h2>
            <ul className={styles.list}>
              {series.map((item) => {
                const startHasPassed = item.firstStart.getTime() <= now.getTime();
                return (
                  <li key={item.seriesId} className={styles.series}>
                    <div>
                      <p className={styles.seriesTitle}>
                        {item.isLab ? `${item.resourceName} (salle de TP)` : item.resourceName}
                      </p>
                      <p className={styles.seriesDetails}>
                        {FREQUENCY_LABELS[item.frequency]}, {item.startTime}–{item.endTime} · {item.pendingCount} créneaux du{" "}
                        {formatParisForDisplay(item.firstStart).slice(0, 10)} au{" "}
                        {formatParisForDisplay(item.lastStart).slice(0, 10)}
                      </p>
                      <p className={styles.seriesDetails}>
                        {item.requesterName}, {ROLE_LABELS[item.requesterRoleId].toLowerCase()} · demandé le{" "}
                        {formatParisForDisplay(item.createdAt)}
                      </p>
                      {startHasPassed && <span className={styles.warning}>Premier créneau passé</span>}
                    </div>
                    <SeriesDecisionButtons seriesId={item.seriesId} canApprove={!startHasPassed} />
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {series.length > 0 && <h2 className={styles.subtitle}>Demandes ponctuelles</h2>}
        {requests.length === 0 ? (
          <p className={styles.empty}>Aucune demande en attente.</p>
        ) : (
          <ul className={styles.list}>
            {requests.map((request) => {
              const startHasPassed = request.start.getTime() <= now.getTime();
              return (
                <ReservationRow
                  key={request.id}
                  start={request.start}
                  end={request.end}
                  title={request.isLab ? `${request.resourceName} (salle de TP)` : request.resourceName}
                  details={`${request.requesterName}, ${ROLE_LABELS[request.requesterRoleId].toLowerCase()} · demandé le ${formatParisForDisplay(request.createdAt)}`}
                  status={startHasPassed ? <span className={styles.warning}>Début passé</span> : null}
                  actions={<DecisionButtons reservationId={request.id} canApprove={!startHasPassed} />}
                />
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
