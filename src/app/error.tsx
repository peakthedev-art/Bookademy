"use client";

import styles from "./error.module.css";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className={styles.main}>
      <h1>Le service ne répond pas</h1>
      <p className={styles.text}>
        La page n&apos;a pas pu être chargée. Le plus souvent, la base de données n&apos;est pas démarrée : lancez
        <code className={styles.code}>docker compose up -d --wait db</code> puis réessayez.
      </p>
      {error.digest && <p className={styles.digest}>Référence de l&apos;erreur : {error.digest}</p>}
      <button type="button" className="btn btn-primary" onClick={reset}>
        Réessayer
      </button>
    </main>
  );
}
