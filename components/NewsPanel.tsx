import type { NewsFeed } from "@/lib/news";
import styles from "./NewsPanel.module.css";

const ALL_LABEL: Record<NewsFeed["key"], string> = {
  walmart: "All Walmart news →",
  sams: "All Sam's Club news →",
};

export default function NewsPanel({ feed }: { feed: NewsFeed }) {
  return (
    <section className={styles.panel} aria-label={feed.key === "walmart" ? "Walmart news" : "Sam's Club news"}>
      <div className={styles.head}>
        {/* An <h2>, not a <div>: the story titles below are <h3>, so without it
            /insights jumps straight from the page <h1> to <h3>. Styling is
            unchanged — .label sets its own type. */}
        <h2 className={styles.label}>
          <span className={styles.dot} aria-hidden="true" />
          {feed.label}
        </h2>
        <div className={styles.rss}>RSS</div>
      </div>

      <div className={styles.list}>
        {feed.items.length === 0 ? (
          <div className={styles.item}>
            <div className={styles.unavailable}>Latest news is temporarily unavailable.</div>
          </div>
        ) : (
          feed.items.map((item, i) => (
            <article key={`${i}-${item.link}`} className={styles.item}>
              <h3 className={styles.title}>
                <a href={item.link} target="_blank" rel="noopener noreferrer">
                  {item.title}
                </a>
              </h3>
              {item.summary ? <p className={styles.summary}>{item.summary}</p> : null}
              <div className={styles.meta}>
                {item.relative}
                {item.source ? ` · ${item.source}` : ""}
              </div>
            </article>
          ))
        )}
        <div className={styles.all}>
          <a href={feed.allUrl} target="_blank" rel="noopener noreferrer" className="tap">
            {ALL_LABEL[feed.key]}
          </a>
        </div>
      </div>
    </section>
  );
}
