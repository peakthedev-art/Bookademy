import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader/AppHeader";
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
        <Link href="/manager/resources">← Ressources</Link>
        <h1>
          {resource.name}
          {!resource.isActive && <span className={styles.inactive}> (désactivée)</span>}
        </h1>
        <ResourceForm
          resourceId={resource.id}
          initialValues={{
            name: resource.name,
            type: resource.type,
            isLab: resource.isLab,
            requiresValidation: resource.requiresValidation,
          }}
        />
        {resource.isActive && (
          <section className={styles.section}>
            <h2>Supprimer</h2>
            <RemoveResourceButton resourceId={resource.id} />
          </section>
        )}
        <p className={styles.link}>
          <Link href={`/manager/history?resourceId=${resource.id}`}>Voir l&apos;historique de cette ressource</Link>
        </p>
      </main>
    </>
  );
}
