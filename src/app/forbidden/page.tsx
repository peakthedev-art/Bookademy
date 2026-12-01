import Link from "next/link";
import styles from "./forbidden.module.css";

export default function ForbiddenPage() {
  return (
    <main className={styles.main}>
      <h1>Accès refusé</h1>
      <p>Votre rôle ne vous permet pas d&apos;accéder à cette page.</p>
      <Link href="/">Retour à l&apos;accueil</Link>
    </main>
  );
}
