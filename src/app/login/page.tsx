import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm/LoginForm";
import { getCurrentUser } from "@/server/auth/currentUser";
import { getHomePath } from "@/server/auth/roles";
import styles from "./login.module.css";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(getHomePath(user.roleId));
  }

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Bookademy</h1>
      <p className={styles.subtitle}>Connectez-vous pour réserver une salle ou du matériel.</p>
      <LoginForm />
    </main>
  );
}
