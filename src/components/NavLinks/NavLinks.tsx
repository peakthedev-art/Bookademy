"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./NavLinks.module.css";

export type NavLink = {
  href: string;
  label: string;
};

type NavLinksProps = {
  links: NavLink[];
};

export function NavLinks({ links }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Navigation principale">
      {links.map((link) => {
        const isCurrent = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`${styles.link} ${isCurrent ? styles.current : ""}`}
            aria-current={isCurrent ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
