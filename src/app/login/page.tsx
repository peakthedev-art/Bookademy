import Link from "next/link";
import { redirect } from "next/navigation";
import { FormMessage } from "@/components/FormMessage/FormMessage";
import { LoginForm } from "@/components/LoginForm/LoginForm";
import { getCurrentUser } from "@/server/auth/currentUser";
import { getHomePath } from "@/server/auth/roles";
import styles from "./login.module.css";

const HOURS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00"];

const SAMPLE_SLOTS = [
  { label: "Salle A101", time: "08:30–10:00", row: "2 / 4", column: 1 },
  { label: "Salle TP Informatique", time: "10:00–12:00", row: "5 / 9", column: 2 },
  { label: "Vidéoprojecteur 1", time: "09:00–11:00", row: "3 / 7", column: 3 },
  { label: "Salle B202", time: "12:30–14:00", row: "10 / 13", column: 1 },
];

type LoginPageProps = {
  searchParams: Promise<{ reset?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getCurrentUser();
  if (user) {
    redirect(getHomePath(user.roleId));
  }

  const { reset } = await searchParams;

  return (
    <main className={styles.page}>
      <section className={styles.showcase} aria-hidden="true">
        <p className={styles.brand}>
          <span className={styles.mark} />
          Bookademy
        </p>
        <div className={styles.timetable}>
          <div className={styles.hours}>
            {HOURS.map((hour) => (
              <span key={hour}>{hour}</span>
            ))}
          </div>
          <div className={styles.grid}>
            {SAMPLE_SLOTS.map((slot) => (
              <span
                key={slot.label}
                className={styles.slot}
                style={{ gridRow: slot.row, gridColumn: slot.column }}
              >
                <strong>{slot.time}</strong>
                {slot.label}
              </span>
            ))}
          </div>
        </div>
        <p className={styles.tagline}>Les salles et le matériel de l&apos;établissement, réservés au créneau près.</p>
      </section>

      <section className={styles.panel}>
        <div className={styles.card}>
          <h1>Connexion</h1>
          <p className={styles.subtitle}>Utilisez votre adresse e-mail de l&apos;établissement.</p>
          {reset === "done" && (
            <div className={styles.flash}>
              <FormMessage error={null} success="Mot de passe modifié. Connectez-vous avec le nouveau." />
            </div>
          )}
          <LoginForm />
          <p className={styles.forgot}>
            <Link href="/forgot-password">Mot de passe oublié ?</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
