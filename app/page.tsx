import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import ServiceIcon from "@/components/ServiceIcon";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import { metaFor } from "@/lib/seo";
import { SERVICES } from "@/lib/services";
import { TEAM } from "@/lib/team";
import { TESTIMONIALS } from "@/lib/testimonials";
import styles from "./page.module.css";

export const metadata: Metadata = metaFor("/");

const STATS = [
  { figure: "500+", label: "Items launched" },
  { figure: "70+", label: "Combined years at Walmart & Sam’s" },
  { figure: "20+", label: "Categories served" },
  { figure: "70%+", label: "Deduction recovery rate" },
];

export default function HomePage() {
  return (
    <>
      {/* ---------- Hero ---------- */}
      <div className={styles.heroWrap}>
        <header className={`grid2 ${styles.hero}`}>
          <div>
            <div className={`eyebrow ${styles.eyebrow}`}>[ WALMART + SAM&apos;S CLUB BROKER — BENTONVILLE, AR ]</div>
            <h1 className={`h1 h1Home ${styles.h1}`}>
              Your product. <span className={styles.accent}>Their shelves.</span> Our people.
            </h1>
            <p className={styles.lede}>
              A Bentonville broker with decades of experience working with Walmart merchandising — combining your product
              expertise with our Walmart experience to grow the business together.
            </p>
            <div className={styles.heroActions}>
              <Link href="/get-started" className="btn btnBlue">
                Start a conversation →
              </Link>
              <Link href="/services" className="btn btnOutlineNavy">
                What we do
              </Link>
            </div>
          </div>

          <div className={styles.collage}>
            <Image
              src="/assets/hero-aisle.jpg"
              alt="Store aisle with personal care products on shelf"
              width={1200}
              height={800}
              priority
              sizes="(max-width: 820px) 100vw, 48vw"
              className={styles.collageWide}
            />
            <Image
              src="/assets/hero-laptop.jpg"
              alt="Walmart weekly sales dashboard on a laptop"
              width={1448}
              height={1086}
              priority
              sizes="(max-width: 820px) 100vw, 24vw"
              className={styles.collageLaptop}
            />
            <Image
              src="/assets/hero-building.jpg"
              alt="Office building in downtown Bentonville, Arkansas"
              width={1600}
              height={1066}
              priority
              sizes="(max-width: 820px) 100vw, 24vw"
              className={styles.collageBuilding}
            />
          </div>
        </header>

        {/* ---------- Stats bar ---------- */}
        <div className={`grid4 ${styles.stats}`}>
          {STATS.map((s) => (
            <div key={s.label} className={styles.stat}>
              <div className={styles.statFigure}>{s.figure}</div>
              <div className={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- What we do ---------- */}
      <section className={`section ${styles.services}`} aria-labelledby="what-we-do">
        <div className={`sectionHead ${styles.servicesHead}`}>
          <h2 id="what-we-do" className="h2">
            What we do for suppliers
          </h2>
          <Link href="/services" className={`marker tap ${styles.markerBlue}`}>
            01 — ALL SERVICES →
          </Link>
        </div>

        <div className={`grid4 hairlineGrid ${styles.serviceGrid}`}>
          {SERVICES.map((s) => (
            <Link key={s.slug} href={s.path} className={`${styles.serviceCard} ${s.icon === "deductions" ? styles.serviceCardFeatured : ""}`}>
              <ServiceIcon name={s.icon} size={34} className={styles.serviceIcon} />
              <h3 className={`h3 ${styles.serviceTitle}`}>{s.name}</h3>
              <p className={styles.serviceBlurb}>{s.cardBlurb}</p>
            </Link>
          ))}
        </div>

        <div className={`band ${styles.learnBand}`}>
          <div>
            <h3 className={`h3 ${styles.learnTitle}`}>Want to learn more?</h3>
            <p className={styles.learnText}>Tell us about your product and we&apos;ll tell you honestly whether it&apos;s ready.</p>
          </div>
          <Link href="/get-started" className={`tap ${styles.learnLink}`}>
            Get in touch →
          </Link>
        </div>
      </section>

      {/* ---------- Get to know us ---------- */}
      <section className={`section ${styles.team}`} aria-labelledby="get-to-know-us">
        <div className={`sectionHead ${styles.teamHead}`}>
          <h2 id="get-to-know-us" className="h2">
            Get to know us
          </h2>
          <Link href="/our-team" className={`marker tap ${styles.markerYellow}`}>
            02 — OUR TEAM →
          </Link>
        </div>
        <p className={styles.teamLede}>
          Our advantage goes beyond software and scale — it’s decades of Walmart experience, backed by a team working on
          your side of the table.
        </p>

        <div className={`grid4 ${styles.teamGrid}`}>
          {TEAM.map((m) => (
            <div key={m.slug}>
              <Image
                src={m.image}
                alt={m.imageAlt}
                width={800}
                height={1000}
                sizes="(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 25vw"
                className={styles.teamPhoto}
              />
              <h3 className={styles.teamName}>{m.name}</h3>
              <div className={styles.teamTitle}>{m.titleLabel}</div>
              <p className={styles.teamSummary}>{m.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Testimonials ---------- */}
      <section className={`section ${styles.proof}`} aria-label="What our clients say">
        <TestimonialCarousel heading="What our clients say" marker="03 — PROOF" items={TESTIMONIALS} />
      </section>

      {/* ---------- CTA ---------- */}
      <CtaBand heading="Want to learn more?" text="Tell us about your product — we'll tell you honestly whether it's ready." />
    </>
  );
}
