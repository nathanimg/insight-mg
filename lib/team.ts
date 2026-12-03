export type TeamMember = {
  slug: string;
  name: string;
  /** Title exactly as in the bios (title case). */
  title: string;
  /** Mono label on cards (upper case). */
  titleLabel: string;
  image: string;
  imageAlt: string;
  linkedin: string;
  /** One-liner on the Home page team cards (client copy, final). */
  summary: string;
  /** Full bio paragraphs for /our-team (client copy, final). */
  bio: string[];
  /**
   * Optional credentials line that follows the bio on /our-team. The reference
   * sets it smaller and muted (15px, --text-muted) than the bio paragraphs.
   */
  education?: string;
  /** Highlights box on /our-team: a mono label and one paragraph (client copy, final). */
  highlights: { label: string; text: string };
};

export const TEAM: TeamMember[] = [
  {
    slug: "jamie-grace",
    name: "Jamie Grace",
    title: "Founder, President & CEO",
    titleLabel: "FOUNDER, PRESIDENT & CEO",
    image: "/assets/team-jamie.jpg",
    imageAlt: "Jamie Grace, Founder, President and CEO of InSIGHT Management Group",
    linkedin: "https://www.linkedin.com/in/jamiegrace/",
    summary: "30+ years in retail — from stocking shelves to senior leadership across operations and merchandising.",
    bio: [
      "Jamie Grace is the Founder, President, and CEO of IMG, bringing more than 30 years of retail experience to the company. His career began on the front lines of retail, stocking shelves and working as a cashier, and progressed to senior leadership roles across both operations and merchandising. Throughout his career, Jamie has led high-performing teams, managed multibillion-dollar P&Ls, and successfully launched and developed multiple companies and brands.",
      "Jamie has a proven track record in long-term strategy, brand and product development, team building, and cultivating strong partnerships. With a relentless focus on the customer, he has worked alongside supplier partners to bring hundreds of products to the retail market. His leadership is grounded in integrity, accountability, and trust—qualities that have earned him the confidence of executive leaders and business partners throughout his career.",
    ],
    education:
      "Jamie holds a bachelor’s degree in Business Management and a master’s degree in Corporate Innovation and Entrepreneurship from Penn State University.",
    highlights: {
      label: "OUTSIDE OF WORK",
      text: "Jamie has been married to his wife for more than 30 years, and together they have three children. Outside of work, he dedicates much of his time to his family and church. He enjoys just about any sport and has recently taken on the challenge of improving his golf game—with mixed results. Jamie and his wife are also self-proclaimed Disney geeks, so there’s a pretty good chance you might run into them at Walt Disney World.",
    },
  },
  {
    slug: "lori-mcnitt-price",
    name: "Lori McNitt Price",
    title: "Director of National Accounts",
    titleLabel: "DIRECTOR OF NATIONAL ACCOUNTS",
    image: "/assets/team-lori.jpg",
    imageAlt: "Lori McNitt Price, Director of National Accounts",
    linkedin: "https://www.linkedin.com/in/lori-mcnitt-price-314876107/",
    summary: "16+ years in Walmart merchandising, most recently Director / Senior Buying Manager across Personal Care and OTC.",
    bio: [
      "Lori McNitt Price is the Director of National Accounts for IMG, bringing more than 16 years of merchandising experience at Walmart, where she built her career managing a diverse range of categories and businesses. Most recently, she served as a Director/Senior Buying Manager, managing 14 categories across Personal Care and Over-the-Counter Pharmacy. Throughout her career, Lori has managed seasonal businesses, imported products, private brands, major product launches, and Rx-to-OTC switches.",
      "Lori draws on that experience to help supplier partners better understand their businesses, identify opportunities, and navigate the complexities of working with Walmart. She is passionate about leveraging category insights, consumer trends, and product innovation to better understand and serve the customer. She enjoys digging into the details of a business to uncover opportunities that drive meaningful results.",
    ],
    education: "Lori holds a bachelor’s degree in Business Administration and Marketing from Oklahoma State University.",
    highlights: {
      label: "OUTSIDE OF WORK",
      text: "Originally from Northwest Arkansas, Lori enjoys spending time outdoors and stays busy with her two boys.",
    },
  },
  {
    slug: "nathan-grace",
    name: "Nathan Grace",
    title: "Director of Operations",
    titleLabel: "DIRECTOR OF OPERATIONS",
    image: "/assets/team-nathan.jpg",
    imageAlt: "Nathan Grace, Director of Operations",
    linkedin: "https://www.linkedin.com/in/n-grace/",
    summary: "Day-to-day management, analytics, and operations across Retail Link, Scintilla, Supplier One, and NOVA.",
    bio: [
      "Nathan Grace is the Director of Operations for IMG, where he helps oversee the day-to-day management, analytics, and operational support of clients’ Walmart businesses. His retail career began at the store level and has grown to include experience in eCommerce, marketing, financial services, business analytics, and retail operations across multiple retailers.",
      "Earlier in his career, Nathan worked for a major West Coast retailer, where he served as a bridge between the eCommerce and Marketing teams, organized product data for online advertising and promotions, and helped train and lead a team responsible for collecting vendor content for the retailer’s website. Since joining IMG, his work has become increasingly focused on the Walmart supplier ecosystem. He has extensive hands-on experience with Retail Link, Scintilla, Supplier One, NOVA, and more.",
    ],
    education: "Nathan holds a bachelor’s degree in Entrepreneurial Management from Brigham Young University–Idaho.",
    highlights: {
      label: "OUTSIDE OF WORK",
      text: "Nathan and his wife have been married since 2018 and have two children. Outside of work, he enjoys playing guitar, watching Marvel movies and shows, and playing games of just about any kind. He is also an avid roller coaster enthusiast.",
    },
  },
  {
    slug: "ashley-cale",
    name: "Ashley Cale",
    title: "Operations Manager",
    titleLabel: "OPERATIONS MANAGER",
    image: "/assets/team-ashley.jpg",
    imageAlt: "Ashley Cale, Operations Manager",
    linkedin: "https://www.linkedin.com/in/ashley-cale/",
    summary: "Inventory, forecasting, EDI, and deduction resolution — the operational detail that keeps accounts running.",
    bio: [
      "Ashley Cale is the Operations Manager for IMG, where she supports clients through inventory management, forecasting, EDI, deductions and dispute resolution, and day-to-day operational needs. She has a background in mortgage lending, banking operations, and retail supplier support. Throughout her career, she has enjoyed helping customers solve problems, improving processes, and finding ways to make day-to-day operations run more efficiently.",
      "Ashley values strong communication, organization, and building lasting relationships. She is committed to providing dependable support and helping clients navigate the ever-changing retail landscape.",
    ],
    highlights: {
      label: "OUTSIDE OF WORK",
      text: "A lifelong Northwest Arkansas resident, Ashley enjoys spending time with her husband and their two children. Whether they're exploring the outdoors, traveling, or simply enjoying time together at home, family is at the center of her life. She also enjoys caring for her animals and is always eager to learn new skills and take on new challenges.",
    },
  },
];
