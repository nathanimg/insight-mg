import { XMLParser } from "fast-xml-parser";

/**
 * Auto-updating news panels for /insights.
 *
 * Neither Walmart nor Sam's Club publishes a supplier-facing RSS feed, so the
 * panels are driven by filtered Google News RSS search feeds (free, no key).
 * The page revalidates hourly (ISR). If Google News is unreachable during a
 * revalidation, Next.js keeps serving the last successful fetch; if nothing has
 * ever been fetched, the panel shows a "temporarily unavailable" line.
 *
 * To tune relevance, edit the queries below. Google News search supports
 * quotes, OR, -exclusions and `when:60d` (recency).
 */

export type NewsItem = {
  title: string;
  link: string;
  summary: string;
  source: string;
  publishedAt: string; // ISO
  relative: string; // "2 DAYS AGO"
};

export type NewsFeed = {
  key: "walmart" | "sams";
  label: string;
  items: NewsItem[];
  /** Link for "All … news →" — the same search on Google News. */
  allUrl: string;
};

type FeedConfig = { label: string; query: string; mustMention: RegExp; maxAgeDays: number };

const FEEDS: Record<NewsFeed["key"], FeedConfig> = {
  walmart: {
    label: "WALMART NEWS · AUTO-UPDATED",
    // "Walmart" sits outside the OR group so every result has to be about
    // Walmart. The original query ORed it in with everything else, which meant
    // a headline matching only "supplier" came back too — two thirds of the
    // feed was about other companies entirely.
    query:
      'Walmart (supplier OR suppliers OR merchandising OR "Retail Link" OR "Walmart Connect" OR Marketplace OR buyers OR merchants OR vendors OR sourcing OR "Open Call" OR assortment OR "supply chain") -coupon when:90d',
    // Belt and braces: Google still returns the occasional off-topic match, and
    // the retailer has to be named in the headline or the story is not ours.
    mustMention: /\bwal-?mart\b/i,
    maxAgeDays: 120,
  },
  sams: {
    label: "SAM'S CLUB NEWS · AUTO-UPDATED",
    query:
      '"Sam\'s Club" (supplier OR vendor OR merchandising OR "Member\'s Mark" OR "private brand" OR sourcing OR buyer OR merchant OR expansion OR "Open Call" OR warehouse OR remodel OR opens OR earnings OR automation OR "club format") when:120d',
    mustMention: /\bsam.?s club\b/i,
    // Supplier-facing Sam's Club coverage is genuinely sparse — most of what gets
    // written is shopping content, which the trade gate below removes. A longer
    // window keeps the panel full, and club openings / remodels / DC news stay
    // relevant to a supplier far longer than ad-tech news does. Each card shows
    // its own age ("3 MONTHS AGO"), so nothing is passed off as breaking news.
    maxAgeDays: 300,
  },
};

/** Stories that are never useful to a supplier audience. */
const EXCLUDE =
  /\b(stock|stocks|shares|share price|nasdaq|nyse|wall street|dividend|price target|analyst rating|coupon|coupons|promo code|deals? of the day|best deals|black friday|cyber monday|clearance|shooting|shot|stabbing|arrest|arrested|police|robbery|theft|murder|killed|lawsuit settlement)\b/i;

/**
 * Consumer shopping-content shapes. Google News ranks these highly because they
 * get clicks, but a supplier audience has no use for "Member's Mark snacks,
 * ranked". Kept separate from EXCLUDE so the two lists stay readable.
 */
const CONSUMER_NOISE =
  /(\b(ranked|rated|taste test|worst to best|best to worst|top picks|must-?haves?|hidden gems?|dupes?|recipes?|meal prep|food court|bakery|snacks?|grocery haul|shopping list|gift guide|what to buy|things to buy|deals to shop|just dropped|i tried|we tried|tried and|who (?:made|makes)|which brand|begging them)\b|^\d+\s)/i;

/**
 * Food and shopping blogs. They publish constantly about Member's Mark and rank
 * well, which drowns out trade coverage. Matched against the RSS <source> name.
 */
const CONSUMER_SOURCES =
  /\b(mashed|tasting table|delish|the kitchn|allrecipes|eat this|food ?&? ?wine|southern living|taste of home|simplemost|the takeout|chowhound|parade|best products|real simple|better homes)\b/i;

