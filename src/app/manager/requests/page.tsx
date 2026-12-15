import { AppHeader } from "@/components/AppHeader/AppHeader";
import { DecisionButtons } from "@/components/DecisionButtons/DecisionButtons";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { ReservationRow } from "@/components/ReservationRow/ReservationRow";
import { ROLE_LABELS } from "@/domain/labels";
import { formatParisForDisplay } from "@/domain/parisTime";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listPendingRequests } from "@/server/manager/queries";
import styles from "./requests.module.css";

export default async function ManagerRequestsPage() {
  const user = await requireRole(ROLE.MANAGER);
  const requests = await listPendingRequests();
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
