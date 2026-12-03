import type { Metadata } from "next";
import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import NewsPanel from "@/components/NewsPanel";
import { getAllArticles } from "@/lib/articles";
import { getNewsFeeds } from "@/lib/news";
import { metaFor } from "@/lib/seo";
import styles from "./page.module.css";

export const metadata: Metadata = metaFor("/insights");

// ISR: the page is static HTML, regenerated in the background at most once an hour
// so the two news panels stay current without any client-side fetching.
export const revalidate = 3600;

export default async function InsightsPage() {
  const [feeds, articles] = await Promise.all([getNewsFeeds(), Promise.resolve(getAllArticles())]);

  return (
    <>
      <div className={styles.headerWrap}>
        <header className={styles.header}>
          <div className={`eyebrow ${styles.eyebrow}`}>[ INSIGHTS ]</div>
          <h1 className={`h1 ${styles.h1}`}>Walmart and Sam&apos;s Club news, plus what we&apos;ve learned.</h1>
          <p className={styles.lede}>
            Two automated news feeds and a small library of pieces answering the questions suppliers actually ask us.
          </p>
        </header>
      </div>

      <section className={`section ${styles.feeds}`} aria-label="Industry news">
        <div className={`grid2 ${styles.feedGrid}`}>
          {feeds.map((feed) => (
            <NewsPanel key={feed.key} feed={feed} />
          ))}
        </div>
      </section>

      <section className={`section ${styles.from}`} aria-labelledby="from-insight">
        <div className={`sectionHead ${styles.fromHead}`}>
          <h2 id="from-insight" className={`h2 ${styles.fromTitle}`}>
            From InSIGHT
          </h2>
          <div className={`marker ${styles.fromMarker}`}>WRITTEN BY THE TEAM</div>
        </div>
        <p className={styles.fromLede}>
          These are the pages that earn search traffic — real answers to what suppliers type into Google. Each one is a
          page a prospective client lands on before they&apos;ve ever heard of us.
        </p>

        <div className={`grid3 hairlineGridNavy ${styles.articleGrid}`}>
          {articles.map((a) => (
            <Link key={a.slug} href={a.path} className={styles.card}>
              <div className={styles.cardCategory}>{a.category}</div>
              <h3 className={styles.cardTitle}>{a.title}</h3>
              <p className={styles.cardSummary}>{a.summary}</p>
              <div className={styles.cardRead}>Read →</div>
            </Link>
          ))}
        </div>
      </section>

      <CtaBand heading="Got a question we haven't written about? Ask us." buttonLabel="Get in touch →" />
    </>
  );
}
