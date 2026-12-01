import { AppHeader } from "@/components/AppHeader/AppHeader";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { SlotTime } from "@/components/SlotTime/SlotTime";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { ACTION_LABELS } from "@/domain/labels";
import { formatParisForDisplay, parisLocalToUtc } from "@/domain/parisTime";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { HISTORY_LIMIT, listHistory, listUserOptions } from "@/server/manager/queries";
import type { HistoryFilters } from "@/server/manager/queries";
import { listAllResources } from "@/server/manager/resources";
import type { ReservationAction } from "@/server/reservations/history";
import styles from "./history.module.css";

type SearchParams = {
  resourceId?: string;
  userId?: string;
  action?: string;
  from?: string;
  to?: string;
};

type HistoryPageProps = {
  searchParams: Promise<SearchParams>;
};

const ACTIONS: ReservationAction[] = ["requested", "approved", "rejected", "cancelled"];
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function parseId(value: string | undefined): number | null {
  return value && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : null;
}

function parseAction(value: string | undefined): ReservationAction | null {
  return ACTIONS.find((action) => action === value) ?? null;
}

function parseParisDayStart(value: string | undefined): Date | null {
  if (!value) {
    return null;
  }
  const result = parisLocalToUtc(value, "00:00");
  return result.ok ? result.utc : null;
}

function parseFilters(params: SearchParams): HistoryFilters {
  const toDayStart = parseParisDayStart(params.to);
  return {
    resourceId: parseId(params.resourceId),
    userId: parseId(params.userId),
    action: parseAction(params.action),
    from: parseParisDayStart(params.from),
    to: toDayStart ? new Date(toDayStart.getTime() + ONE_DAY_MS) : null,
  };
}

export default async function ManagerHistoryPage({ searchParams }: HistoryPageProps) {
  const user = await requireRole(ROLE.MANAGER);
  const params = await searchParams;
  const filters = parseFilters(params);
  const [entries, resources, users] = await Promise.all([listHistory(filters), listAllResources(), listUserOptions()]);

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <PageHeading
          title="Historique"
          description={`Chaque demande, validation, refus et annulation, du plus récent au plus ancien (${HISTORY_LIMIT} lignes au plus). Heures de Paris.`}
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
              {ACTIONS.map((action) => (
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
