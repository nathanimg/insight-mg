import { SERVICES, type ServiceIconName } from "./services";

/**
 * Content for the four service detail pages and their rows on /services.
 * All copy is the client's approved text, copied word for word from the
 * reference HTML (reference-site/walmart-*.html and services.html).
 * Titles and meta descriptions are NOT here — they come from lib/seo.ts.
 */

/** One line in the navy header tile (the list with the yellow left border). */
export type HeaderTileItem = {
  text: string;
  /** Rendered in the muted on-navy colour, e.g. "And more". */
  muted?: boolean;
};

/** One entry in the "What we actually do" activity list. */
export type Activity = {
  title: string;
  text: string;
};

/** A card in the "Often paired with" row. */
export type PairedItem =
  | {
      /** Another service: icon, name and path come from lib/services.ts. */
      kind: "service";
      slug: string;
      text: string;
    }
  | {
      /** Any other internal page (e.g. an article), with a mono eyebrow instead of an icon. */
      kind: "link";
      eyebrow: string;
      title: string;
      href: string;
      text: string;
    };

export type ServicePage = {
  /** Matches lib/services.ts. */
  slug: string;
  path: string;
  name: string;
  icon: ServiceIconName;
  /** Mono breadcrumb label after "SERVICES /", exactly as in the reference. */
  crumb: string;
  /** The page's single h1. */
  title: string;
  /** Header intro paragraph. */
  intro: string;
  /** Header tile on the right with the yellow left border ("WHAT THIS COVERS" etc.). */
  headerTile: { label: string; items: HeaderTileItem[] };
  /** Row copy on the /services overview. */
  overview: {
    description: string;
    /** The "For suppliers who…" line. */
    audience: string;
    /** Yellow left border on the row (Deduction Recovery). */
    featured?: boolean;
  };
  /** Main body, left column. */
  body: { heading: string; paragraphs: string[]; activities: Activity[] };
  /** Side card 1 (off-white). */
  whoItsFor: { label: string; items: string[] };
  /** Side card 2 (navy) with the "Let's talk →" link. */
  pullCard: { label: string; heading: string; text: string; linkLabel: string; linkHref: string };
  /** "Often paired with" section. */
  paired: { heading: string; items: PairedItem[] };
  /** Yellow CTA band copy. */
  cta: { heading: string; buttonLabel: string };
};

/** Pull slug / path / name / icon from the shared SERVICES list so they never drift. */
function base(slug: string): Pick<ServicePage, "slug" | "path" | "name" | "icon"> {
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) throw new Error(`lib/service-pages.ts: unknown service slug "${slug}"`);
  return { slug: s.slug, path: s.path, name: s.name, icon: s.icon };
}

