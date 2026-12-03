# Build conventions — InSIGHT Management Group site (Next.js 16, App Router)

Read the design handoff README (artifact → project/design_handoff_insight_mg_website/README.md) first: it is the client-approved spec
(copy is FINAL — copy text word for word from the reference HTML, never rewrite).
The reference pages are the artifact's project/site/*.html files.

## Stack
- Next.js 16.4 App Router, TypeScript, **CSS Modules** (no Tailwind, no inline styles except
  one-off dynamic values). `cacheComponents` is OFF — standard static rendering.
- Fonts are already wired: `var(--font-sans)` = Space Grotesk (300–700), `var(--font-mono)` = IBM Plex Mono (400/500).
- Global tokens and utilities: `app/globals.css`. Use the CSS variables (`--navy`, `--blue`, `--yellow`,
  `--off-white`, `--hairline`, `--text-muted`, `--text-on-navy`, `--pad-x`, `--pad-y`, …) — do not hard-code hex
  values that already exist as tokens.
- Global utility classes available: `.section` (page padding), `.pad-x`, `.eyebrow`, `.marker`, `.mono`,
  `.sectionHead`, `.h1` / `.h1Home` / `.h1Article`, `.h2`, `.h3`, `.btn` + `.btnBlue|.btnNavy|.btnOutlineNavy|.btnYellow`,
  `.grid2|.grid3|.grid4`, `.hairlineGrid`, `.hairlineGridNavy`, `.band`, `.breadcrumb`, `.srOnly`.
  These already handle the responsive breakpoints (≤1000 / ≤820 / ≤560) from the handoff.
- Shared components (already built, import with `@/components/...`):
  - `CtaBand` — `{ heading, text?, buttonLabel?, href? }` yellow CTA band.
  - `ServiceIcon` — `{ name: "sales"|"analytics"|"deductions"|"ecommerce", size? }`.
  - `JsonLd` — `{ data }` renders a JSON-LD script.
  - `Nav`, `Footer` are rendered by the root layout. Pages render ONLY their main content.
- Shared data/libs (`@/lib/...`): `site.ts` (SITE constants), `seo.ts` (`metaFor(path)` → Metadata),
  `schema.ts` (`breadcrumbSchema`, `serviceSchema`, `articleSchema`), `services.ts` (SERVICES list),
  `team.ts` (TEAM), `testimonials.ts`, `articles.ts` (markdown loader).

## Page rules
- `export const metadata = metaFor("/route")` on every page (titles/descriptions come from `lib/seo-pages.json`).
- Exactly one `<h1>` per page, heading order h1 → h2 → h3.
- Square corners everywhere, no shadows, no hover lift on cards. Links turn `--blue` on hover (global).
- Breadcrumbs on service and article pages use `.breadcrumb` and a `breadcrumbSchema` JSON-LD block.
- Keep every link/button ≥ 40px tall on mobile; nothing may scroll sideways at 375px.
- Images: `next/image` with the paths `/assets/<file>` (e.g. `/assets/team-jamie.png`). Alt text from the reference.
- Use `<Link>` from `next/link` for internal links with clean URLs (no `.html`).
- Mono labels (`.eyebrow`, `.marker`, `.breadcrumb`) keep the exact text from the reference, including
  the bracketed eyebrows and `01 — …` markers.

## Dynamic routes
`app/[slug]/page.tsx` (owned by the lead) dispatches a slug to either a service detail page or an article.
Build the page bodies as components:
- `components/ServiceDetail.tsx` — receives `{ service: ServicePage }` from `lib/service-pages.ts`.
- `components/ArticlePage.tsx` — receives `{ article: Article, related: Article[] }` from `lib/articles.ts`.

## Verification
Run `npx next build` before you report back — it must pass type-check and build.
Do not modify files outside the ones assigned to you.
