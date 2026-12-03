import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import JsonLd from "@/components/JsonLd";
import ServiceIcon from "@/components/ServiceIcon";
import { breadcrumbSchema, serviceSchema } from "@/lib/schema";
import { descriptionFor } from "@/lib/seo";
import type { ServicePage } from "@/lib/service-pages";
import { SERVICES } from "@/lib/services";
import styles from "./ServiceDetail.module.css";

type Props = {
  service: ServicePage;
};

/**
 * Body of one service detail page (/walmart-sales-management etc.).
 * Nav and Footer come from the root layout; app/[slug]/page.tsx renders this.
 */
export default function ServiceDetail({ service }: Props) {
  const description = descriptionFor(service.path);

  return (
    <>
      <JsonLd
        data={[
          serviceSchema({ name: service.name, description, path: service.path }),
          breadcrumbSchema([
            { name: "Services", path: "/services" },
            { name: service.name, path: service.path },
          ]),
        ]}
      />

      {/* ---------- Navy header ---------- */}
      <div className={styles.headerWrap}>
        <header className={styles.header}>
          <nav aria-label="Breadcrumb" className={`breadcrumb ${styles.breadcrumb}`}>
            <Link href="/services" className={styles.crumbLink}>
              SERVICES
            </Link>
            {" / "}
            <span className={styles.crumbCurrent} aria-current="page">
              {service.crumb}
            </span>
          </nav>

          <div className={styles.headerGrid}>
            <div>
              <ServiceIcon name={service.icon} size={44} className={styles.headerIcon} />
              <h1 className={`h1 ${styles.h1}`}>{service.title}</h1>
              <p className={styles.intro}>{service.intro}</p>
            </div>

            <div className={styles.tile}>
              <div className={`mono ${styles.tileLabel}`}>{service.headerTile.label}</div>
              <ul className={styles.tileList}>
                {service.headerTile.items.map((item) => (
                  <li key={item.text} className={item.muted ? styles.tileItemMuted : undefined}>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </header>
      </div>

      {/* ---------- Main body ---------- */}
      <section className={styles.body} aria-labelledby="what-we-do">
        <div>
          <h2 id="what-we-do" className={styles.h2}>
            {service.body.heading}
          </h2>
          {service.body.paragraphs.map((p) => (
            <p key={p} className={styles.bodyText}>
              {p}
            </p>
          ))}

          <div className={styles.activities}>
            {service.body.activities.map((a) => (
              <div key={a.title} className={styles.activity}>
                <h3 className={styles.activityTitle}>{a.title}</h3>
                <p className={styles.activityText}>{a.text}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className={styles.side}>
          <div className={styles.whoCard}>
            <div className={`mono ${styles.whoLabel}`}>{service.whoItsFor.label}</div>
            <ul className={styles.whoList}>
              {service.whoItsFor.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className={styles.pullCard}>
            <div className={`mono ${styles.pullLabel}`}>{service.pullCard.label}</div>
            <p className={styles.pullHeading}>{service.pullCard.heading}</p>
            <p className={styles.pullText}>{service.pullCard.text}</p>
            <Link href={service.pullCard.linkHref} className={styles.pullLink}>
              {service.pullCard.linkLabel}
            </Link>
          </div>
        </aside>
      </section>

      {/* ---------- Often paired with ---------- */}
      <section className={styles.paired} aria-labelledby="often-paired-with">
        <h2 id="often-paired-with" className={styles.h2Paired}>
          {service.paired.heading}
        </h2>
        <div className={`grid3 ${styles.pairedGrid}`}>
          {service.paired.items.map((item) => {
            if (item.kind === "service") {
              const other = SERVICES.find((s) => s.slug === item.slug);
              if (!other) return null;
              return (
                <Link key={other.slug} href={other.path} className={styles.pairedCard}>
                  <ServiceIcon name={other.icon} size={26} className={styles.pairedIcon} />
                  <h3 className={styles.pairedTitle}>{other.name} →</h3>
                  <p className={styles.pairedText}>{item.text}</p>
                </Link>
              );
            }
            return (
              <Link key={item.href} href={item.href} className={styles.pairedCard}>
                <div className={`mono ${styles.pairedEyebrow}`}>{item.eyebrow}</div>
                <h3 className={styles.pairedTitle}>{item.title}</h3>
                <p className={styles.pairedText}>{item.text}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <CtaBand heading={service.cta.heading} buttonLabel={service.cta.buttonLabel} />
    </>
  );
}
