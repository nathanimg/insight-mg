import { expect, test, type Page } from "@playwright/test";

/**
 * The lead form is the site's one conversion path, so these cover the whole
 * journey: client validation, the honeypot, the failure cases and the
 * success state.
 *
 * The form posts straight from the browser to Web3Forms, which is stubbed
 * throughout — a real submission would email the client.
 */

/**
 * The radio and checkbox inputs are visually hidden (`.hiddenInput`) and the
 * styled <label> is what a person actually clicks, so these helpers target the
 * label. Both are scoped to their own fieldset — "Deduction Recovery" also
 * appears in the nav dropdown and the footer.
 */
const WEB3FORMS = "https://api.web3forms.com/submit";
const CORS = { "access-control-allow-origin": "*" };
const OK = { status: 200, contentType: "application/json", headers: CORS, body: JSON.stringify({ success: true }) };

function fieldset(page: Page, legend: RegExp) {
  return page.locator("fieldset").filter({ has: page.locator("legend").filter({ hasText: legend }) });
}

function serviceChip(page: Page, name: string) {
  return fieldset(page, /WHICH SERVICES/i).locator("label").filter({ hasText: name });
}

function stageCard(page: Page, name: string) {
  return fieldset(page, /WHERE ARE YOU TODAY/i).locator("label").filter({ hasText: name });
}

async function fillRequired(page: Page) {
  await page.getByLabel("YOUR NAME *").fill("Dana Reyes");
  await page.getByLabel("COMPANY *").fill("Northwind Foods");
  await page.getByLabel("EMAIL *").fill("dana@northwindfoods.com");
  await stageCard(page, "Already a supplier").click();
  await page.getByLabel("TELL US ABOUT YOUR PRODUCT *").fill("Shelf-stable soup, 12oz, currently in 400 regional stores.");
}

test.beforeEach(async ({ page }) => {
  await page.goto("/get-started");
});

test("submits successfully and shows the confirmation", async ({ page }) => {
  let posted: Record<string, unknown> | null = null;
  await page.route(WEB3FORMS, async (route) => {
    posted = JSON.parse(route.request().postData() ?? "{}");
    await route.fulfill(OK);
  });

  await fillRequired(page);
  await serviceChip(page, "Deduction Recovery").click();
  await page.getByRole("button", { name: /send enquiry/i }).click();

  await expect(page.getByRole("status")).toContainText("we'll be in touch within two business days");
  await expect(page.getByRole("button", { name: /send enquiry/i })).toHaveCount(0);

  expect(posted).toMatchObject({
    subject: "New lead: Northwind Foods — Already a supplier",
    replyto: "dana@northwindfoods.com",
    "Name": "Dana Reyes",
    "Company": "Northwind Foods",
    "Email": "dana@northwindfoods.com",
    "Where are you today?": "Already a supplier",
    "Services interested in": "Deduction Recovery",
  });
  expect((posted as unknown as { access_key: string }).access_key).toBeTruthy();
});

test("blocks submission and reports every missing required field", async ({ page }) => {
  let called = false;
  await page.route(WEB3FORMS, async (route) => {
    called = true;
    await route.fulfill(OK);
  });

  await page.getByRole("button", { name: /send enquiry/i }).click();

  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByText("Please enter your company name.")).toBeVisible();
  await expect(page.getByText("Please enter your email address.")).toBeVisible();
  await expect(page.getByText("Please choose the option that fits best.")).toBeVisible();
  await expect(page.getByText("Please tell us about your product.")).toBeVisible();

  expect(called, "the form must not post when invalid").toBe(false);
});

test("rejects a malformed email address", async ({ page }) => {
  await fillRequired(page);
  await page.getByLabel("EMAIL *").fill("dana-at-northwind");
  await page.getByRole("button", { name: /send enquiry/i }).click();
  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
});

test("clears a field error as soon as the field is edited", async ({ page }) => {
  await page.getByRole("button", { name: /send enquiry/i }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await page.getByLabel("YOUR NAME *").fill("Dana");
  await expect(page.getByText("Please enter your name.")).toHaveCount(0);
});

test("moves focus to the first invalid field", async ({ page }) => {
  await page.getByRole("button", { name: /send enquiry/i }).click();
  await expect(page.getByLabel("YOUR NAME *")).toBeFocused();
});

test("shows a failure message when the backend is unreachable", async ({ page }) => {
  await page.route(WEB3FORMS, (route) => route.abort("failed"));

  await fillRequired(page);
  await page.getByRole("button", { name: /send enquiry/i }).click();

  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  // The data is still there to retry with.
  await expect(page.getByLabel("YOUR NAME *")).toHaveValue("Dana Reyes");
});

test("shows a failure message when Web3Forms rejects the submission", async ({ page }) => {
  await page.route(WEB3FORMS, (route) =>
    route.fulfill({
      status: 403,
      contentType: "application/json",
      headers: CORS,
      body: JSON.stringify({ success: false, message: "This method is not allowed" }),
    }),
  );

  await fillRequired(page);
  await page.getByRole("button", { name: /send enquiry/i }).click();
  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("COMPANY *")).toHaveValue("Northwind Foods");
});

test("a filled honeypot shows success without sending anything", async ({ page }) => {
  let called = false;
  await page.route(WEB3FORMS, async (route) => {
    called = true;
    await route.fulfill(OK);
  });

  await fillRequired(page);
  await page.locator('input[name="website"]').fill("https://spam.example", { force: true });
  await page.getByRole("button", { name: /send enquiry/i }).click();

  await expect(page.getByRole("status")).toBeVisible();
  expect(called, "bots must not reach Web3Forms").toBe(false);
});

test("keeps the honeypot hidden from sighted users and empty by default", async ({ page }) => {
  const honeypot = page.locator('input[name="website"]');
  await expect(honeypot).toHaveCount(1);
  await expect(honeypot).not.toBeInViewport();
  await expect(honeypot).toHaveValue("");
});

test("disables the button while the request is in flight", async ({ page }) => {
  await page.route(WEB3FORMS, async (route) => {
    await new Promise((r) => setTimeout(r, 600));
    await route.fulfill(OK);
  });

  await fillRequired(page);
  const button = page.getByRole("button", { name: /send enquiry/i });
  await button.click();

  await expect(page.getByRole("button", { name: /sending/i })).toBeDisabled();
  await expect(page.getByRole("status")).toBeVisible();
});

test("allows selecting multiple services and deselecting one", async ({ page }) => {
  let posted: Record<string, string> = {};
  await page.route(WEB3FORMS, async (route) => {
    posted = JSON.parse(route.request().postData() ?? "{}");
    await route.fulfill(OK);
  });

  await fillRequired(page);
  await serviceChip(page, "Data Analytics").click();
  await serviceChip(page, "eCommerce").click();
  await serviceChip(page, "Data Analytics").click(); // toggle back off
  await page.getByRole("button", { name: /send enquiry/i }).click();

  await expect(page.getByRole("status")).toBeVisible();
  expect(posted["Services interested in"]).toBe("eCommerce");
});