/**
 * Trade-relevance gate. These panels sit on a broker's site and are read by
 * suppliers, so a story has to be about the *business* of the retailer, not
 * about shopping at it.
 *
 * This is a hard requirement rather than a ranking boost: affiliate and
 * gift-guide content ("a whole year of savings with a membership gift card")
 * reliably contains none of these words, while genuine trade coverage reliably
 * contains at least one. That one rule does more than any denylist can.
 */
const TRADE_SIGNAL =
  /\b(supplier|suppliers|supply chain|supply side|vendor|vendors|merchandising|merchant|merchants|buyer|buyers|sourcing|procurement|private brand|member's mark|retail link|walmart connect|marketplace|seller|sellers|brand|brands|distribution|fulfillment|open call|line review|assortment|category|categories|wholesale|logistics|packaging|compliance|chargeback|deduction|otif|on time in full|earnings|revenue|sales|strategy|executive|president|ceo|appoints?|names?|hires?|launches?|expansion|expands?|invests?|investment|acquisition|acquires?|partnership|partners?|opens?|remodels?|distribution cent(?:er|re)|warehouse|automation|tariffs?|import|imports)\b/i;

const MAX_ITEMS = 3;
const REVALIDATE_SECONDS = 3600;

/** Age beyond which freshness stops counting toward the score. */
const FRESHNESS_WINDOW_DAYS = 45;

/** How much a brand-new story can make up for ranking lower on relevance. */
const FRESHNESS_WEIGHT = 0.35;

/**
 * Hard age cap. Google's `when:` operator is advisory — it happily returns a
 * 10-month-old story that ranks well — but "WALMART NEWS · AUTO-UPDATED" above
 * a story from last February reads as a broken feed.
 */
const DEFAULT_MAX_AGE_DAYS = 120;

function googleNewsRssUrl(query: string): string {
  return `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
}

function googleNewsSearchUrl(query: string): string {
  return `https://news.google.com/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  "#39": "'",
  "#x27": "'",
  "#x2F": "/",
  "#8217": "’",
  "#8216": "‘",
  "#8220": "“",
  "#8221": "”",
  "#8211": "–",
  "#8212": "—",
  "#8230": "…",
};

export function stripHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, code: string) => {
      if (code in ENTITIES) return ENTITIES[code];
      if (code.startsWith("#x")) return String.fromCodePoint(parseInt(code.slice(2), 16));
      if (code.startsWith("#")) return String.fromCodePoint(parseInt(code.slice(1), 10));
      return m;
    })
    .replace(/\s+/g, " ")
    .trim();
}

