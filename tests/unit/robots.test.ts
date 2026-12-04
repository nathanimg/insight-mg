import { describe, expect, it, vi } from "vitest";

/**
 * The no-index guard is the only thing stopping a staging deployment from
 * competing with insight-mg.com in Google, so both of its branches are pinned
 * here. It decides from SITE_URL, which lib/site captures once at module load —
 * each case therefore re-imports the module graph under the environment it
 * wants rather than mutating an already-captured value.
 */
const PRODUCTION_URL = "https://insight-mg.com";

type Rules = { userAgent?: string; allow?: string | string[]; disallow?: string | string[] };

async function robotsWith(env: { siteUrl?: string; vercelEnv?: string }) {
  const saved = { ...process.env };
  vi.resetModules();

  if (env.siteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = env.siteUrl;

  if (env.vercelEnv === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = env.vercelEnv;

  try {
    const { default: robots } = await import("@/app/robots");
    const result = robots();
    const rules = (Array.isArray(result.rules) ? result.rules[0] : result.rules) as Rules;
    return { result, rules };
  } finally {
    process.env = saved;
  }
}

describe("robots.txt on the live domain", () => {
  it("allows crawling and advertises the sitemap", async () => {
    const { result, rules } = await robotsWith({ siteUrl: PRODUCTION_URL });
    expect(rules.allow).toBe("/");
    expect(rules.disallow).toEqual(["/api/"]);
    expect(result.sitemap).toBe(`${PRODUCTION_URL}/sitemap.xml`);
  });

  it("treats an unset NEXT_PUBLIC_SITE_URL as the live domain", async () => {
    // lib/site defaults to the production URL, so a plain `next build` with no
    // environment configured must still produce an indexable robots.txt.
    const { result, rules } = await robotsWith({});
    expect(rules.allow).toBe("/");
    expect(result.sitemap).toBe(`${PRODUCTION_URL}/sitemap.xml`);
  });

  it("stays indexable when a host reports an explicit production environment", async () => {
    const { rules } = await robotsWith({ siteUrl: PRODUCTION_URL, vercelEnv: "production" });
    expect(rules.allow).toBe("/");
  });

  it("ignores a trailing slash on the configured URL", async () => {
    const { rules } = await robotsWith({ siteUrl: `${PRODUCTION_URL}/` });
    expect(rules.allow).toBe("/");
  });
});

describe("robots.txt everywhere else", () => {
  // Netlify reports CONTEXT="production" for main-branch builds even while the
  // site is only reachable at *.netlify.app, so the domain has to be the signal.
  it.each([
    ["a Netlify production-branch build", "https://insight-mg.netlify.app"],
    ["a Netlify deploy preview", "https://deploy-preview-7--insight-mg.netlify.app"],
    ["a Vercel preview URL", "https://insight-mg-git-main.vercel.app"],
    ["a local production build", "http://127.0.0.1:3210"],
    ["the dev server", "http://localhost:3000"],
    ["a staging domain", "https://staging.insight-mg.com"],
  ])("blocks all crawlers on %s", async (_label, siteUrl) => {
    const { result, rules } = await robotsWith({ siteUrl });
    expect(rules.disallow).toBe("/");
    expect(rules.allow).toBeUndefined();
    // Advertising a sitemap would invite the crawl the disallow is meant to stop.
    expect(result.sitemap).toBeUndefined();
  });

  it("blocks a Vercel preview even when built with the production URL", async () => {
    const { result, rules } = await robotsWith({ siteUrl: PRODUCTION_URL, vercelEnv: "preview" });
    expect(rules.disallow).toBe("/");
    expect(result.sitemap).toBeUndefined();
  });
});

describe("robots.txt with a blank configuration", () => {
  it("reads an empty NEXT_PUBLIC_SITE_URL as unset, not as a staging domain", async () => {
    // lib/site falls back with `||`, so "" and undefined both mean the live
    // domain. Pinned because the no-index guard keys off the resolved URL: if
    // the fallback ever changed to `??`, "" would resolve to an empty SITE_URL
    // and silently de-index production.
    const { result, rules } = await robotsWith({ siteUrl: "" });
    expect(rules.allow).toBe("/");
    expect(result.sitemap).toBe(`${PRODUCTION_URL}/sitemap.xml`);
  });
});
