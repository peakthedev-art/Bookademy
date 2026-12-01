import { AppHeader } from "@/components/AppHeader/AppHeader";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { SlotTime } from "@/components/SlotTime/SlotTime";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { ACTION_LABELS } from "@/domain/labels";
import { formatParisForDisplay } from "@/domain/parisTime";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { HISTORY_LIMIT, listHistory, listUserOptions } from "@/server/manager/queries";
import { HISTORY_ACTIONS, parseHistoryFilters } from "@/server/manager/historyFilters";
import type { HistorySearchParams } from "@/server/manager/historyFilters";
import { listAllResources } from "@/server/manager/resources";
import styles from "./history.module.css";

type HistoryPageProps = {
  searchParams: Promise<HistorySearchParams>;
};

function exportHref(params: HistorySearchParams): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (typeof value === "string" && value !== "") {
      query.set(name, value);
    }
  }
  const text = query.toString();
  return text ? `/manager/history/export?${text}` : "/manager/history/export";
}

export default async function ManagerHistoryPage({ searchParams }: HistoryPageProps) {
  const user = await requireRole(ROLE.MANAGER);
  const params = await searchParams;
  const filters = parseHistoryFilters(params);
  const [entries, resources, users] = await Promise.all([listHistory(filters), listAllResources(), listUserOptions()]);

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <PageHeading
          title="Historique"
          description={`Chaque demande, validation, refus et annulation, du plus récent au plus ancien (${HISTORY_LIMIT} lignes au plus à l'écran). Heures de Paris.`}
          action={
            <a href={exportHref(params)} className="btn btn-quiet" download>
              Exporter en CSV (filtres appliqués)
            </a>
          }
        />
        <form method="get" className={styles.filters}>
          <label>
            <span>Ressource</span>
            <select name="resourceId" defaultValue={params.resourceId ?? ""}>
              <option value="">Toutes</option>
              {resources.map((resource) => (
                <option key={resource.id} value={resource.id}>
                  {resource.name}
                  {resource.isActive ? "" : " (désactivée)"}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Demandeur</span>
            <select name="userId" defaultValue={params.userId ?? ""}>
              <option value="">Tous</option>
              {users.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Action</span>
            <select name="action" defaultValue={params.action ?? ""}>
              <option value="">Toutes</option>
              {HISTORY_ACTIONS.map((action) => (
                <option key={action} value={action}>
                  {ACTION_LABELS[action]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Du</span>
            <input type="date" name="from" defaultValue={params.from ?? ""} />
          </label>
          <label>
            <span>Au (inclus)</span>
            <input type="date" name="to" defaultValue={params.to ?? ""} />
          </label>
          <div className={styles.filterButtons}>
            <button type="submit" className="btn btn-primary">
              Filtrer
            </button>
            <a href="/manager/history">Réinitialiser</a>
          </div>

        </form>

        {entries.length === 0 ? (
          <p className={styles.empty}>Aucune ligne ne correspond à ces filtres.</p>
        ) : (
          <div className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Action</th>
                <th>Par</th>
                <th>Demandeur</th>
                <th>Ressource</th>
                <th>Créneau</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className="tabular">{formatParisForDisplay(entry.createdAt)}</td>
                  <td>{ACTION_LABELS[entry.action]}</td>
                  <td>{entry.actorName}</td>
                  <td>{entry.requesterName}</td>
                  <td>
                    {entry.resourceName}
                    {!entry.resourceIsActive && <span className={styles.muted}> (désactivée)</span>}
                  </td>
                  <td>
                    <span className={styles.slotDate}>{formatParisForDisplay(entry.start).slice(0, 10)}</span>
                    <SlotTime start={entry.start} end={entry.end} />
                  </td>
                  <td>
                    <span className={styles.transition}>
                      {entry.oldStatus && <StatusBadge status={entry.oldStatus} />}
                      {entry.oldStatus && <span aria-label="devient">›</span>}
                      <StatusBadge status={entry.newStatus} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </main>
    </>
  );
}