export function truncate(text: string, max = 150): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 60 ? lastSpace : max).replace(/[,;:\-–—]$/, "")}…`;
}

export function relativeTime(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diffMs = Math.max(0, now.getTime() - then);
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return "JUST NOW";
  if (hours < 24) return `${hours} HOUR${hours === 1 ? "" : "S"} AGO`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} DAY${days === 1 ? "" : "S"} AGO`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} WEEK${weeks === 1 ? "" : "S"} AGO`;
  const months = Math.floor(days / 30);
  return `${Math.max(1, months)} MONTH${months === 1 ? "" : "S"} AGO`;
}

/**
 * Google News RSS has no real article summaries: `description` is the headline
 * link, or (for clustered stories) an <ol> of related headlines with sources.
 * We turn that into a short "Also covered by …" line, or an empty string.
 */
export function summaryFromDescription(descriptionHtml: string, title: string): string {
  const decoded = descriptionHtml.includes("&lt;") ? stripHtmlEntitiesOnly(descriptionHtml) : descriptionHtml;
  const related: { headline: string; source: string }[] = [];
  const re = /<a[^>]*>([\s\S]*?)<\/a>(?:[\s\S]*?<font[^>]*>([\s\S]*?)<\/font>)?/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(decoded)) !== null) {
    const headline = stripHtml(m[1] || "");
    const source = stripHtml(m[2] || "");
    if (headline && headline.toLowerCase() !== title.toLowerCase()) related.push({ headline, source });
  }
  if (related.length === 0) return "";
  const first = related[0];
  const others = related.length - 1;
  const line = `Also covered by ${first.source || "other outlets"}: ${first.headline}${others > 0 ? ` (+${others} more)` : ""}`;
  return truncate(line);
}

function stripHtmlEntitiesOnly(input: string): string {
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, code: string) => {
    if (code in ENTITIES) return ENTITIES[code];
    if (code.startsWith("#x")) return String.fromCodePoint(parseInt(code.slice(2), 16));
    if (code.startsWith("#")) return String.fromCodePoint(parseInt(code.slice(1), 10));
    return m;
  });
}

type RawItem = {
  title?: string;
  link?: string;
  pubDate?: string;
  description?: string;
  source?: { "#text"?: string; "@_url"?: string } | string;
};

/**
 * Rank a candidate story.
 *
 * Google News returns a search feed in *relevance* order, and that ordering is
 * by far the best signal available — it is the only part of the pipeline that
 * actually understands the query. Sorting the feed purely by `pubDate` throws
 * it away: in a 70-item feed the newest story is usually a loose keyword match
 * near the bottom of the relevance ranking, which is how a jet-fuel supply
 * contract ends up on a Walmart merchandising panel.
 *
 * So relevance leads, a supplier-topicality bonus nudges genuinely on-topic
 * stories up, and recency is only a mild tiebreak between comparable items.
 */
export function scoreItem(
  title: string,
  index: number,
  feedLength: number,
  publishedAt: string,
  now: Date = new Date(),
): number {
  const relevance = 1 - index / Math.max(1, feedLength); // 1 = top of feed

  const ageDays = ageInDays(publishedAt, now);
  const freshness = Math.max(0, Math.min(1, 1 - ageDays / FRESHNESS_WINDOW_DAYS));

  // The freshness weight is deliberately below 0.5: recency should settle ties
  // between comparably-ranked stories, but must never drag an item from the
  // bottom half of the relevance ordering onto the panel just for being new.
  return relevance * 1 + freshness * FRESHNESS_WEIGHT;
}

/** Age of a story in days; `Infinity` for an unparseable date. */
function ageInDays(publishedAt: string, now: Date): number {
  const then = new Date(publishedAt).getTime();
  if (Number.isNaN(then)) return Infinity;
  return (now.getTime() - then) / 86_400_000;
}

const STOPWORDS = new Set([
  "a","an","and","the","to","of","for","in","on","at","as","is","it","its","with","from","by","into",
  "ahead","here","heres","look","new","now","this","that","what","why","how","up","out","more","than",
]);

/** Significant lowercase words in a headline, for near-duplicate comparison. */
export function titleTokens(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w)),
  );
}

/**
 * True when two headlines are the same story told twice. Google News clusters
 * imperfectly, so a wire story ("Walmart launches $120 membership bundle with
 * Sam's Club") comes back once from Reuters, once from CNBC and once from a
 * local affiliate — which would fill all three slots with one piece of news.
 *
 * Containment rather than Jaccard: a short rewrite of a longer headline shares
 * most of its own words even when the union is large.
 */
export function isNearDuplicate(a: string, b: string, threshold = 0.5): boolean {
  const ta = titleTokens(a);
  const tb = titleTokens(b);
  if (ta.size === 0 || tb.size === 0) return false;
  let shared = 0;
  for (const w of ta) if (tb.has(w)) shared += 1;
  return shared / Math.min(ta.size, tb.size) >= threshold;
}

/**
 * Parse a Google News RSS document into clean, filtered, deduplicated items.
 *
 * `mustMention` is the retailer gate — a headline that never names the retailer
 * is dropped no matter how well it ranks. Omit it to keep every item (used by
 * the unit tests for the parsing layer on its own).
 */
export function parseGoogleNewsRss(
  xml: string,
  now: Date = new Date(),
  mustMention?: RegExp,
  maxAgeDays: number = DEFAULT_MAX_AGE_DAYS,
): NewsItem[] {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", textNodeName: "#text" });
  const doc = parser.parse(xml);
  const rawItems: RawItem[] = doc?.rss?.channel?.item ? [].concat(doc.rss.channel.item) : [];

  const seen = new Set<string>();
  // Scores are kept alongside the items rather than on them, so NewsItem stays
  // exactly what the component renders.
  const scored: Array<{ item: NewsItem; score: number }> = [];
  const feedLength = rawItems.length;
  let index = -1;

  for (const raw of rawItems) {
    index += 1;
    const sourceName =
      typeof raw.source === "string" ? raw.source : raw.source && typeof raw.source === "object" ? raw.source["#text"] || "" : "";
    let title = stripHtml(String(raw.title || ""));
    // Google News appends " - Source" to titles; drop it when it matches the source.
    if (sourceName && title.endsWith(` - ${sourceName}`)) title = title.slice(0, -(sourceName.length + 3)).trim();
    else title = title.replace(/\s-\s[^-]{2,40}$/, "").trim();

    const link = String(raw.link || "").trim();
    if (!title || !link) continue;
    if (mustMention && !mustMention.test(title)) continue;
    if (!TRADE_SIGNAL.test(title)) continue;
    if (EXCLUDE.test(title)) continue;
    if (CONSUMER_NOISE.test(title)) continue;
    if (sourceName && CONSUMER_SOURCES.test(sourceName)) continue;

    const key = title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(key)) continue;
    seen.add(key);

    const publishedAt = raw.pubDate ? new Date(raw.pubDate).toISOString() : new Date(0).toISOString();
    if (ageInDays(publishedAt, now) > maxAgeDays) continue;
    const summary = summaryFromDescription(String(raw.description || ""), title);

    scored.push({
      item: {
        title,
        link,
        summary: truncate(summary),
        source: sourceName.toUpperCase(),
        publishedAt,
        relative: relativeTime(publishedAt, now),
      },
      score: scoreItem(title, index, feedLength, publishedAt, now),
    });
  }

  scored.sort(
    (a, b) => b.score - a.score || new Date(b.item.publishedAt).getTime() - new Date(a.item.publishedAt).getTime(),
  );

  // Collapse wire-story clusters after ranking, so the best-scoring telling of
  // a story is the one that survives.
  const picked: NewsItem[] = [];
  for (const { item } of scored) {
    if (picked.some((p) => isNearDuplicate(p.title, item.title))) continue;
    picked.push(item);
    if (picked.length === MAX_ITEMS) break;
  }

  return picked;
}

async function fetchFeed(key: NewsFeed["key"]): Promise<NewsFeed> {
  const { label, query, mustMention, maxAgeDays } = FEEDS[key];

  // Offline development / tests: NEWS_FIXTURE_DIR=content/news-fixtures reads
  // <dir>/<key>.xml instead of calling Google News.
  if (process.env.NEWS_FIXTURE_DIR) {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const xml = await readFile(join(process.cwd(), process.env.NEWS_FIXTURE_DIR, `${key}.xml`), "utf8");
    return {
      key,
      label,
      items: parseGoogleNewsRss(xml, new Date(), mustMention, maxAgeDays),
      allUrl: googleNewsSearchUrl(query),
    };
  }

  const url = googleNewsRssUrl(query);
  const res = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS },
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; InsightMG-NewsBot/1.0; +https://insight-mg.com)",
      accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    },
  });
  if (!res.ok) {
    // Throwing here keeps the previously cached response alive (ISR data cache).
    throw new Error(`Google News RSS responded ${res.status} for ${key}`);
  }
  const xml = await res.text();
  const items = parseGoogleNewsRss(xml, new Date(), mustMention, maxAgeDays);
  if (items.length === 0) throw new Error(`Google News RSS returned no usable items for ${key}`);
  return { key, label, items, allUrl: googleNewsSearchUrl(query) };
}

/**
 * Returns both feeds. A feed that cannot be loaded (and has never been cached)
 * comes back with an empty `items` array — the panel renders a fallback line.
 */
export async function getNewsFeeds(): Promise<NewsFeed[]> {
  const keys: NewsFeed["key"][] = ["walmart", "sams"];
  return Promise.all(
    keys.map(async (key) => {
      try {
        return await fetchFeed(key);
      } catch (err) {
        console.error(`[news] ${key}:`, err instanceof Error ? err.message : err);
        return { key, label: FEEDS[key].label, items: [], allUrl: googleNewsSearchUrl(FEEDS[key].query) };
      }
    }),
  );
}
