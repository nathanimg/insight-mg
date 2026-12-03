import { describe, expect, it } from "vitest";
import {
  isNearDuplicate,
  parseGoogleNewsRss,
  relativeTime,
  scoreItem,
  stripHtml,
  summaryFromDescription,
  titleTokens,
  truncate,
} from "@/lib/news";

const NOW = new Date("2026-12-02T12:00:00Z");

/** Build a Google-News-shaped RSS document from a list of headlines. */
function rss(items: Array<{ title: string; daysAgo?: number; source?: string; description?: string; link?: string }>) {
  const body = items
    .map((it, i) => {
      const pub = new Date(NOW.getTime() - (it.daysAgo ?? 1) * 86_400_000).toUTCString();
      const source = it.source ?? "Trade Weekly";
      return `<item>
        <title>${it.title} - ${source}</title>
        <link>${it.link ?? `https://news.google.com/story-${i}`}</link>
        <pubDate>${pub}</pubDate>
        <description>${it.description ?? ""}</description>
        <source url="https://example.com">${source}</source>
      </item>`;
    })
    .join("");
  return `<?xml version="1.0"?><rss version="2.0"><channel>${body}</channel></rss>`;
}

const WALMART = /\bwal-?mart\b/i;

describe("stripHtml", () => {
  it("removes tags and decodes named and numeric entities", () => {
    expect(stripHtml("<b>Walmart</b> &amp; Sam&#8217;s Club")).toBe("Walmart & Sam’s Club");
  });

  it("collapses whitespace", () => {
    expect(stripHtml("a   <br/>  b")).toBe("a b");
  });
});

describe("truncate", () => {
  it("leaves short text alone", () => {
    expect(truncate("short", 150)).toBe("short");
  });

  it("cuts on a word boundary and appends an ellipsis", () => {
    const out = truncate("a".repeat(50) + " " + "b".repeat(200), 100);
    expect(out.endsWith("…")).toBe(true);
    expect(out.length).toBeLessThanOrEqual(101);
  });

  it("strips a trailing separator before the ellipsis", () => {
    expect(truncate("Walmart buyers discuss tips, and more detail here", 30)).not.toContain(",…");
  });
});

describe("relativeTime", () => {
  const cases: Array<[number, string]> = [
    [0.5, "JUST NOW"],
    [3, "3 HOURS AGO"],
    [1 * 24, "1 DAY AGO"],
    [3 * 24, "3 DAYS AGO"],
    [10 * 24, "1 WEEK AGO"],
    [60 * 24, "2 MONTHS AGO"],
  ];

  it.each(cases)("renders %i hours ago as %s", (hours, expected) => {
    const iso = new Date(NOW.getTime() - hours * 3_600_000).toISOString();
    expect(relativeTime(iso, NOW)).toBe(expected);
  });

  it("returns an empty string for an unparseable date", () => {
    expect(relativeTime("not-a-date", NOW)).toBe("");
  });

  it("never reports a future story as negative", () => {
    const future = new Date(NOW.getTime() + 86_400_000).toISOString();
    expect(relativeTime(future, NOW)).toBe("JUST NOW");
  });
});

describe("summaryFromDescription", () => {
  it("builds an 'Also covered by' line from a cluster", () => {
    const html =
      '<ol><li><a href="#">Other outlet headline</a><font>Retail Dive</font></li></ol>';
    expect(summaryFromDescription(html, "Original headline")).toContain("Also covered by Retail Dive");
  });

  it("returns empty when the only link repeats the title", () => {
    expect(summaryFromDescription('<a href="#">Same headline</a>', "Same headline")).toBe("");
  });
});

describe("titleTokens / isNearDuplicate", () => {
  it("drops stopwords and short words", () => {
    const tokens = titleTokens("Walmart launches a new bundle for the holidays");
    expect(tokens.has("walmart")).toBe(true);
    expect(tokens.has("the")).toBe(false);
    expect(tokens.has("a")).toBe(false);
  });

  it("treats the same wire story from two outlets as a duplicate", () => {
    const a = "Walmart launches joint membership with Sam's Club as it leans into delivery";
    const b = "Walmart launches $120 membership bundle with Sam's Club ahead of holidays";
    expect(isNearDuplicate(a, b)).toBe(true);
  });

  it("keeps genuinely different stories apart", () => {
    const a = "Walmart buyers discuss tips for supplier success";
    const b = "Sam's Club opens new distribution center in Georgia";
    expect(isNearDuplicate(a, b)).toBe(false);
  });

  it("is not fooled by an empty headline", () => {
    expect(isNearDuplicate("", "Walmart supplier news")).toBe(false);
  });
});

describe("scoreItem", () => {
  it("ranks the top of the feed above the bottom, all else equal", () => {
    const iso = new Date(NOW.getTime() - 86_400_000).toISOString();
    expect(scoreItem("Walmart supplier news", 0, 50, iso, NOW)).toBeGreaterThan(
      scoreItem("Walmart supplier news", 49, 50, iso, NOW),
    );
  });

  it("prefers the fresher of two equally-ranked stories", () => {
    const fresh = new Date(NOW.getTime() - 86_400_000).toISOString();
    const stale = new Date(NOW.getTime() - 100 * 86_400_000).toISOString();
    expect(scoreItem("Walmart supplier news", 5, 50, fresh, NOW)).toBeGreaterThan(
      scoreItem("Walmart supplier news", 5, 50, stale, NOW),
    );
  });

  it("does not blow up on an unparseable date", () => {
    expect(Number.isFinite(scoreItem("Walmart news", 0, 10, "nonsense", NOW))).toBe(true);
  });
});

describe("parseGoogleNewsRss", () => {
  it("strips the ' - Source' suffix Google appends to titles", () => {
    const xml = rss([{ title: "Walmart buyers discuss supplier success", source: "Talk Business" }]);
    const [item] = parseGoogleNewsRss(xml, NOW, WALMART);
    expect(item.title).toBe("Walmart buyers discuss supplier success");
    expect(item.source).toBe("TALK BUSINESS");
  });

  it("drops headlines that never name the retailer", () => {
    // The regression that put a jet-fuel contract on the Walmart panel: Google
    // ORs the query terms, so "supplier" alone matches.
    const xml = rss([
      { title: "Air Niugini appoints OK Tedi as new jet fuel supplier" },
      { title: "Walmart names new merchandising leadership" },
    ]);
    const titles = parseGoogleNewsRss(xml, NOW, WALMART).map((i) => i.title);
    expect(titles).toEqual(["Walmart names new merchandising leadership"]);
  });

  it("drops consumer shopping content in favour of trade coverage", () => {
    const xml = rss([
      { title: "10 Popular Walmart Bakery Items, Tried And Ranked" },
      { title: "9 Of The Best Walmart Deals To Shop This December" },
      { title: "Walmart expands Retail Link access for suppliers" },
    ]);
    const titles = parseGoogleNewsRss(xml, NOW, WALMART).map((i) => i.title);
    expect(titles).toEqual(["Walmart expands Retail Link access for suppliers"]);
  });

  it("drops stock, deal and crime stories", () => {
    const xml = rss([
      { title: "Walmart shares rise on analyst rating upgrade" },
      { title: "Police arrest man at Walmart parking lot" },
      { title: "Walmart adds suppliers to its Open Call roster" },
    ]);
    const titles = parseGoogleNewsRss(xml, NOW, WALMART).map((i) => i.title);
    expect(titles).toEqual(["Walmart adds suppliers to its Open Call roster"]);
  });

  it("ignores food blogs even when the headline looks like trade news", () => {
    const xml = rss([
      { title: "Walmart supplier brands you should know", source: "Mashed" },
      { title: "Walmart supplier summit draws record attendance", source: "Retail Dive" },
    ]);
    const titles = parseGoogleNewsRss(xml, NOW, WALMART).map((i) => i.title);
    expect(titles).toEqual(["Walmart supplier summit draws record attendance"]);
  });

  it("enforces the age cap", () => {
    const xml = rss([
      { title: "Walmart opens new distribution center", daysAgo: 400 },
      { title: "Walmart appoints new sourcing lead", daysAgo: 5 },
    ]);
    const titles = parseGoogleNewsRss(xml, NOW, WALMART, 120).map((i) => i.title);
    expect(titles).toEqual(["Walmart appoints new sourcing lead"]);
  });

  it("honours a longer per-feed age cap when one is given", () => {
    const xml = rss([{ title: "Walmart opens new distribution center", daysAgo: 200 }]);
    expect(parseGoogleNewsRss(xml, NOW, WALMART, 300)).toHaveLength(1);
    expect(parseGoogleNewsRss(xml, NOW, WALMART, 120)).toHaveLength(0);
  });

  it("collapses a wire-story cluster to one card", () => {
    const xml = rss([
      { title: "Walmart launches joint membership with Sam's Club as it leans into delivery", source: "CNBC" },
      { title: "Walmart launches $120 membership bundle with Sam's Club ahead of holidays", source: "Reuters" },
      { title: "Walmart launches $120 membership combining Walmart+ and Sam's Club", source: "WSAW" },
      { title: "Walmart appoints new sourcing lead for packaging", source: "Retail Dive" },
    ]);
    const titles = parseGoogleNewsRss(xml, NOW, WALMART).map((i) => i.title);
    expect(titles).toHaveLength(2);
    expect(titles[1]).toContain("sourcing lead");
  });

  it("does not let a bottom-ranked story win on recency alone", () => {
    // The original bug: a pure pubDate sort surfaced whatever was newest,
    // regardless of where it ranked in Google's relevance ordering — so the
    // loosest keyword match in a 70-item feed took the top card.
    // Fillers are worded distinctly so near-duplicate collapsing does not thin
    // the feed and let the bottom story through by elimination.
    const FILLERS = [
      "Retail Link adds a packaging compliance dashboard for Walmart vendors",
      "Assortment planning shifts again as Walmart merchants rework categories",
      "Freight costs climb for brands shipping into Walmart distribution",
      "Private brand sourcing expands across Walmart grocery",
      "Marketplace sellers report stronger Walmart fulfillment metrics",
      "Automation arrives at a second Walmart warehouse in Texas",
      "Category reviews at Walmart move to a quarterly cadence",
      "Import tariffs reshape how Walmart brands plan inventory",
      "A Walmart distribution center in Georgia begins hiring",
      "Merchandising leadership changes announced at Walmart",
    ];
    const xml = rss([
      { title: "Walmart buyers discuss tips for supplier success", daysAgo: 10 },
      ...FILLERS.map((title) => ({ title, daysAgo: 10 })),
      { title: "Walmart loosely related supplier mention at the bottom", daysAgo: 0 },
    ]);
    const titles = parseGoogleNewsRss(xml, NOW, WALMART).map((i) => i.title);
    expect(titles[0]).toBe("Walmart buyers discuss tips for supplier success");
    expect(titles).not.toContain("Walmart loosely related supplier mention at the bottom");
  });

  it("still lets a fresher story outrank a marginally better-ranked stale one", () => {
    // Index 1 of a 30-item feed is a ~3% relevance gap, which three months of
    // staleness should comfortably outweigh.
    const xml = rss([
      { title: "Walmart supplier guidance published back in the summer", daysAgo: 90 },
      { title: "Walmart appoints a new sourcing lead today", daysAgo: 0 },
      ...Array.from({ length: 28 }, (_, i) => ({
        title: `Unrelated trade note ${i} mentioning Walmart brands in passing`,
        daysAgo: 60,
      })),
    ]);
    const [first] = parseGoogleNewsRss(xml, NOW, WALMART);
    expect(first.title).toBe("Walmart appoints a new sourcing lead today");
  });

  it("returns at most three items", () => {
    const xml = rss(
      Array.from({ length: 20 }, (_, i) => ({ title: `Walmart supplier story number ${i} distinct topic ${i}` })),
    );
    expect(parseGoogleNewsRss(xml, NOW, WALMART).length).toBeLessThanOrEqual(3);
  });

  it("returns an empty array for a feed with no items", () => {
    expect(parseGoogleNewsRss(rss([]), NOW, WALMART)).toEqual([]);
  });

  it("does not throw on malformed XML", () => {
    expect(() => parseGoogleNewsRss("<rss><channel><item><title>oops", NOW, WALMART)).not.toThrow();
  });

  it("skips items with no link", () => {
    const xml = `<rss><channel><item><title>Walmart supplier news - X</title><pubDate>${NOW.toUTCString()}</pubDate></item></channel></rss>`;
    expect(parseGoogleNewsRss(xml, NOW, WALMART)).toEqual([]);
  });
});

describe("the shipped fixtures", () => {
  it("parse into renderable items", async () => {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    for (const [key, gate] of [
      ["walmart", WALMART],
      ["sams", /\bsam.?s club\b/i],
    ] as const) {
      const xml = await readFile(join(process.cwd(), "content/news-fixtures", `${key}.xml`), "utf8");
      // Fixtures are dated; parse relative to their own era with a wide cap.
      const items = parseGoogleNewsRss(xml, new Date("2026-11-05T00:00:00Z"), gate, 3650);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(item.title).not.toBe("");
        expect(item.link).toMatch(/^https?:\/\//);
      }
    }
  });
});
