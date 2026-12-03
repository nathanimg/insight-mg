export type ServiceIconName = "sales" | "analytics" | "deductions" | "ecommerce";

export type Service = {
  slug: string;
  path: string;
  name: string;
  icon: ServiceIconName;
  /** One-liner in the nav dropdown (client copy, final). */
  dropdown: string;
  /** Card copy on the Home page (client copy, final). */
  cardBlurb: string;
};

export const SERVICES: Service[] = [
  {
    slug: "walmart-sales-management",
    path: "/walmart-sales-management",
    name: "Sales Management",
    icon: "sales",
    dropdown: "An experienced partner for Walmart and Sam’s Club, day to day.",
    cardBlurb:
      "Strategic partnership for Walmart and Sam’s Club — combining retail experience, merchandising strategy, and account management to build your business.",
  },
  {
    slug: "walmart-data-analytics",
    path: "/walmart-data-analytics",
    name: "Data Analytics",
    icon: "analytics",
    dropdown: "Retail Link, Scintilla, and Supplier One — what matters most.",
    cardBlurb:
      "Retail Link, Scintilla, and Supplier One insights — translated into clear, actionable decisions that uncover opportunities and improve performance.",
  },
  {
    slug: "walmart-deduction-recovery",
    path: "/walmart-deduction-recovery",
    name: "Deduction Recovery",
    icon: "deductions",
    dropdown: "Recurring, unclear, or potentially invalid deductions.",
    cardBlurb: "Audit deductions, validate chargebacks, dispute inaccuracies, and recover lost revenue.",
  },
  {
    slug: "walmart-ecommerce",
    path: "/walmart-ecommerce",
    name: "eCommerce",
    icon: "ecommerce",
    dropdown: "Strengthen or expand your presence on Walmart.com.",
    cardBlurb:
      "End-to-end Walmart eCommerce support — from item setup and content optimization to Walmart Connect, Marketplace, and fulfillment.",
  },
];

export function serviceBySlug(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
