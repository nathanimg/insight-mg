import Link from "next/link";
import Image from "next/image";
import { SERVICES } from "@/lib/services";
import { SITE } from "@/lib/site";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`grid4 ${styles.grid}`}>
        <div>
          <Image src="/assets/logo-white.svg" alt="InSIGHT Management Group" width={690} height={120} className={styles.logo} />
          <p className={styles.tagline}>{SITE.tagline}</p>
        </div>

        <div>
          <div className={styles.heading}>SERVICES</div>
          <div className={styles.list}>
            {SERVICES.map((s) => (
              <Link key={s.slug} href={s.path}>
                {s.name}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <div className={styles.heading}>COMPANY</div>
          <div className={styles.list}>
            <Link href="/our-team">Our Team</Link>
            <Link href="/insights">Insights</Link>
            <Link href="/get-started">Get Started</Link>
          </div>
        </div>

        <div>
          <div className={styles.heading}>CONTACT</div>
          <div className={styles.list}>
            <span>
              {SITE.city}, {SITE.region}
            </span>
            <a href={`tel:${SITE.phoneTel}`}>{SITE.phoneDisplay}</a>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </div>
        </div>
      </div>

      <div className={styles.copy}>© 2026 INSIGHT MANAGEMENT GROUP LLC</div>
    </footer>
  );
}
