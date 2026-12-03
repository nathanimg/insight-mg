import { describe, expect, it } from "vitest";
import { getAllArticles, getArticle } from "@/lib/articles";
import { allSeoPaths } from "@/lib/seo";

const articles = getAllArticles();

describe("getAllArticles", () => {
  it("loads every markdown file in content/articles", () => {
    expect(articles.length).toBe(6);
  });

  it("gives every article the fields the templates read", () => {
    for (const a of articles) {
      expect(a.slug, "slug").toMatch(/^[a-z0-9-]+$/);
      expect(a.path).toBe(`/${a.slug}`);
      expect(a.title.length, `title for ${a.slug}`).toBeGreaterThan(0);
      expect(a.category.length, `category for ${a.slug}`).toBeGreaterThan(0);
      expect(a.summary.length, `summary for ${a.slug}`).toBeGreaterThan(0);
      expect(a.html, `html for ${a.slug}`).toContain("<");
    }
  });

  it("computes a sensible read time for every article", () => {
    for (const a of articles) {
      expect(a.readMinutes, `readMinutes for ${a.slug}`).toBeGreaterThanOrEqual(1);
      expect(a.readMinutes, `readMinutes for ${a.slug}`).toBeLessThan(60);
    }
  });

  it("has no duplicate slugs", () => {
    const slugs = articles.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("returns articles in frontmatter order", () => {
    const orders = articles.map((a) => a.order);
    expect([...orders]).toEqual([...orders].sort((x, y) => x - y));
  });

  it("starts body sub-headings at h2, leaving h1 to the page template", () => {
    for (const a of articles) {
      expect(a.html, `${a.slug} should not contain an <h1>`).not.toMatch(/<h1[\s>]/);
    }
  });
});

describe("getArticle", () => {
  it("finds an article by slug", () => {
    expect(getArticle("walmart-otif-explained")?.title).toBe("OTIF Explained, and How to Stop Paying for It");
  });

  it("returns undefined for an unknown slug", () => {
    expect(getArticle("no-such-article")).toBeUndefined();
  });
});

describe("articles ↔ SEO wiring", () => {
  it("has an seo-pages.json entry for every article", () => {
    const seoPaths = new Set(allSeoPaths());
    for (const a of articles) {
      expect(seoPaths.has(a.path), `${a.path} is missing from lib/seo-pages.json`).toBe(true);
    }
  });
});