export const SERVICE_PAGES: ServicePage[] = [
  /* ------------------------------------------------------------------
     Sales Management
     ------------------------------------------------------------------ */
  {
    ...base("walmart-sales-management"),
    crumb: "SALES MANAGEMENT",
    title: "Walmart Sales Management & Supplier Representation",
    intro:
      "We help suppliers build, manage, and grow their business with Walmart. From identifying the right opportunities and preparing for merchant conversations to managing the account after an item launches, IMG works as an extension of your sales team in Northwest Arkansas.",
    headerTile: {
      label: "WHAT THIS COVERS",
      items: [
        { text: "Merchant & category strategy" },
        { text: "Line review preparation" },
        { text: "New item presentations" },
        { text: "Pricing & promotional planning" },
        { text: "Item setup & onboarding" },
        { text: "Ongoing account management" },
      ],
    },
    overview: {
      description:
        "Strategic partnership for Walmart and Sam’s Club — combining retail experience, merchandising strategy, and account management to build your business.",
      audience: "For suppliers who need an experienced partner to help navigate Walmart and Sam’s Club day to day.",
    },
    body: {
      heading: "What we actually do",
      paragraphs: [
        "Selling to Walmart starts with the right opportunity, but winning the business requires understanding the category, the customer, and what your product brings to the assortment.",
        "IMG helps suppliers prepare for those conversations and manage what comes next. Our team combines decades of Walmart merchandising experience with hands-on account management, analytics, and local representation to help our clients make informed decisions and build stronger Walmart businesses.",
      ],
      activities: [
        {
          title: "Merchant strategy & representation",
          text: "We help identify the right opportunities, prepare for merchant conversations, and represent your business with Walmart.",
        },
        {
          title: "Line reviews & new item presentations",
          text: "We help build the business case behind your products using the information merchants need to evaluate the opportunity.",
        },
        {
          title: "Pricing & promotional planning",
          text: "We work with suppliers to evaluate pricing, promotions, and other opportunities in the context of the broader Walmart business.",
        },
        {
          title: "Item setup & onboarding",
          text: "Once Walmart says yes, we help manage the setup and operational work required to move from acceptance to execution.",
        },
        {
          title: "Ongoing account management",
          text: "The work doesn't stop when the first purchase order arrives. We continue monitoring the business, supporting merchant communication, and identifying opportunities to protect and grow the account.",
        },
      ],
    },
    whoItsFor: {
      label: "WHO IT'S FOR",
      items: [
        "Brands pursuing their first Walmart opportunity",
        "New Walmart suppliers preparing to launch",
        "Established suppliers looking to grow distribution or assortment",
        "Suppliers that need experienced local representation",
      ],
    },
    pullCard: {
      label: "HONEST ANSWER",
      heading: "Getting into Walmart is only valuable if you're prepared to support the business once you're there.",
      text: "We'll help you understand the opportunity, what Walmart will require from your organization, and where IMG can provide the most value.",
      linkLabel: "Let's talk →",
      linkHref: "/get-started",
    },
    paired: {
      heading: "Often paired with",
      items: [
        { kind: "service", slug: "walmart-deduction-recovery", text: "Protect the margin the account is generating." },
        { kind: "service", slug: "walmart-data-analytics", text: "Know weekly how the item is really performing." },
        { kind: "service", slug: "walmart-ecommerce", text: "The digital shelf, alongside the physical one." },
      ],
    },
    cta: { heading: "Let's find out whether your product is ready.", buttonLabel: "Get started →" },
  },

  /* ------------------------------------------------------------------
     Data Analytics
     ------------------------------------------------------------------ */
  {
    ...base("walmart-data-analytics"),
    crumb: "DATA ANALYTICS",
    title: "Walmart Supplier Data Analytics & Reporting",
    intro:
      "Walmart provides suppliers with extensive sales, inventory, and operational data. We help turn that information into a clearer view of what is happening across your business—and where attention may be needed.",
    headerTile: {
      label: "OUR WALMART SYSTEMS EXPERTISE",
      items: [
        { text: "Retail Link" },
        { text: "Scintilla" },
        { text: "Supplier One" },
        { text: "NOVA" },
        { text: "And more", muted: true },
      ],
    },
    overview: {
      description:
        "Retail Link, Scintilla, and Supplier One insights — translated into clear, actionable decisions that uncover opportunities and improve performance.",
      audience: "For suppliers who have the data but need help knowing what matters most.",
    },
    body: {
      heading: "What we actually do",
      paragraphs: [
        "Having more data does not necessarily make it easier to manage a Walmart business. Suppliers can have access to thousands of data points across sales, inventory, forecasting, replenishment, eCommerce, and operations without always knowing which ones require attention.",
        "IMG helps make that information useful. We work with our clients to understand performance, identify trends and exceptions, investigate potential issues, and turn the data behind the business into practical next steps.",
      ],
      activities: [
        {
          title: "Sales & inventory performance",
          text: "We monitor item performance, sales trends, inventory, and in-stock to help provide a clear view of how the business is performing.",
        },
        {
          title: "Forecasting & replenishment",
          text: "We evaluate forecasts, inventory flow, and replenishment performance to identify potential shortages, excess inventory, and other issues that may require attention.",
        },
        {
          title: "Item, store & distribution analysis",
          text: "Performance can vary significantly by item, store, market, and region. We analyze those differences to help identify where the business is working and where opportunities or risks may exist.",
        },
        {
          title: "Category & competitive context",
          text: "An item's performance means more when viewed in context. Where appropriate, we help suppliers understand their results alongside broader category and competitive trends.",
        },
        {
          title: "Custom reporting & insights",
          text: "Not every supplier needs the same report. We build reporting around the needs of the business and focus on the information that can support better decisions.",
        },
        {
          title: "Merchant-ready analytics",
          text: "Data also plays an important role in merchant conversations. We help turn performance into a clear business story that can support line reviews, distribution discussions, and ongoing account management.",
        },
      ],
    },
    whoItsFor: {
      label: "WHO IT'S FOR",
      items: [
        "Suppliers that need greater visibility into their Walmart business",
        "Teams with data but limited time or resources to analyze it",
        "Suppliers managing forecasting, in-stock, or inventory challenges",
        "Brands preparing for line reviews or growth conversations",
      ],
    },
    pullCard: {
      label: "THE POINT OF IT",
      heading: "A report is only useful if it helps you understand the business.",
      text: "Our goal is not to give clients more data to sort through. It is to help identify what matters, understand what is driving it, and determine whether action is needed.",
      linkLabel: "Let's talk →",
      linkHref: "/get-started",
    },
    paired: {
      heading: "Often paired with",
      items: [
        { kind: "service", slug: "walmart-sales-management", text: "Take the numbers back to the buyer and grow the account." },
        { kind: "service", slug: "walmart-deduction-recovery", text: "Forecast accuracy is where most OTIF penalties begin." },
        { kind: "service", slug: "walmart-ecommerce", text: "Online performance runs on its own set of numbers." },
      ],
    },
    cta: { heading: "Sitting on data you aren't using? Let's read it together.", buttonLabel: "Get started →" },
  },

  /* ------------------------------------------------------------------
     Deduction Recovery
     ------------------------------------------------------------------ */
  {
    ...base("walmart-deduction-recovery"),
    crumb: "DEDUCTION RECOVERY",
    title: "Walmart Deduction Recovery & Chargeback Disputes",
    intro:
      "Walmart deductions can come from shortages, pricing, allowances, freight, compliance, and many other parts of the business. We help suppliers determine what happened, identify charges that may be disputable, and pursue recovery when the documentation supports it.",
    headerTile: {
      label: "WHAT THIS COVERS",
      items: [
        { text: "Deduction research & validation" },
        { text: "Chargeback disputes" },
        { text: "Shortage & pricing claims" },
        { text: "Compliance deductions" },
        { text: "Dispute documentation" },
        { text: "Recurring issue analysis" },
      ],
    },
    overview: {
      description: "Audit deductions, validate chargebacks, dispute inaccuracies, and recover lost revenue.",
      audience: "For suppliers dealing with recurring, unclear, or potentially invalid deductions.",
      featured: true,
    },
    body: {
      heading: "What we actually do",
      paragraphs: [
        "Not every Walmart deduction is incorrect, and not every charge is worth disputing. The challenge is understanding what caused the deduction, determining whether it is valid, and gathering the information needed to support a dispute when it is not.",
        "IMG helps suppliers work through that process from research through resolution. We review claims, connect information across supplier records and Walmart systems, prepare supporting documentation, track disputes, and look for recurring issues that may be costing the business more than a single deduction.",
      ],
      activities: [
        {
          title: "Deduction review & research",
          text: "We review deductions to understand what occurred, determine whether the charge appears valid, and identify claims that may warrant further action.",
        },
        {
          title: "Documentation & dispute preparation",
          text: "Successful disputes depend on evidence. We help assemble the invoices, proof of delivery, shipment information, correspondence, and other documentation needed to support the claim.",
        },
        {
          title: "Chargeback disputes & follow-up",
          text: "We help prepare, submit, and track disputes through Walmart's deduction processes and follow claims through resolution.",
        },
        {
          title: "Shortage, pricing & compliance claims",
          text: "Different deduction types require different research. We help suppliers investigate shortages, pricing discrepancies, allowances, compliance claims, and other accounts-payable deductions.",
        },
        {
          title: "Recurring issue analysis",
          text: "Recovering money is only part of the opportunity. When the same deductions continue appearing, we investigate the underlying pattern and help determine whether changes in process can reduce future losses.",
        },
      ],
    },
    whoItsFor: {
      label: "WHO IT'S FOR",
      items: [
        "Suppliers with deductions that are not being consistently reviewed",
        "Teams with a backlog of unresolved claims",
        "Brands seeing recurring deduction or chargeback issues",
        "Suppliers looking to strengthen their deduction-management process",
      ],
    },
    pullCard: {
      label: "THE GOAL",
      heading: "The goal isn't a deduction-free Walmart business.",
      text: "It's understanding what you're paying, recovering money when a charge is incorrect, and reducing preventable losses where possible.",
      linkLabel: "Let's talk →",
      linkHref: "/get-started",
    },
    paired: {
      heading: "Often paired with",
      items: [
        { kind: "service", slug: "walmart-sales-management", text: "Grow the account while we protect its margin." },
        { kind: "service", slug: "walmart-data-analytics", text: "Forecast accuracy is where OTIF penalties start." },
        {
          kind: "link",
          eyebrow: "READING",
          title: "Where suppliers lose money →",
          href: "/disputing-walmart-chargebacks",
          text: "Our breakdown of the most disputable deduction types.",
        },
      ],
    },
    cta: { heading: "Send us a deduction report — we'll tell you what's recoverable.", buttonLabel: "Get started →" },
  },

  /* ------------------------------------------------------------------
     eCommerce
     ------------------------------------------------------------------ */
  {
    ...base("walmart-ecommerce"),
    crumb: "ECOMMERCE",
    title: "Walmart.com & Marketplace eCommerce Support",
    intro:
      "Selling online with Walmart involves more than getting an item published. Content, item setup, search visibility, advertising, fulfillment, and ongoing account management can all affect how products perform on the digital shelf. IMG helps suppliers manage and improve their Walmart.com business across both first-party eCommerce and Walmart Marketplace.",
    headerTile: {
      label: "WHAT THIS COVERS",
      items: [
        { text: "Item setup & maintenance" },
        { text: "Content & digital shelf optimization" },
        { text: "Walmart Connect support" },
        { text: "Walmart Marketplace (3P)" },
        { text: "Ratings & reviews" },
        { text: "Ongoing eCommerce management" },
      ],
    },
    overview: {
      description:
        "End-to-end Walmart eCommerce support — from item setup and content optimization to Walmart Connect, Marketplace, and fulfillment.",
      audience: "For suppliers looking to strengthen or expand their presence on Walmart.com.",
    },
    body: {
      heading: "What we actually do",
      paragraphs: [
        "Walmart.com creates opportunities that are different from the physical shelf, but it also comes with its own set of systems, requirements, and day-to-day challenges. A product can be available online while still having incomplete content, item issues, limited visibility, fulfillment challenges, or other problems affecting its performance.",
        "IMG helps suppliers manage those details while keeping the larger business in view. Whether the opportunity is first-party eCommerce, Walmart Marketplace, or a combination of both, we help our clients understand the options, maintain their digital presence, and identify areas that may support continued growth.",
      ],
      activities: [
        {
          title: "Item setup & maintenance",
          text: "We help manage item creation, attributes, variants, categorization, and ongoing maintenance to keep product information accurate and complete.",
        },
        {
          title: "Content & digital shelf optimization",
          text: "Titles, descriptions, images, attributes, and other content all contribute to the customer experience. We help identify content gaps and improve product pages to better represent the item online.",
        },
        {
          title: "Walmart Connect support",
          text: "Advertising can play an important role in driving awareness and traffic. We help suppliers evaluate Walmart Connect opportunities, monitor performance, and make informed decisions about their retail media investment.",
        },
        {
          title: "Walmart Marketplace",
          text: "For some suppliers, Marketplace provides an opportunity to reach Walmart customers through third-party selling. We help brands evaluate whether Marketplace fits their business and support the setup and ongoing management that comes with it.",
        },
        {
          title: "Fulfillment & operational support",
          text: "Marketplace sellers have several ways to fulfill customer orders, including Walmart Fulfillment Services. We help suppliers understand their options and consider how fulfillment fits into the broader economics and requirements of the business.",
        },
        {
          title: "Ongoing eCommerce management",
          text: "The digital shelf changes constantly. We help monitor item health, content, ratings and reviews, availability, and other issues that can affect the customer experience and online performance.",
        },
      ],
    },
    whoItsFor: {
      label: "WHO IT'S FOR",
      items: [
        "Suppliers already selling on Walmart.com that need stronger day-to-day management",
        "Brands considering Walmart Marketplace",
        "Teams without dedicated Walmart eCommerce resources",
        "Suppliers looking to improve their digital shelf presence",
      ],
    },
    pullCard: {
      label: "THE BIG PICTURE",
      heading: "Getting an item online is only the beginning.",
      text: "The goal is to build and maintain a digital presence that accurately represents the product, supports the customer experience, and fits into the supplier's broader Walmart strategy.",
      linkLabel: "Let's talk →",
      linkHref: "/get-started",
    },
    paired: {
      heading: "Often paired with",
      items: [
        { kind: "service", slug: "walmart-sales-management", text: "Online performance strengthens the case at the next line review." },
        { kind: "service", slug: "walmart-data-analytics", text: "Online and in-store numbers read together, not separately." },
        { kind: "service", slug: "walmart-deduction-recovery", text: "Fulfillment errors generate deductions on the digital side too." },
      ],
    },
    cta: { heading: "Live on Walmart.com but not selling? Let's find out why.", buttonLabel: "Get started →" },
  },
];

export function servicePageBySlug(slug: string): ServicePage | undefined {
  return SERVICE_PAGES.find((p) => p.slug === slug);
}
