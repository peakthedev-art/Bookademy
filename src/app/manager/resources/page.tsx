import Link from "next/link";
import { AppHeader } from "@/components/AppHeader/AppHeader";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { ResourceForm } from "@/components/ResourceForm/ResourceForm";
import { RESOURCE_TYPE_LABELS } from "@/domain/labels";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listAllResources } from "@/server/manager/resources";
import styles from "./resources.module.css";

type ResourcesPageProps = {
  searchParams: Promise<{ removed?: string }>;
};

const REMOVAL_MESSAGES: Record<string, string> = {
  deleted: "Ressource supprimée : elle n'avait jamais été réservée.",
  deactivated:
    "Ressource désactivée : elle a déjà été réservée, elle ne peut plus l'être mais ses réservations et son historique restent consultables.",
};

export default async function ManagerResourcesPage({ searchParams }: ResourcesPageProps) {
  const user = await requireRole(ROLE.MANAGER);
  const resources = await listAllResources();
  const { removed } = await searchParams;
  const removalMessage = removed ? (REMOVAL_MESSAGES[removed] ?? null) : null;

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <PageHeading title="Ressources" description="Salles et matériel réservables. Les ressources désactivées restent visibles pour l'historique." />
        {removalMessage && (
          <div className={styles.flash}>
            <FormMessage error={null} success={removalMessage} />
          </div>
        )}
        <div className={styles.layout}>
          <div className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Nom</th>
                  <th scope="col">Type</th>
                  <th scope="col">Règles</th>
                  <th scope="col">
                    <span className={styles.srOnly}>Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {resources.map((resource) => (
                  <tr key={resource.id} className={resource.isActive ? undefined : styles.inactive}>
                    <td className={styles.name}>
                      {resource.name}
                      {!resource.isActive && <span className={styles.off}>désactivée</span>}
                    </td>
                    <td>{RESOURCE_TYPE_LABELS[resource.type]}</td>
                    <td>
                      <div className={styles.tags}>
                        {resource.isLab && <span className={styles.tag}>Salle de TP</span>}
                        {resource.requiresValidation && <span className={styles.tag}>Validation requise</span>}
                        {!resource.isLab && !resource.requiresValidation && (
                          <span className={styles.none}>Libre accès</span>
                        )}
                      </div>
                    </td>
                    <td className={styles.edit}>
                      <Link href={`/manager/resources/${resource.id}`}>Modifier</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <section className={styles.formCard} aria-labelledby="new-resource-title">
            <h2 id="new-resource-title">Ajouter une ressource</h2>
            <ResourceForm />
          </section>
        </div>
      </main>
    </>
  );
}
