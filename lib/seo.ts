import type { Metadata } from "next";
import seoPages from "./seo-pages.json";
import { SITE, SITE_URL } from "./site";

/**
 * Page → [title, description] map. Titles and descriptions are the client's
 * approved copy from the design handoff (seo-pages.json). Keys are the
 * reference filenames; `metaFor()` accepts the clean route path.
 */
type MetaMap = Record<string, [string, string]>;
const META = seoPages.meta as unknown as MetaMap;

/** "/walmart-ecommerce" → "walmart-ecommerce.html", "/" → "index.html" */
function keyFor(path: string): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean === "" ? "index.html" : `${clean}.html`;
}

export function titleFor(path: string): string {
  const entry = META[keyFor(path)];
  if (!entry) throw new Error(`No SEO entry for path "${path}" in lib/seo-pages.json`);
  return entry[0];
}

export function descriptionFor(path: string): string {
  const entry = META[keyFor(path)];
  if (!entry) throw new Error(`No SEO entry for path "${path}" in lib/seo-pages.json`);
  return entry[1];
}

/** All routes that have SEO entries (used by the sitemap). */
export function allSeoPaths(): string[] {
  return Object.keys(META).map((k) => (k === "index.html" ? "/" : `/${k.replace(/\.html$/, "")}`));
}

/**
 * Build the full Metadata object for a page: title (with suffix), description,
 * canonical URL, Open Graph and Twitter cards. The OG image falls back to the
 * generated app/opengraph-image.tsx.
 */
export function metaFor(path: string, overrides: Partial<Metadata> = {}): Metadata {
  const title = titleFor(path);
  const description = descriptionFor(path);
  const canonical = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  const ogType = overrides.openGraph && "type" in overrides.openGraph ? overrides.openGraph.type : "website";

  return {
    // `absolute` because the root page shares the root layout's segment, where
    // the layout's title template does not apply.
    title: { absolute: `${title}${SITE.titleSuffix}` },
    description,
    alternates: { canonical },
    openGraph: {
      type: ogType as "website" | "article",
      siteName: SITE.name,
      locale: "en_US",
      url: canonical,
      title: `${title}${SITE.titleSuffix}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title}${SITE.titleSuffix}`,
      description,
    },
    ...overrides,
  };
}
