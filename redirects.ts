/**
 * 301 redirects from the old WordPress site to the new pages.
 *
 * Built 2026-12-02 from the live old site's AIOSEO sitemap index
 * (https://insight-mg.com/sitemap.xml → post-, page- and category-sitemap.xml),
 * which listed 17 indexed URLs. Every one of them is mapped below.
 *
 * Only four were genuine InSIGHT pages. The rest were leftover agency-theme
 * demo content (blockchain, construction plans, Facebook marketing, and the
 * category archives that went with them) — none of it has an equivalent on the
 * new site, so it points at /insights, which is the closest thing to the old
 * blog. Sending a dozen unrelated URLs to the homepage instead risks Google
 * treating them as soft 404s.
 *
 * Matching notes:
 *   - Paths match without the trailing slash; `/old-page/` and `/old-page`
 *     both match because `trailingSlash: false` normalises them.
 *   - `:slug*` captures the rest of a path.
 *   - Keep `statusCode: 301` so search engines transfer the ranking.
 *
 * STILL WORTH DOING BEFORE LAUNCH: check Google Search Console → Indexing →
 * Pages for any indexed URL that never appeared in the sitemap (old campaign
 * landing pages, attachment URLs, paginated archives) and add it here.
 */
export const redirects: Array<{ source: string; destination: string; statusCode: 301 }> = [
  // ---- Real pages from the old site (confirmed live, 200, December 2026) ----
  { source: "/about-us-experienced-walmart-sams-club-brokers", destination: "/our-team", statusCode: 301 },
  { source: "/services-walmart-broker-and-sales-replenishment", destination: "/services", statusCode: 301 },
  { source: "/news-from-walmart-and-sams-club", destination: "/insights", statusCode: 301 },
  { source: "/contact-us", destination: "/get-started", statusCode: 301 },

  // ---- Leftover theme demo posts (no equivalent; nearest hub is /insights) ----
  { source: "/blockchain-in-financial-markets", destination: "/insights", statusCode: 301 },
  { source: "/consulting-is-more-than-giving-advice", destination: "/insights", statusCode: 301 },
  { source: "/financial-services-five-ways-to-start", destination: "/insights", statusCode: 301 },
  { source: "/how-to-break-into-consulting", destination: "/insights", statusCode: 301 },
  { source: "/how-to-builde-a-contruction-plan", destination: "/insights", statusCode: 301 },
  { source: "/optimization-of-websites", destination: "/insights", statusCode: 301 },
  { source: "/startup-facebook-marketing", destination: "/insights", statusCode: 301 },
  { source: "/winning-the-race-for-digital-commerce", destination: "/insights", statusCode: 301 },

  // ---- Old category archives ----
  { source: "/category/construction", destination: "/insights", statusCode: 301 },
  { source: "/category/consulting", destination: "/insights", statusCode: 301 },
  { source: "/category/financial", destination: "/insights", statusCode: 301 },
  { source: "/category/websites", destination: "/insights", statusCode: 301 },
  { source: "/category/:slug*", destination: "/insights", statusCode: 301 },

  // ---- WordPress paths that should never 404, even if never indexed ----
  { source: "/index.php", destination: "/", statusCode: 301 },
  { source: "/home", destination: "/", statusCode: 301 },
  { source: "/feed", destination: "/insights", statusCode: 301 },
  { source: "/sitemap.rss", destination: "/sitemap.xml", statusCode: 301 },
  { source: "/post-sitemap.xml", destination: "/sitemap.xml", statusCode: 301 },
  { source: "/page-sitemap.xml", destination: "/sitemap.xml", statusCode: 301 },
  { source: "/category-sitemap.xml", destination: "/sitemap.xml", statusCode: 301 },
  { source: "/blog", destination: "/insights", statusCode: 301 },
  { source: "/blog/:slug*", destination: "/insights", statusCode: 301 },
  { source: "/contact", destination: "/get-started", statusCode: 301 },
  { source: "/about", destination: "/our-team", statusCode: 301 },
  { source: "/about-us", destination: "/our-team", statusCode: 301 },
  { source: "/team", destination: "/our-team", statusCode: 301 },
  { source: "/our-process", destination: "/services", statusCode: 301 },

  // ---- Reference-site .html URLs (in case the preview was ever shared) ----
  { source: "/index.html", destination: "/", statusCode: 301 },
  { source: "/:page.html", destination: "/:page", statusCode: 301 },
];
