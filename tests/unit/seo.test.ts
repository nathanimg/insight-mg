import { describe, expect, it } from "vitest";
import { allSeoPaths, descriptionFor, metaFor, titleFor } from "@/lib/seo";
import { SITE, SITE_URL } from "@/lib/site";
import { SERVICE_PAGES } from "@/lib/service-pages";
import { getAllArticles } from "@/lib/articles";

const paths = allSeoPaths();

describe("seo-pages.json coverage", () => {
  it("covers all 15 pages", () => {
    expect(paths).toHaveLength(15);
  });

  it("includes every static route", () => {
    for (const p of ["/", "/services", "/our-team", "/insights", "/get-started"]) {
      expect(paths, `${p} missing`).toContain(p);
    }
  });

  it("includes every service detail page", () => {
    for (const s of SERVICE_PAGES) {
      expect(paths, `/${s.slug} missing`).toContain(`/${s.slug}`);
    }
  });

  it("includes every article", () => {
    for (const a of getAllArticles()) {
      expect(paths, `${a.path} missing`).toContain(a.path);
    }
  });
});

describe("titles and descriptions", () => {
  it.each(paths)("%s has a usable title", (p) => {
    const title = titleFor(p);
    expect(title.length).toBeGreaterThan(0);
    // Google truncates around 60 chars before the suffix is appended.
    expect(title.length, `title too long: ${title}`).toBeLessThanOrEqual(75);
  });

  it.each(paths)("%s has a usable meta description", (p) => {
    const d = descriptionFor(p);
    expect(d.length, `description too short: ${p}`).toBeGreaterThanOrEqual(50);
    expect(d.length, `description too long: ${p}`).toBeLessThanOrEqual(200);
  });

  it("has no duplicate titles", () => {
    const titles = paths.map(titleFor);
    expect(new Set(titles).size, "duplicate <title> hurts ranking").toBe(titles.length);
  });

  it("has no duplicate descriptions", () => {
    const descriptions = paths.map(descriptionFor);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it("throws a clear error for a route with no entry", () => {
    expect(() => titleFor("/not-a-real-route")).toThrow(/No SEO entry/);
  });
});

describe("metaFor", () => {
  it("appends the site suffix to the title", () => {
    const meta = metaFor("/services");
    expect(meta.title).toEqual({ absolute: `Walmart Broker Services${SITE.titleSuffix}` });
  });

  it("builds an absolute canonical URL", () => {
    expect(metaFor("/services").alternates?.canonical).toBe(`${SITE_URL}/services`);
  });

  it("gives the home page a trailing-slash canonical", () => {
    expect(metaFor("/").alternates?.canonical).toBe(`${SITE_URL}/`);
  });

  it("defaults Open Graph to website and allows an article override", () => {
    expect(metaFor("/services").openGraph).toMatchObject({ type: "website" });
    const article = metaFor("/walmart-otif-explained", { openGraph: { type: "article" } });
    expect(article.openGraph).toMatchObject({ type: "article" });
  });

  it("carries the description into Open Graph and Twitter", () => {
    const meta = metaFor("/our-team");
    const description = descriptionFor("/our-team");
    expect(meta.openGraph).toMatchObject({ description });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", description });
  });

  it.each(paths)("%s produces a complete metadata object", (p) => {
    const meta = metaFor(p);
    expect(meta.description).toBeTruthy();
    expect(meta.alternates?.canonical).toMatch(/^https?:\/\//);
  });
});
