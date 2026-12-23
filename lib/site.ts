/**
 * Site-wide constants. Change the production URL here once, and every
 * canonical tag, Open Graph URL, sitemap entry and JSON-LD block follows.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://insight-mg.com").replace(/\/$/, "");

/**
 * Web3Forms access key for the Get Started form (delivers to info@insight-mg.com).
 * Public by design: Web3Forms only accepts submissions from the browser, so the
 * key ships in the page either way. Override with NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY.
 */
export const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "a99cecf8-b687-47ea-b3c4-659e57b9d636";

export const SITE = {
  name: "InSIGHT Management Group",
  legalName: "InSIGHT Management Group LLC",
  tagline: "Your product. Their shelves. Our people.",
  titleSuffix: " | InSIGHT Management Group",
  phoneDisplay: "479-381-1587",
  phoneE164: "+1-479-381-1587",
  phoneTel: "+14793811587",
  email: "info@insight-mg.com",
  city: "Bentonville",
  region: "AR",
  country: "US",
  logoPath: "/assets/logo-navy.png",
} as const;

export const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/our-team", label: "Our Team" },
  { href: "/insights", label: "Insights" },
] as const;
