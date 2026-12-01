import Link from "next/link";
import { ROLE_LABELS } from "@/domain/labels";
import { ROLE } from "@/domain/types";
import type { RoleId } from "@/domain/types";
import { logout } from "@/server/actions/auth";
import type { CurrentUser } from "@/server/auth/session";
import { NavLinks } from "@/components/NavLinks/NavLinks";
import type { NavLink } from "@/components/NavLinks/NavLinks";
import styles from "./AppHeader.module.css";

type AppHeaderProps = {
  user: CurrentUser;
};

function getNavLinks(roleId: RoleId): NavLink[] {
  if (roleId === ROLE.MANAGER) {
    return [
      { href: "/manager/requests", label: "Demandes" },
      { href: "/manager/resources", label: "Ressources" },
      { href: "/manager/history", label: "Historique" },
    ];
  }
  return [
    { href: "/reservations", label: "Mes réservations" },
    { href: "/reservations/new", label: "Réserver" },
  ];
}

function initials(user: CurrentUser): string {
  return `${user.name.charAt(0)}${user.surname.charAt(0)}`.toUpperCase();
}

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <span className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          Bookademy
        </span>
        <NavLinks links={getNavLinks(user.roleId)} />
        <div className={styles.account}>
          <span className={styles.avatar} aria-hidden="true">
            {initials(user)}
          </span>
          <Link href="/profile" className={styles.identity} title="Mon profil">
            <span className={styles.name}>
              {user.name} {user.surname}
            </span>
            <span className={styles.role}>{ROLE_LABELS[user.roleId]} · mon profil</span>
          </Link>
          <form action={logout}>
            <button type="submit" className={styles.logout}>
              Se déconnecter
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
