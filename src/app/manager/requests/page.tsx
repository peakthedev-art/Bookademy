import { AppHeader } from "@/components/AppHeader/AppHeader";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import styles from "./requests.module.css";

export default async function ManagerRequestsPage() {
  const user = await requireRole(ROLE.MANAGER);

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <h1>Demandes en attente</h1>
        <p className={styles.placeholder}>La liste des demandes arrive à l&apos;étape 1.6.</p>
      </main>
    </>
  );
}
