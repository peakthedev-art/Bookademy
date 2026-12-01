import type { ReactNode } from "react";
import styles from "./AuthLayout.module.css";

type AuthLayoutProps = {
  children: ReactNode;
};

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className={styles.page}>
      <p className={styles.brand}>
        <span className={styles.mark} aria-hidden="true" />
        Bookademy
      </p>
      <div className={styles.card}>{children}</div>
    </main>
  );
}
