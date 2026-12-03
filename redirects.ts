/**
 * 301 redirects from the old WordPress site to the new pages.
 *
 * REQUIRED BEFORE LAUNCH. Existing Google rankings and backlinks point at the
 * old URLs; every one of them must land on its closest new page.
 *
 * How to build this list (10 minutes):
 *   1. Open https://insight-mg.com/sitemap.xml (or /wp-sitemap.xml, or
 *      /sitemap_index.xml — Yoast/RankMath name it differently).
 *   2. Copy every URL. Also check Google Search Console → Pages, if available,
 *      for any indexed URL not in the sitemap.
 *   3. Add one entry per old path below. Map each to the closest new page;
 *      anything with no equivalent goes to "/".
 *
 * Matching notes:
 *   - Paths are matched without the trailing slash; `/old-page/` and
 *     `/old-page` both match because `trailingSlash: false` normalises them.
 *   - `:slug*` captures the rest of a path (useful for /blog/* → /insights).
 *   - Keep `statusCode: 301` so search engines transfer the ranking.
 */
export const redirects: Array<{ source: string; destination: string; statusCode: 301 }> = [
  // Common WordPress paths that should never 404 on the new site:
  { source: "/index.php", destination: "/", statusCode: 301 },
  { source: "/home", destination: "/", statusCode: 301 },
  { source: "/feed", destination: "/insights", statusCode: 301 },
  { source: "/blog", destination: "/insights", statusCode: 301 },
  { source: "/blog/:slug*", destination: "/insights", statusCode: 301 },
  { source: "/contact", destination: "/get-started", statusCode: 301 },
  { source: "/contact-us", destination: "/get-started", statusCode: 301 },
  { source: "/about", destination: "/our-team", statusCode: 301 },
  { source: "/about-us", destination: "/our-team", statusCode: 301 },
  { source: "/team", destination: "/our-team", statusCode: 301 },
  { source: "/our-process", destination: "/services", statusCode: 301 },

  // Reference-site .html URLs (in case the preview was ever shared):
  { source: "/index.html", destination: "/", statusCode: 301 },
  { source: "/:page.html", destination: "/:page", statusCode: 301 },

  // ---- Add the real old URLs from the WordPress sitemap below ----
];
