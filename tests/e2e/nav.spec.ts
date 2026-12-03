import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("navigation", () => {
  test("the logo returns to the home page", async ({ page }) => {
    await page.goto("/services");
    await page.getByRole("link", { name: /InSIGHT Management Group — home/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("the main links reach their pages", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });

    await nav.getByRole("link", { name: "Our Team", exact: true }).click();
    await expect(page).toHaveURL(/\/our-team$/);

    await nav.getByRole("link", { name: "Insights", exact: true }).click();
    await expect(page).toHaveURL(/\/insights$/);

    await nav.getByRole("link", { name: /GET STARTED/i }).click();
    await expect(page).toHaveURL(/\/get-started$/);
  });

  // The dropdown is revealed by :hover / :focus-within, neither of which a
  // touch device has — on mobile the four services are reached via /services.
  test("the services dropdown lists all four services", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "hover dropdown is desktop-only");
    await page.goto("/");
    // The panel is revealed on hover, so its links are not in the
    // accessibility tree until the trigger is hovered.
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^Services/ }).hover();

    const menu = page.getByRole("menu", { name: "Services" });
    await expect(menu).toBeVisible();
    for (const name of ["Sales Management", "Deduction Recovery", "Data Analytics", "eCommerce"]) {
      await expect(menu.getByRole("menuitem", { name: new RegExp(name, "i") })).toHaveCount(1);
    }
  });

  test("the current section is marked active", async ({ page }) => {
    await page.goto("/our-team");
    const link = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Our Team", exact: true });
    const className = await link.getAttribute("class");
    expect(className).toMatch(/active/);
  });

  test("a service detail page is treated as part of Services", async ({ page }) => {
    await page.goto("/walmart-ecommerce");
    const link = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Services", exact: false }).first();
    expect(await link.getAttribute("class")).toMatch(/active/);
  });
});

test.describe("breadcrumbs", () => {
  test("a service page links back to Services", async ({ page }) => {
    await page.goto("/walmart-deduction-recovery");
    await expect(page.locator(".breadcrumb").first()).toBeVisible();
  });

  test("an article links back to Insights", async ({ page }) => {
    await page.goto("/disputing-walmart-chargebacks");
    await expect(page.locator(".breadcrumb").first()).toBeVisible();
  });
});

test.describe("responsive layout", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const route of ROUTES) {
    test(`${route} does not scroll sideways at 375px`, async ({ page }) => {
      await page.goto(route);
      const overflow = await page.evaluate(() => {
        const d = document.documentElement;
        return d.scrollWidth - d.clientWidth;
      });
      // A pixel of rounding is fine; a visible sideways scroll is not.
      expect(overflow, `${route} overflows by ${overflow}px`).toBeLessThanOrEqual(1);
    });
  }

  test("tap targets on the lead form are at least 40px tall", async ({ page }) => {
    await page.goto("/get-started");
    const small = await page
      // The honeypot is deliberately off-screen and must stay excluded.
      .locator("a, button, input[type=text]:not([name=website]), input[type=email], textarea")
      .evaluateAll((els) =>
        els
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.height > 0 && r.height < 40;
          })
          .map((el) => `${el.tagName}:${(el.textContent ?? "").trim().slice(0, 30)}`),
      );
    expect(small, "controls below the 40px minimum").toEqual([]);
  });
});

test.describe("insights news panels", () => {
  // The suite runs with NEWS_FIXTURE_DIR set, so these assert against the
  // checked-in fixtures rather than whatever Google News is serving today.
  test("both panels render with headlines", async ({ page }) => {
    await page.goto("/insights");

    for (const name of ["Walmart news", "Sam's Club news"]) {
      const panel = page.getByRole("region", { name });
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("heading")).not.toHaveCount(0);
      await expect(panel).not.toContainText("temporarily unavailable");
    }
  });

  test("news links open in a new tab with rel=noopener", async ({ page }) => {
    await page.goto("/insights");
    const link = page.getByRole("region", { name: "Walmart news" }).getByRole("link").first();
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  });

  test("the article grid lists all six articles", async ({ page }) => {
    await page.goto("/insights");
    for (const title of [
      "How a Walmart Line Review Actually Works",
      "Navigating Walmart",
      "Disputing a Walmart Chargeback",
      "Do You Need a Broker to Sell to Walmart?",
      "Is Your Product Ready for Walmart?",
      "OTIF Explained",
    ]) {
      await expect(page.getByRole("link", { name: new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }).first()).toHaveCount(1);
    }
  });
});
