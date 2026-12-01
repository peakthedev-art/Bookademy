import Link from "next/link";
import { AuthLayout } from "@/components/AuthLayout/AuthLayout";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm/ForgotPasswordForm";
import styles from "./forgot-password.module.css";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <h1>Mot de passe oublié</h1>
      <p className={styles.text}>
        Saisissez l&apos;adresse e-mail de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe.
      </p>
      <ForgotPasswordForm />
      <p className={styles.back}>
        <Link href="/login">Retour à la connexion</Link>
      </p>
    </AuthLayout>
  );
}
