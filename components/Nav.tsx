"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SERVICES } from "@/lib/services";
import ServiceIcon from "./ServiceIcon";
import styles from "./Nav.module.css";

function isActive(pathname: string, href: string): boolean {
  if (href === "/services") {
    return pathname === "/services" || SERVICES.some((s) => s.path === pathname);
  }
  return pathname === href;
}

export default function Nav() {
  const pathname = usePathname() || "/";

  return (
    <nav className={styles.nav} aria-label="Main">
      <Link href="/" className={styles.logo} aria-label="InSIGHT Management Group — home">
        <Image src="/assets/logo-white.svg" alt="InSIGHT Management Group" width={690} height={120} priority className={styles.logoImg} />
      </Link>

      <div className={styles.links}>
        <div className={styles.dd}>
          <Link
            href="/services"
            className={`${styles.link} ${isActive(pathname, "/services") ? styles.active : ""}`}
            aria-haspopup="true"
          >
            Services
            <svg className={styles.chevron} width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M2.5 4.5 6 8l3.5-3.5" />
            </svg>
          </Link>

          <div className={styles.panel} role="menu" aria-label="Services">
            {SERVICES.map((s) => (
              <Link key={s.slug} href={s.path} className={styles.row} role="menuitem">
                <ServiceIcon name={s.icon} size={24} />
                <span>
                  <span className={styles.rowTitle}>{s.name}</span>
                  <span className={styles.rowDesc}>{s.dropdown}</span>
                </span>
              </Link>
            ))}
            <Link href="/services" className={styles.all} role="menuitem">
              <span>ALL SERVICES</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <Link href="/our-team" className={`${styles.link} ${isActive(pathname, "/our-team") ? styles.active : ""}`}>
          Our Team
        </Link>
        <Link href="/insights" className={`${styles.link} ${isActive(pathname, "/insights") ? styles.active : ""}`}>
          Insights
        </Link>
        <Link href="/get-started" className={styles.cta}>
          GET STARTED
        </Link>
      </div>
    </nav>
  );
}
