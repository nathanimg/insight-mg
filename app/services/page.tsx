import type { Metadata } from "next";
import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import ServiceIcon from "@/components/ServiceIcon";
import { metaFor } from "@/lib/seo";
import { SERVICE_PAGES } from "@/lib/service-pages";
import styles from "./page.module.css";

export const metadata: Metadata = metaFor("/services");

export default function ServicesPage() {
  return (
    <>
      {/* ---------- Navy header ---------- */}
      <div className={styles.headerWrap}>
        <header className={styles.header}>
          <div className={`eyebrow ${styles.eyebrow}`}>[ SERVICES ]</div>
          <h1 className={`h1 ${styles.h1}`}>Walmart and Sam’s Club expertise where you need it.</h1>
          <p className={styles.lede}>
            Support that adapts to where your Walmart and Sam’s Club business is today — and where you want to take it
            next.
          </p>
        </header>
      </div>

      {/* ---------- Service rows ---------- */}
      <section className={styles.rowsSection} aria-label="Services">
        <div className={`hairlineGrid ${styles.rows}`}>
          {SERVICE_PAGES.map((s) => (
            <Link
              key={s.slug}
              href={s.path}
              className={`${styles.row} ${s.overview.featured ? styles.rowFeatured : ""}`}
            >
              <ServiceIcon name={s.icon} size={38} className={styles.rowIcon} />
              <div>
                <h2 className={styles.rowTitle}>{s.name}</h2>
                <p className={styles.rowText}>{s.overview.description}</p>
              </div>
              <div className={styles.rowAudience}>{s.overview.audience}</div>
              <div className={styles.rowArrow} aria-hidden="true">
                →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <CtaBand heading="Want to learn more?" />
    </>
  );
}
