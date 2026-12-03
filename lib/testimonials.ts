/**
 * Client testimonials (client copy, final).
 * Attribution is role + industry only — never names or company names.
 */
export type Testimonial = { quote: string; role: string; industry: string };

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Since partnering with InSIGHT Management Group in 2023, our retail expansion has scaled to incredible new heights. After executing a successful debut in 2,800 Walmart stores in 2024, IMG spearheaded our product range expansion to secure representation across 4,500 stores by 2025. Is IMG more than just an extension of our brand? Absolutely — they are a powerful driving force behind our growth.",
    role: "Head of Global Retail",
    industry: "Beauty & Personal Care Brand",
  },
  {
    quote:
      "InSIGHT Management Group handles our Walmart account operations and logistics end-to-end — buyer communication, line review prep, the details that make or break a season. They know that retailer well, and it shows in our results there. A genuinely valuable partnership for us.",
    role: "Executive Vice President",
    industry: "Seasonal Décor Brand",
  },
  {
    quote:
      "InSIGHT Management Group has been an invaluable partner in growing our retail business. Their strong retailer relationships, market knowledge, responsiveness, and commitment to our brand deliver meaningful results. We truly value their expertise, professionalism, and dedication to our success.",
    role: "Director of Sales",
    industry: "Digestive Health & Wellness Brand",
  },
  {
    quote:
      "Working with InSIGHT Management Group has been a great experience. They consistently provide thoughtful insights and practical solutions that help us navigate challenges and identify opportunities for growth. We truly appreciate the partnership and look forward to continuing to work together.",
    role: "President / CEO",
    industry: "Medical & Wellness Products Brand",
  },
  {
    quote:
      "It is a great pleasure working with InSIGHT Management and their team. They are extremely knowledgeable and always willing and able to help. Their professionalism, dedication, and excellent service make every experience a great one.",
    role: "Customer Service Manager",
    industry: "Pharmaceutical Manufacturer",
  },
];
