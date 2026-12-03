import { SITE, SITE_URL } from "./site";

const ORG_ID = `${SITE_URL}/#organization`;

/** Organization + LocalBusiness — rendered on every page from the root layout. */
export function organizationSchema() {
  const shared = {
    name: SITE.legalName,
    alternateName: SITE.name,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}${SITE.logoPath}`,
    image: `${SITE_URL}${SITE.logoPath}`,
    telephone: SITE.phoneE164,
    email: SITE.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.city,
      addressRegion: SITE.region,
      addressCountry: SITE.country,
    },
  };
  return [
    { "@context": "https://schema.org", "@type": "Organization", "@id": ORG_ID, ...shared },
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#localbusiness`,
      ...shared,
      areaServed: "United States",
      parentOrganization: { "@id": ORG_ID },
    },
  ];
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "/" : item.path}`,
    })),
  };
}

export function serviceSchema(opts: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: `${SITE_URL}${opts.path}`,
    provider: { "@id": ORG_ID },
    areaServed: "United States",
    serviceType: opts.name,
  };
}

/** Article schema. Author and dates are intentionally omitted (client decision). */
export function articleSchema(opts: { headline: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.headline,
    description: opts.description,
    url: `${SITE_URL}${opts.path}`,
    mainEntityOfPage: `${SITE_URL}${opts.path}`,
    publisher: { "@id": ORG_ID },
    image: `${SITE_URL}/opengraph-image`,
  };
}
