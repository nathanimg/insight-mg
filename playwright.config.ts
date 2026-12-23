import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;
const BASE_URL = `http://127.0.0.1:${PORT}`;

/**
 * E2E runs against a real production build, because that is what ships: the
 * pages are prerendered and several behaviours (ISR, 301 redirects) only exist in `next start`.
 *
 * NEWS_FIXTURE_DIR keeps /insights off the live Google News feed so the suite
 * is deterministic and works offline.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // Pixel 5 is Chromium-based, so the whole suite runs on one browser
    // download. Add `devices["iPhone 13"]` (WebKit) if Safari-specific
    // coverage is ever needed — it needs `npx playwright install webkit`.
    { name: "mobile", use: { ...devices["Pixel 5"] } },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      NEWS_FIXTURE_DIR: "content/news-fixtures",
      NEXT_PUBLIC_SITE_URL: BASE_URL,
      // Dummy key: if a test ever misses its Web3Forms stub, nothing reaches the client's inbox.
      NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY: "e2e-dummy-key",
    },
  },
});
