import Link from "next/link";
import { AppHeader } from "@/components/AppHeader/AppHeader";
import { ResourceForm } from "@/components/ResourceForm/ResourceForm";
import { RESOURCE_TYPE_LABELS } from "@/domain/labels";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { listAllResources } from "@/server/manager/resources";
import styles from "./resources.module.css";

type ResourcesPageProps = {
  searchParams: Promise<{ removed?: string }>;
};

export default async function ManagerResourcesPage({ searchParams }: ResourcesPageProps) {
  const user = await requireRole(ROLE.MANAGER);
  const resources = await listAllResources();
  const { removed } = await searchParams;

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <h1>Ressources</h1>
        {removed === "deleted" && (
          <p className={styles.success} role="status">
            Ressource supprimée (elle n&apos;avait jamais été réservée).
          </p>
        )}
        {removed === "deactivated" && (
          <p className={styles.success} role="status">
            Ressource désactivée : elle a déjà été réservée, elle ne peut plus l&apos;être mais ses réservations et son
            historique restent consultables.
          </p>
        )}
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Type</th>
              <th>Salle de TP</th>
              <th>Validation requise</th>
              <th>État</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {resources.map((resource) => (
              <tr key={resource.id} className={resource.isActive ? undefined : styles.inactive}>
                <td>{resource.name}</td>
                <td>{RESOURCE_TYPE_LABELS[resource.type]}</td>
                <td>{resource.isLab ? "Oui" : "Non"}</td>
                <td>{resource.requiresValidation ? "Oui" : "Non"}</td>
                <td>{resource.isActive ? "Active" : "Désactivée"}</td>
                <td>
                  <Link href={`/manager/resources/${resource.id}`}>Modifier</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className={styles.section}>
          <h2>Nouvelle ressource</h2>
          <ResourceForm />
        </section>
      </main>
    </>
  );
}
