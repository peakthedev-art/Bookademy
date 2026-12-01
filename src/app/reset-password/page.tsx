import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/AuthLayout/AuthLayout";
import { ResetPasswordForm } from "@/components/ResetPasswordForm/ResetPasswordForm";
import styles from "./reset-password.module.css";

export const metadata: Metadata = {
  referrer: "no-referrer",
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;

  return (
    <AuthLayout>
      <h1>Nouveau mot de passe</h1>
      {token ? (
        <>
          <p className={styles.text}>Ce lien est valable 5 minutes et ne peut servir qu&apos;une fois.</p>
          <ResetPasswordForm token={token} />
        </>
      ) : (
        <p className={styles.text}>
          Ce lien est incomplet. <Link href="/forgot-password">Demandez un nouveau lien</Link>.
        </p>
      )}
      <p className={styles.back}>
        <Link href="/login">Retour à la connexion</Link>
      </p>
    </AuthLayout>
  );
}
