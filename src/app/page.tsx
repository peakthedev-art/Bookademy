import styles from "./home.module.css";

export default function HomePage() {
  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Bookademy</h1>
      <p className={styles.subtitle}>Réservation de salles et de matériel</p>
    </main>
  );
}
