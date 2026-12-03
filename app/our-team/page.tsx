import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { TEAM } from "@/lib/team";
import styles from "./page.module.css";

export const metadata: Metadata = metaFor("/our-team");

/** Person schema for each team member (name, title, photo, LinkedIn). */
function peopleSchema() {
  return TEAM.map((m) => ({
    "@context": "https://schema.org",
    "@type": "Person",
    name: m.name,
    jobTitle: m.title,
    image: `${SITE_URL}${m.image}`,
    url: `${SITE_URL}/our-team#${m.slug}`,
    sameAs: [m.linkedin],
    worksFor: { "@id": `${SITE_URL}/#organization` },
  }));
}

export default function OurTeamPage() {
  return (
    <>
      <JsonLd data={peopleSchema()} />

      {/* ---------- Header ---------- */}
      <div className={styles.headerWrap}>
        <header className={styles.header}>
          <div className={`eyebrow ${styles.eyebrow}`}>[ OUR TEAM ]</div>
          <h1 className={`h1 ${styles.h1}`}>Our advantage goes beyond software and scale.</h1>
          <p className={styles.lede}>Decades of Walmart experience, backed by a team working on your side of the table.</p>
        </header>
      </div>

      {/* ---------- Full bios ---------- */}
      <section className={styles.rows} aria-label="Team members">
        {TEAM.map((m) => (
          <article key={m.slug} id={m.slug} className={styles.row}>
            <Image
              src={m.image}
              alt={m.imageAlt}
              width={800}
              height={1000}
              sizes="(max-width: 820px) 100vw, 340px"
              className={styles.photo}
            />
            <div className={styles.body}>
              <h2 className={styles.name}>{m.name}</h2>
              <div className={`mono ${styles.title}`}>{m.titleLabel}</div>

              {m.bio.map((paragraph, i) => (
                <p key={i} className={styles.bioText}>
                  {paragraph}
                </p>
              ))}
              {m.education ? <p className={styles.education}>{m.education}</p> : null}

              <div className={styles.highlights}>
                <div className={`mono ${styles.highlightsLabel}`}>{m.highlights.label}</div>
                <p className={styles.highlightsText}>{m.highlights.text}</p>
              </div>

              <div className={styles.links}>
                <Link href="/get-started" className={`tap ${styles.link}`}>
                  Contact →
                </Link>
                <a
                  href={m.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`tap ${styles.link}`}
                  aria-label={`${m.name} on LinkedIn (opens in a new tab)`}
                >
                  LinkedIn →
                </a>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* ---------- Location ---------- */}
      <section className={styles.location} aria-labelledby="based-in-bentonville">
        <h2 id="based-in-bentonville" className={styles.locationHeading}>
          Based where the decisions are made
        </h2>
        <p className={styles.locationText}>
          We work out of Bentonville, Arkansas — minutes from Walmart&apos;s home office. Proximity isn&apos;t a gimmick in
          this business; it&apos;s why we can be in the room on short notice when a review window opens.
        </p>
        <Image
          src="/assets/map-bentonville.jpg"
          alt={`Map of Bentonville showing the IMG office and Walmart's Home Office`}
          width={3000}
          height={878}
          sizes="(max-width: 1000px) 100vw, calc(100vw - 112px)"
          className={styles.map}
        />
      </section>

      {/* ---------- CTA ---------- */}
      <CtaBand heading="Want to talk to one of us directly?" buttonLabel="Get in touch →" href="/get-started" />
    </>
  );
}
