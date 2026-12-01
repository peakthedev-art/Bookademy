import { ROLE_LABELS } from "@/domain/labels";
import { logout } from "@/server/actions/auth";
import type { CurrentUser } from "@/server/auth/session";
import styles from "./AppHeader.module.css";

type AppHeaderProps = {
  user: CurrentUser;
};

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <span className={styles.brand}>Bookademy</span>
      <span className={styles.user}>
        {user.name} {user.surname} · {ROLE_LABELS[user.roleId]}
      </span>
      <form action={logout}>
        <button type="submit" className={styles.logout}>
          Se déconnecter
        </button>
      </form>
    </header>
  );
}
