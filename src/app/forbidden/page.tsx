import Link from "next/link";
import styles from "./forbidden.module.css";

export default function ForbiddenPage() {
  return (
    <main className={styles.main}>
      <p className={styles.code}>403</p>
      <h1>Cette page n&apos;est pas accessible avec votre rôle</h1>
      <p className={styles.text}>
        Les étudiants et enseignants gèrent leurs réservations ; les gestionnaires traitent les demandes et les
        ressources.
      </p>
      <Link href="/" className="btn btn-primary">
        Retour à mon accueil
      </Link>
    </main>
  );
}
