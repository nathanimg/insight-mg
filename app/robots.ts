import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Production: allow everything, point at the sitemap.
 * Preview deployments (Vercel sets VERCEL_ENV=preview) are kept out of the index
 * so the draft never competes with the live domain.
 */
export default function robots(): MetadataRoute.Robots {
  const isPreview = process.env.VERCEL_ENV === "preview";
  if (isPreview) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
