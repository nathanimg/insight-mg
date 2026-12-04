import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Only the real domain is ever indexable. Everything else — Netlify and Vercel
 * preview URLs, branch deploys, the staging build we hand the client to review —
 * returns a blanket disallow so the draft never competes with the live site.
 *
 * The domain is the signal rather than the host's environment variable, because
 * Netlify reports CONTEXT="production" for main-branch builds even while the site
 * is still only reachable at *.netlify.app. Deciding on SITE_URL means the rule
 * stays correct no matter who hosts it, and fails closed: an unset or unexpected
 * NEXT_PUBLIC_SITE_URL keeps the deployment out of the index rather than letting
 * a draft leak in. Vercel's VERCEL_ENV is still honoured so its per-branch
 * previews stay blocked even if they are built with the production URL.
 */
const PRODUCTION_URL = "https://insight-mg.com";

export default function robots(): MetadataRoute.Robots {
  const isProductionDomain = SITE_URL === PRODUCTION_URL;
  const isVercelPreview = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

  if (!isProductionDomain || isVercelPreview) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
