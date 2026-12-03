import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

/**
 * Articles live in /content/articles/*.md so new ones can be added without
 * touching components. Frontmatter:
 *
 *   title:        "How a Walmart Line Review Actually Works"   (H1 and card title)
 *   slug:         "how-a-walmart-line-review-works"             (URL; must match seo-pages.json)
 *   category:     "LINE REVIEWS"                                (mono label on cards)
 *   summary:      "..."                                         (card text on /insights)
 *   readMinutes:  6                                             (optional; computed at ~200 wpm if omitted)
 *   order:        1                                             (position in the /insights grid)
 *
 * The body is Markdown. No author, no dates (client decision).
 */
export type Article = {
  slug: string;
  path: string;
  title: string;
  category: string;
  summary: string;
  readMinutes: number;
  order: number;
  /** Rendered HTML body. */
  html: string;
};

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

function readMinutesFor(markdown: string): number {
  const words = markdown.replace(/[#>*_`\-\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

let cache: Article[] | null = null;

export function getAllArticles(): Article[] {
  if (cache) return cache;
  if (!fs.existsSync(ARTICLES_DIR)) return [];

  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".md"));
  const articles = files.map((file) => {
    const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
    const { data, content } = matter(raw);
    const slug = String(data.slug || file.replace(/\.md$/, ""));
    const html = marked.parse(content, { async: false }) as string;
    return {
      slug,
      path: `/${slug}`,
      title: String(data.title || slug),
      category: String(data.category || "INSIGHTS"),
      summary: String(data.summary || ""),
      readMinutes: Number(data.readMinutes) || readMinutesFor(content),
      order: Number(data.order) || 999,
      html,
    } satisfies Article;
  });

  articles.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  // Cache in production builds only, so edits show up immediately in `next dev`.
  if (process.env.NODE_ENV === "production") cache = articles;
  return articles;
}

export function getArticle(slug: string): Article | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}
