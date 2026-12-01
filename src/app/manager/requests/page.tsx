import { AppHeader } from "@/components/AppHeader/AppHeader";
import { DecisionButtons } from "@/components/DecisionButtons/DecisionButtons";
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
        <h1>Demandes en attente</h1>
        {requests.length === 0 ? (
          <p className={styles.empty}>Aucune demande en attente.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Ressource</th>
                <th>Demandeur</th>
                <th>Début</th>
                <th>Fin</th>
                <th>Demandée le</th>
                <th>Décision</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => {
                const startHasPassed = request.start.getTime() <= now.getTime();
                return (
                  <tr key={request.id}>
                    <td>
                      {request.resourceName}
                      {request.isLab && <span className={styles.tag}>TP</span>}
                    </td>
                    <td>
                      {request.requesterName}
                      <span className={styles.muted}> · {ROLE_LABELS[request.requesterRoleId]}</span>
                    </td>
                    <td>{formatParisForDisplay(request.start)}</td>
                    <td>{formatParisForDisplay(request.end)}</td>
                    <td>{formatParisForDisplay(request.createdAt)}</td>
                    <td>
                      {startHasPassed && <p className={styles.warning}>Début passé : refus uniquement.</p>}
                      <DecisionButtons reservationId={request.id} canApprove={!startHasPassed} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <p className={styles.muted}>Les heures sont affichées en heure de Paris.</p>
      </main>
    </>
  );
}
