import Link from "next/link";
import { ROLE_LABELS } from "@/domain/labels";
import { ROLE } from "@/domain/types";
import type { RoleId } from "@/domain/types";
import { logout } from "@/server/actions/auth";
import type { CurrentUser } from "@/server/auth/session";
import styles from "./AppHeader.module.css";

type AppHeaderProps = {
  user: CurrentUser;
};

type NavLink = {
  href: string;
  label: string;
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
    { href: "/reservations/new", label: "Nouvelle réservation" },
  ];
}

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <span className={styles.brand}>Bookademy</span>
      <nav className={styles.nav}>
        {getNavLinks(user.roleId).map((link) => (
          <Link key={link.href} href={link.href} className={styles.link}>
            {link.label}
          </Link>
        ))}
      </nav>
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
