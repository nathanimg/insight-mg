import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/ArticlePage";
import ServiceDetail from "@/components/ServiceDetail";
import { getAllArticles, getArticle } from "@/lib/articles";
import { metaFor } from "@/lib/seo";
import { SERVICE_PAGES, servicePageBySlug } from "@/lib/service-pages";

/**
 * Root-level clean URLs for the four service detail pages and the articles,
 * e.g. /walmart-sales-management and /walmart-otif-explained.
 * Everything is prerendered at build time; unknown slugs 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return [...SERVICE_PAGES.map((s) => ({ slug: s.slug })), ...getAllArticles().map((a) => ({ slug: a.slug }))];
}

export async function generateMetadata(props: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  if (servicePageBySlug(slug)) return metaFor(`/${slug}`);
  if (getArticle(slug)) return metaFor(`/${slug}`, { openGraph: { type: "article" } });
  return {};
}

export default async function SlugPage(props: PageProps<"/[slug]">) {
  const { slug } = await props.params;

  const service = servicePageBySlug(slug);
  if (service) return <ServiceDetail service={service} />;

  const article = getArticle(slug);
  if (article) {
    const related = getAllArticles()
      .filter((a) => a.slug !== article.slug)
      .slice(0, 3);
    return <ArticlePage article={article} related={related} />;
  }

  notFound();
}
