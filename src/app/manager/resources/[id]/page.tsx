import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader/AppHeader";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { RemoveResourceButton } from "@/components/RemoveResourceButton/RemoveResourceButton";
import { ResourceForm } from "@/components/ResourceForm/ResourceForm";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { findResource } from "@/server/manager/resources";
import styles from "./resource.module.css";

type ResourcePageProps = {
  params: Promise<{ id: string }>;
};

export default async function ManagerResourcePage({ params }: ResourcePageProps) {
  const user = await requireRole(ROLE.MANAGER);
  const { id } = await params;
  if (!/^[1-9]\d{0,9}$/.test(id)) {
    notFound();
  }
  const resource = await findResource(Number(id));
  if (!resource) {
    notFound();
  }

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <Link href="/manager/resources" className={styles.back}>
          Retour aux ressources
        </Link>
        <PageHeading
          title={resource.name}
          description={
            resource.isActive
              ? "Si la ressource a des réservations actives, seul son nom peut être modifié."
              : "Cette ressource est désactivée : elle ne peut plus être réservée."
          }
          action={
            <Link href={`/manager/history?resourceId=${resource.id}`} className="btn btn-quiet">
              Voir son historique
            </Link>
          }
        />
        <div className={styles.layout}>
          <section className={styles.card} aria-labelledby="edit-title">
            <h2 id="edit-title">Modifier</h2>
            <ResourceForm
              resourceId={resource.id}
              initialValues={{
                name: resource.name,
                type: resource.type,
                isLab: resource.isLab,
                requiresValidation: resource.requiresValidation,
              }}
            />
          </section>
          {resource.isActive && (
            <section className={`${styles.card} ${styles.danger}`} aria-labelledby="remove-title">
              <h2 id="remove-title">Retirer la ressource</h2>
              <RemoveResourceButton resourceId={resource.id} />
            </section>
          )}
        </div>
      </main>
    </>
  );
}
