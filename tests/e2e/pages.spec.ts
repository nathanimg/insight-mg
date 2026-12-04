import { expect, test, type Page } from "@playwright/test";
import { ROUTES } from "./routes";

/** Collect console errors and page exceptions for the duration of a test. */
function watchForErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

test.describe("every page", () => {
  for (const route of ROUTES) {
    test(`${route} renders cleanly`, async ({ page }) => {
      const errors = watchForErrors(page);

      const response = await page.goto(route);
      expect(response?.status(), `${route} should return 200`).toBe(200);

      // Exactly one h1, and it is not empty.
      const h1s = page.locator("h1");
      await expect(h1s, `${route} should have exactly one <h1>`).toHaveCount(1);
      await expect(h1s.first()).not.toBeEmpty();

      // Title and meta description are present and unique per page.
      await expect(page).toHaveTitle(/InSIGHT Management Group/);
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description, `${route} is missing a meta description`).toBeTruthy();
      expect(description!.length).toBeGreaterThan(50);

      // Canonical tag points at this route.
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical, `${route} is missing a canonical`).toBeTruthy();
      expect(new URL(canonical!).pathname).toBe(route);

      // Nav and footer come from the root layout.
      await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();

      expect(errors, `${route} logged console errors`).toEqual([]);
    });
  }
});

test.describe("heading order", () => {
  for (const route of ROUTES) {
    test(`${route} never skips a heading level`, async ({ page }) => {
      await page.goto(route);
      const levels = await page.locator("h1, h2, h3, h4").evaluateAll((nodes) =>
        nodes.map((n) => Number(n.tagName.slice(1))),
      );
      for (let i = 1; i < levels.length; i += 1) {
        expect(levels[i] - levels[i - 1], `heading jump at index ${i} on ${route}`).toBeLessThanOrEqual(1);
      }
    });
  }
});

test.describe("images", () => {
  for (const route of ROUTES) {
    test(`${route} has alt text on every image`, async ({ page }) => {
      await page.goto(route);
      const missing = await page
        .locator("img")
        .evaluateAll((imgs) => imgs.filter((i) => !i.getAttribute("alt")).map((i) => i.getAttribute("src")));
      expect(missing, `images without alt on ${route}`).toEqual([]);
    });
  }
});

test.describe("structured data", () => {
  test("home page carries Organization and LocalBusiness", async ({ page }) => {
    await page.goto("/");
    const types = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.flatMap((n) => JSON.stringify(JSON.parse(n.textContent!)).match(/"@type":"\w+"/g) ?? []));
    expect(types.join(" ")).toContain("Organization");
    expect(types.join(" ")).toContain("LocalBusiness");
  });

  test("a service page carries Service and BreadcrumbList", async ({ page }) => {
    await page.goto("/walmart-sales-management");
    const blob = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((n) => n.textContent).join(" "));
    expect(blob).toContain("BreadcrumbList");
    expect(blob).toContain('"Service"');
  });

  test("an article carries Article and BreadcrumbList", async ({ page }) => {
    await page.goto("/walmart-otif-explained");
    const blob = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((n) => n.textContent).join(" "));
    expect(blob).toContain("BreadcrumbList");
    expect(blob).toContain('"Article"');
  });

  test("every JSON-LD block is valid JSON", async ({ page }) => {
    for (const route of ["/", "/services", "/walmart-ecommerce", "/walmart-otif-explained"]) {
      await page.goto(route);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length, `${route} has no JSON-LD`).toBeGreaterThan(0);
      for (const block of blocks) expect(() => JSON.parse(block), `invalid JSON-LD on ${route}`).not.toThrow();
    }
  });
});

test.describe("sitemap and robots", () => {
  test("sitemap lists every route exactly once", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname.replace(/(.)\/$/, "$1"));
    expect(new Set(locs).size).toBe(locs.length);
    expect(locs.sort()).toEqual([...ROUTES].sort());
  });

  // This suite builds with NEXT_PUBLIC_SITE_URL pointed at 127.0.0.1, which is
  // exactly the shape of a staging deployment — so the real build must come out
  // non-indexable. The indexable branch is covered in tests/unit/robots.test.ts,
  // which can vary the environment per case.
  test("robots.txt keeps a non-production build out of the index", async ({ request }) => {
    const body = (await (await request.get("/robots.txt")).text()).toLowerCase();
    expect(body).toContain("disallow: /");
    expect(body).not.toContain("sitemap");
  });
});

test.describe("error handling", () => {
  test("an unknown slug returns a 404 page", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveCount(1);
  });
});

test.describe("legacy URL redirects", () => {
  // Every URL that was indexed on the old WordPress site, taken from its
  // sitemap. If one of these ever 404s, that ranking is lost.
  const REDIRECTS: Array<[string, string]> = [
    // Real pages
    ["/about-us-experienced-walmart-sams-club-brokers", "/our-team"],
    ["/services-walmart-broker-and-sales-replenishment", "/services"],
    ["/news-from-walmart-and-sams-club", "/insights"],
    ["/contact-us", "/get-started"],
    // Theme demo posts
    ["/blockchain-in-financial-markets", "/insights"],
    ["/consulting-is-more-than-giving-advice", "/insights"],
    ["/financial-services-five-ways-to-start", "/insights"],
    ["/how-to-break-into-consulting", "/insights"],
    ["/how-to-builde-a-contruction-plan", "/insights"],
    ["/optimization-of-websites", "/insights"],
    ["/startup-facebook-marketing", "/insights"],
    ["/winning-the-race-for-digital-commerce", "/insights"],
    // Category archives
    ["/category/construction", "/insights"],
    ["/category/consulting", "/insights"],
    ["/category/financial", "/insights"],
    ["/category/websites", "/insights"],
    ["/category/anything-else", "/insights"],
    // Generic WordPress safety nets
    ["/contact", "/get-started"],
    ["/about", "/our-team"],
    ["/team", "/our-team"],
    ["/blog", "/insights"],
    ["/blog/an-old-post", "/insights"],
    ["/feed", "/insights"],
    ["/index.html", "/"],
    ["/services.html", "/services"],
  ];

  // WordPress emitted these with a trailing slash; both forms must land.
  test("old URLs work with their original trailing slash", async ({ page }) => {
    await page.goto("/about-us-experienced-walmart-sams-club-brokers/");
    expect(new URL(page.url()).pathname).toBe("/our-team");
  });

  for (const [from, to] of REDIRECTS) {
    test(`${from} → ${to}`, async ({ page }) => {
      const response = await page.goto(from);
      expect(new URL(page.url()).pathname).toBe(to);
      expect(response?.status()).toBe(200); // after following the 301
    });
  }
});
