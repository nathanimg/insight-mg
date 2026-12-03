import type { MetadataRoute } from "next";
import { allSeoPaths } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return allSeoPaths().map((path) => ({
    url: path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`,
    changeFrequency: path === "/insights" ? "daily" : "monthly",
    priority: path === "/" ? 1 : path === "/get-started" || path === "/services" ? 0.9 : 0.7,
  }));
}
