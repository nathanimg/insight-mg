import type { Metadata } from "next";
import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import { metaFor } from "@/lib/seo";
import { SITE } from "@/lib/site";
import styles from "./page.module.css";

export const metadata: Metadata = metaFor("/get-started");

const NEXT_STEPS = [
  { n: "01", title: "We read it properly", text: "One of our team reads it — not an assistant." },
  { n: "02", title: "A 30-minute call", text: "We ask about costing, capacity, and timing." },
  { n: "03", title: "An honest answer", text: "Whether we can help, and what it would look like." },
];

export default function GetStartedPage() {
  return (
    <>
      {/* ---------- Header ---------- */}
      <div className={styles.headerWrap}>
        <header className={styles.header}>
          <div className={`eyebrow ${styles.eyebrow}`}>[ GET STARTED ]</div>
          <h1 className={`h1 ${styles.h1}`}>Tell us about your product.</h1>
          <p className={styles.lede}>
            A few questions so the first conversation is useful. If your product isn&apos;t ready for Walmart yet,
            we&apos;ll say so — and tell you what would need to change.
          </p>
        </header>
      </div>

      {/* ---------- Form + side cards ---------- */}
      <div className={styles.body}>
        <div>
          <ContactForm />
        </div>

        <aside className={styles.side}>
          <div className={styles.nextCard}>
            <div className={`mono ${styles.nextLabel}`}>WHAT HAPPENS NEXT</div>
            <ol className={styles.steps}>
              {NEXT_STEPS.map((s) => (
                <li key={s.n} className={styles.step}>
                  <div className={styles.stepNumber} aria-hidden="true">
                    {s.n}
                  </div>
                  <div>
                    <div className={styles.stepTitle}>{s.title}</div>
                    <div className={styles.stepText}>{s.text}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.contactCard}>
            <div className={`mono ${styles.contactLabel}`}>CONTACT DIRECTLY</div>
            <div className={styles.contactList}>
              <div>
                <div className={styles.contactKey}>Email</div>
                <a href={`mailto:${SITE.email}`} className={`tap ${styles.contactEmail}`}>
                  {SITE.email}
                </a>
              </div>
              <div>
                <div className={styles.contactKey}>Phone</div>
                <a href={`tel:${SITE.phoneTel}`} className={`tap ${styles.contactPhone}`}>
                  {SITE.phoneDisplay}
                </a>
              </div>
              <div>
                <div className={styles.contactKey}>Office</div>
                <div className={styles.contactOffice}>
                  Bentonville, Arkansas
                  <br />
                  United States
                </div>
              </div>
            </div>
          </div>

          <div className={styles.mapCard}>
            <Image
              src="/assets/map-bentonville.jpg"
              alt="Map of Bentonville, Arkansas"
              width={3000}
              height={878}
              sizes="(max-width: 820px) 100vw, 36vw"
              className={styles.mapImage}
            />
            <div className={styles.mapText}>
              Minutes from Walmart&apos;s home office — which is why we can be in the room on short notice.
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
