import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import type { Article } from "@/lib/articles";
import { articleSchema, breadcrumbSchema } from "@/lib/schema";
import { descriptionFor } from "@/lib/seo";
import styles from "./ArticlePage.module.css";

type Props = {
  article: Article;
  related: Article[];
};

/**
 * Heading of the navy call-to-action band that closes each article body
 * (reference: the `data-band` block inside <article>). Copy is the client's,
 * taken word for word from the reference pages. Articles without an entry
 * fall back to the site's standard "Want to learn more?" heading.
 */
const CTA_HEADING: Record<string, string> = {
  "how-a-walmart-line-review-works": "Want to talk about your Walmart opportunity?",
  "walmart-supplier-systems-retail-link-scintilla": "Need help navigating Walmart’s supplier systems?",
  "disputing-walmart-chargebacks": "Think you may be leaving money on the table?",
  "do-you-need-a-broker-to-sell-to-walmart": "Wondering whether a broker is the right fit for your business?",
  "is-your-product-ready-for-walmart": "Think your product is ready for Walmart?",
  "walmart-otif-explained": "Paying more in OTIF charges than you should?",
};
const CTA_FALLBACK = "Want to learn more?";

/**
 * Body of one article page (/how-a-walmart-line-review-works etc.).
 * Nav and Footer come from the root layout; app/[slug]/page.tsx renders this.
 * No author byline and no dates (client decision).
 */
export default function ArticlePage({ article, related }: Props) {
  const description = descriptionFor(article.path);
  const ctaHeading = CTA_HEADING[article.slug] ?? CTA_FALLBACK;

  return (
    <>
      <JsonLd
        data={[
          articleSchema({ headline: article.title, description, path: article.path }),
          breadcrumbSchema([
            { name: "Insights", path: "/insights" },
            { name: article.title, path: article.path },
          ]),
        ]}
      />

      {/* ---------- Navy header ---------- */}
      <div className={styles.headerWrap}>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <nav aria-label="Breadcrumb" className={`breadcrumb ${styles.breadcrumb}`}>
              <Link href="/insights" className={`tap ${styles.crumbLink}`}>
                INSIGHTS
              </Link>
              {" / "}
              <span className={styles.crumbCurrent} aria-current="page">
                {article.category}
              </span>
            </nav>
            <h1 className={`h1 h1Article ${styles.h1}`}>{article.title}</h1>
            <div className={`mono ${styles.readTime}`}>{article.readMinutes} MIN READ</div>
          </div>
        </header>
      </div>

      {/* ---------- Article body (Markdown rendered by lib/articles.ts) ---------- */}
      <article className={styles.article}>
        <div className={styles.column}>
          <div className={styles.body} dangerouslySetInnerHTML={{ __html: article.html }} />

          <div className={`band ${styles.cta}`}>
            <h2 className={styles.ctaHeading}>{ctaHeading}</h2>
            <Link href="/get-started" className={styles.ctaButton}>
              Learn more →
            </Link>
          </div>
        </div>
      </article>

      {/* ---------- More from InSIGHT ---------- */}
      {related.length > 0 ? (
        <section className={styles.related} aria-labelledby="more-from-insight">
          <div className={`sectionHead ${styles.relatedHead}`}>
            <h2 id="more-from-insight" className={styles.relatedTitle}>
              More from InSIGHT
            </h2>
            <Link href="/insights" className={`tap ${styles.allLink}`}>
              ALL INSIGHTS →
            </Link>
          </div>

          <div className={`grid3 ${styles.relatedGrid}`}>
            {related.map((a) => (
              <Link key={a.slug} href={a.path} className={styles.card}>
                <div className={styles.cardCategory}>{a.category}</div>
                <h3 className={styles.cardTitle}>{a.title}</h3>
                <p className={styles.cardSummary}>{a.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
