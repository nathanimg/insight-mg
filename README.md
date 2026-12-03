# InSIGHT Management Group — insight-mg.com

Production rebuild of the InSIGHT Management Group website (Walmart & Sam's Club broker, Bentonville, AR)
in **Next.js 16 (App Router) + TypeScript + CSS Modules**, built from the client-approved design reference.

- 15 pages, all prerendered to static HTML at build time (SEO-first).
- `/insights` has two auto-updating news panels (Walmart / Sam's Club) via Google News RSS, regenerated hourly (ISR).
- Six articles stored as Markdown in `content/articles/` — add a file, redeploy, done.
- Lead form on `/get-started` posts to a server route that forwards to Web3Forms → `info@insight-mg.com`.
- Technical SEO: unique titles/descriptions, canonical tags, Open Graph/Twitter (generated OG image), JSON-LD
  (Organization + LocalBusiness on every page, Service + BreadcrumbList on service pages, Article + BreadcrumbList on
  articles), `sitemap.xml`, `robots.txt`, 301 redirects, self-hosted fonts with `font-display: swap`, `next/image`.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in WEB3FORMS_ACCESS_KEY
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
```

Node 20+ required.

## Project layout

```
app/
  layout.tsx            Root layout: fonts, Nav, Footer, Organization/LocalBusiness JSON-LD
  page.tsx              Home
  services/             /services overview
  [slug]/               Service detail pages + article pages (static params, no fallback)
  insights/             /insights — news feeds (ISR, 1h) + article grid
  our-team/             /our-team
  get-started/          /get-started (lead form)
  api/contact/route.ts  Form handler → Web3Forms
  sitemap.ts robots.ts  Generated sitemap.xml / robots.txt
  opengraph-image.tsx   Generated default social image
  globals.css           Design tokens + shared utilities (see handoff README for the token table)
components/             Nav, Footer, CtaBand, ServiceIcon, TestimonialCarousel, NewsPanel, ServiceDetail, ArticlePage, ContactForm, JsonLd
content/articles/*.md   The six articles (Markdown + frontmatter)
lib/
  site.ts               Name, phone, email, URL
  seo.ts + seo-pages.json  Title/description per route (client-approved)
  schema.ts             JSON-LD builders
  services.ts, service-pages.ts, team.ts, testimonials.ts   Site content as data
  articles.ts           Markdown loader
  news.ts               Google News RSS fetch/parse/filter
redirects.ts            301 map from old WordPress URLs  ← must be completed before launch
public/assets/          Images (logo-white.png, logo-navy.png, favicon.png, hero-*.jpg, team-*.png, map-bentonville.jpg)
```

## Tests

```bash
npm test          # Vitest unit tests (~1s, no network, no browser)
npm run test:e2e  # Playwright — builds the site and drives it in Chromium
npm run test:all  # both
```

First e2e run only: `npx playwright install chromium`.

- `tests/unit/` — `news.ts` (ranking, the retailer and trade gates, near-duplicate
  collapsing, relative times), `articles.ts` (frontmatter, slugs, read time) and `seo.ts`
  (every route has a unique title and description, canonicals are absolute).
- `tests/e2e/` — all 15 routes return 200 with one `<h1>`, no console errors, valid
  JSON-LD, correct canonical; the lead form end to end (validation, server-side field
  errors, honeypot, network failure, success); nav and breadcrumbs; and no sideways
  scroll at 375px. Runs on desktop and mobile viewports.

E2E runs against a real production build with `NEWS_FIXTURE_DIR=content/news-fixtures`,
so `/insights` renders from the checked-in fixtures instead of live Google News — the
suite is deterministic and works offline. One test (the hover dropdown) is skipped on
mobile by design.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `WEB3FORMS_ACCESS_KEY` | Vercel → Project → Settings → Environment Variables | Form delivery. Get a free key at web3forms.com using **info@insight-mg.com** (the client must click the confirmation email). Server-only; never exposed to the browser. |
| `NEXT_PUBLIC_SITE_URL` | same | `https://insight-mg.com` in production. Drives canonicals, sitemap, JSON-LD URLs. |
| `GOOGLE_SITE_VERIFICATION` | same (optional) | Search Console "HTML tag" verification token. |

## Adding a new Insights article

1. Create `content/articles/<slug>.md` (the slug becomes the URL, e.g. `/walmart-supplier-onboarding`):

   ```md
   ---
   title: "Walmart Supplier Onboarding, Step by Step"
   slug: walmart-supplier-onboarding
   category: GETTING IN
   summary: "One-sentence card summary for the /insights grid."
   order: 7
   ---
   Body in Markdown. Sub-headings start at `##`. No author, no dates.
   ```

2. Add its title + meta description to `lib/seo-pages.json` under `"<slug>.html"`.
3. Push to `main` — Vercel rebuilds; the article is in the sitemap automatically.

Read time is computed at ~200 wpm unless `readMinutes:` is set in the frontmatter.

## The news panels

`lib/news.ts` queries Google News RSS for each retailer and keeps up to three stories. `/insights` is regenerated at
most once per hour. If Google News is down during a regeneration the last good result keeps serving; if it has never
succeeded, the panel shows "Latest news is temporarily unavailable."

Google returns a *relevance*-ordered feed of loose keyword matches, so the pipeline is, in order:

1. **Retailer gate** (`mustMention`) — the headline has to name Walmart / Sam's Club. Google ORs the query terms, so
   without this a headline matching only "supplier" comes back and a jet-fuel contract lands on the Walmart panel.
2. **Trade gate** (`TRADE_SIGNAL`) — the story has to be about the *business* of the retailer, not about shopping
   at it. This is what keeps "Member's Mark snacks, ranked" off a broker's website.
3. **Noise filters** — stock/crime/coupon stories, consumer-listicle headline shapes, and known food-blog sources.
4. **Age cap** — per feed, because Google's `when:` operator is advisory and will happily return a 10-month-old story.
5. **Ranking** — Google's relevance order leads, with recency as a weighted tiebreak (`FRESHNESS_WEIGHT`, deliberately
   below 0.5 so a new-but-irrelevant story can never take the top card).
6. **Near-duplicate collapsing** — a wire story carried by Reuters, CNBC and a local affiliate fills one slot, not three.

Supplier-facing Sam's Club coverage is genuinely sparse, so that feed has a wider age cap; a panel may legitimately
show two cards rather than three. Tune the queries and gates at the top of `lib/news.ts`, and run `npm test` — the
ranking and filtering rules are covered by unit tests.

## Deploying to Vercel

1. Push this repo to GitHub.
2. vercel.com → Add New → Project → import the repo. Framework is auto-detected; no build settings to change.
3. Add the environment variables above (Production + Preview).
4. Deploy. Check the preview URL.
5. Project → Settings → Domains → add `insight-mg.com` and `www.insight-mg.com` (set `www` to redirect to the apex).
   Vercel shows an **A record** for the apex and a **CNAME** for `www` — copy those values.
6. In Bluehost → Domains → DNS/Zone Editor, add/replace:
   - `A` record, host `@`, value = the IP Vercel shows
   - `CNAME` record, host `www`, value = the target Vercel shows
   Leave MX and all other records untouched (email keeps working).
7. Wait for Vercel to show the domain as valid (minutes to a few hours). SSL is automatic.

Vercel's free Hobby tier is for non-commercial use; use Vercel Pro, or deploy to Netlify / Cloudflare (both support
Next.js ISR and route handlers).

## Launch checklist

- [ ] Real assets in `public/assets/` (the repo ships with clearly labelled placeholders if you see hatched grey blocks)
- [ ] `redirects.ts` completed from the old site's `sitemap.xml` / Search Console — **required**
- [ ] `WEB3FORMS_ACCESS_KEY` set and a test submission received at info@insight-mg.com
- [ ] `NEXT_PUBLIC_SITE_URL=https://insight-mg.com` in Production
- [ ] DNS switched at Bluehost; `https://insight-mg.com` and `https://www.insight-mg.com` both resolve
- [ ] Google Search Console: add property, verify (DNS TXT at Bluehost or `GOOGLE_SITE_VERIFICATION`), submit `https://insight-mg.com/sitemap.xml`
- [ ] Rich Results test on a service page and an article: https://search.google.com/test/rich-results
- [ ] Old WordPress hosting cancelled at renewal (keep the domain registration)
