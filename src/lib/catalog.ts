import { CONTACT } from "@/lib/contact";
import { createSupabaseAdminClient, hasSupabaseAdminEnv } from "@/lib/supabase/admin";
import { createSupabaseServerClient, hasSupabasePublicEnv } from "@/lib/supabase/server";
import type { BlogPostItem, PricingPlanItem, ServiceItem } from "@/lib/types";

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "default-service-01",
    number: "01",
    title: "Website Development",
    description:
      "Fast, mobile-first business websites and landing pages structured to present your offering clearly and turn visitors into direct enquiries.",
    icon_key: "globe",
    form_value: "Website Development",
    discipline: "Editorial · Corporate · Portfolio",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "default-service-02",
    number: "02",
    title: "E-commerce Development",
    description:
      "Complete online stores engineered for frictionless browsing, clear product discovery, and reliable checkout across Indian payment methods.",
    icon_key: "shopping-bag",
    form_value: "E-commerce Development",
    discipline: "Storefront · Payments · Catalogue",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "default-service-03",
    number: "03",
    title: "Custom Software Solutions",
    description:
      "Purpose-built web applications, internal dashboards, and operational tools designed around the exact way your business runs.",
    icon_key: "layout-dashboard",
    form_value: "Custom Software Solutions",
    discipline: "Platforms · Dashboards · APIs",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "default-service-04",
    number: "04",
    title: "Mobile App Development",
    description:
      "End-to-end Android, iOS, and cross-platform applications paired with reliable backend APIs and admin controls.",
    icon_key: "smartphone",
    form_value: "Mobile App Development",
    discipline: "iOS · Android · Cross-platform",
    sort_order: 4,
    is_active: true,
  },
];

export const DEFAULT_PLANS: PricingPlanItem[] = [
  {
    id: "default-plan-01",
    number: "01",
    name: "Starter Static Website",
    price_amount: 5999,
    price_display: "₹5,999",
    price_note: "Delivery in 24–48 hours · No domain",
    features: [
      "2 custom static pages (Home & Contact/About).",
      "Mobile-responsive & fast-loading layout.",
      "Direct WhatsApp & enquiry button integration.",
      "Basic on-page SEO meta tags.",
      "1 round of design revision.",
      "No domain included.",
    ],
    cta: "Start Static Website",
    form_value: "Website Development",
    featured: false,
    tag: null,
    allow_pay: true,
    allow_without_pay: true,
    sort_order: 1,
    is_active: true,
  },
  {
    id: "default-plan-02",
    number: "02",
    name: "Budget-Friendly Website",
    price_amount: 9999,
    price_display: "₹9,999",
    price_note: "Delivery in 48 hours · No domain",
    features: [
      "Up to 5 custom pages.",
      "Mobile-first responsive design.",
      "Direct WhatsApp and enquiry form integration.",
      "Basic on-page SEO and speed optimization.",
      "2 rounds of design revisions.",
      "Delivery in 48 hours.",
      "No domain included.",
    ],
    cta: "Discuss Your Budget",
    form_value: "Website Development",
    featured: false,
    tag: null,
    allow_pay: true,
    allow_without_pay: true,
    sort_order: 2,
    is_active: true,
  },
  {
    id: "default-plan-03",
    number: "03",
    name: "E-commerce Website",
    price_amount: 21999,
    price_display: "₹21,999",
    price_note: "Delivery in 4–6 days · No domain",
    features: [
      "Up to 15 pages and product catalogue setup.",
      "Payment gateway (UPI, Cards, NetBanking) and shipping setup.",
      "Mobile-optimized cart and fast checkout.",
      "3 rounds of revisions.",
      "Delivery in 4–6 days.",
      "No domain included.",
    ],
    cta: "Get a Website Quote",
    form_value: "E-commerce Development",
    featured: true,
    tag: "End-to-end commerce",
    allow_pay: true,
    allow_without_pay: true,
    sort_order: 3,
    is_active: true,
  },
  {
    id: "default-plan-04",
    number: "04",
    name: "Custom Solution",
    price_amount: null,
    price_display: "Let's Talk",
    price_note: "Delivery in 7–14 days · No domain",
    features: [
      "Custom scope and page architecture.",
      "Custom features, dashboards and API integrations.",
      "Performance and security optimization.",
      "Dedicated milestone reviews.",
      "Delivery in 7–14 days.",
      "No domain included.",
    ],
    cta: "Discuss Your Project",
    form_value: "Custom Software Solutions",
    featured: false,
    tag: null,
    allow_pay: false,
    allow_without_pay: true,
    sort_order: 4,
    is_active: true,
  },
  {
    id: "default-plan-05",
    number: "05",
    name: "App Development",
    price_amount: 69999,
    price_display: "₹69,999",
    price_note: "Delivery in 2–4 weeks · No domain",
    features: [
      "End-to-end UI/UX design and app architecture.",
      "Android / iOS / Cross-platform build.",
      "Admin panel and backend API integration.",
      "Milestone-based testing and revisions.",
      "Delivery in 2–4 weeks.",
      "No domain included.",
    ],
    cta: "Discuss App Development",
    form_value: "Mobile App Development",
    featured: false,
    tag: null,
    allow_pay: true,
    allow_without_pay: true,
    sort_order: 5,
    is_active: true,
  },
  {
    id: "default-plan-06",
    number: "06",
    name: "Dynamic Website + App",
    price_amount: 149999,
    price_display: "₹1,49,999",
    price_note: "Delivery in 4–6 weeks · No domain",
    features: [
      "Full dynamic website with admin dashboard & CMS.",
      "Android & iOS cross-platform mobile application.",
      "Shared backend APIs, auth & database sync.",
      "Payment gateway (UPI, Cards, NetBanking) integration.",
      "Milestone-based testing, revisions & launch support.",
      "No domain included.",
    ],
    cta: "Discuss Full Platform",
    form_value: "Mobile App Development",
    featured: false,
    tag: "Web + Mobile",
    allow_pay: true,
    allow_without_pay: true,
    sort_order: 6,
    is_active: true,
  },
];

function normalizePlan(row: Record<string, unknown>): PricingPlanItem {
  const rawFeatures = row.features;
  const features = Array.isArray(rawFeatures)
    ? rawFeatures.map((item) => String(item))
    : [];

  return {
    id: String(row.id),
    number: String(row.number ?? "01"),
    name: String(row.name ?? ""),
    price_amount:
      typeof row.price_amount === "number" ? row.price_amount : null,
    price_display: String(row.price_display ?? "Let's Talk"),
    price_note: String(row.price_note ?? "Starting price"),
    features,
    cta: String(row.cta ?? "Get Started"),
    form_value: String(row.form_value ?? ""),
    featured: Boolean(row.featured),
    tag: row.tag ? String(row.tag) : null,
    allow_pay: Boolean(row.allow_pay),
    allow_without_pay: row.allow_without_pay !== false,
    sort_order: typeof row.sort_order === "number" ? row.sort_order : 0,
    is_active: row.is_active !== false,
  };
}

export async function getActiveServices(): Promise<ServiceItem[]> {
  if (!hasSupabasePublicEnv()) return DEFAULT_SERVICES;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_SERVICES;
    }

    return data as ServiceItem[];
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function getActivePlans(): Promise<PricingPlanItem[]> {
  if (!hasSupabasePublicEnv()) return DEFAULT_PLANS;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("pricing_plans")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_PLANS;
    }

    return data.map((row) => normalizePlan(row as Record<string, unknown>));
  } catch {
    return DEFAULT_PLANS;
  }
}

export async function getPlanByIdFromDb(
  planId: string,
): Promise<PricingPlanItem | null> {
  if (!hasSupabaseAdminEnv()) {
    return DEFAULT_PLANS.find((plan) => plan.id === planId) ?? null;
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("pricing_plans")
    .select("*")
    .eq("id", planId)
    .eq("is_active", true)
    .single();

  if (error || !data) return null;
  return normalizePlan(data as Record<string, unknown>);
}

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    id: "default-blog-01",
    slug: "website-development-cost-in-delhi-india",
    title: "Website Development Cost in Delhi & India (2026 Complete Guide)",
    excerpt:
      "A transparent breakdown of static websites, business sites, e-commerce stores, and custom web platforms — what affects pricing and how to choose the right scope.",
    content:
      "Choosing the right website package in New Delhi starts with matching your business goals to the right technical foundation.\n\n## 1. Starter & Business Websites\nIf you need a fast online presence to capture leads on WhatsApp and Google, a clean 2 to 5 page responsive website is ideal. At Lush Software Development, starter static websites begin at ₹5,999 and multi-page business websites at ₹9,999 with 24–48 hour delivery.\n\n## 2. E-Commerce Stores\nSelling online in India requires smooth mobile browsing, UPI/card checkout via Razorpay, shipping integration, and an easy-to-manage catalogue. Full e-commerce builds typically start around ₹21,999.\n\n## 3. Custom Web Platforms & Apps\nWhen your business needs role-based dashboards, booking engines, or custom workflows, tailored engineering ensures security, speed, and scalability without bloated templates.\n\n- Always verify mobile performance and Core Web Vitals\n- Ensure clean on-page SEO (canonical URLs, sitemap, schema markup)\n- Confirm direct WhatsApp and enquiry tracking from day one",
    category: "Web Development",
    read_time: "4 min read",
    meta_title: "Website Development Cost in Delhi & India (2026 Guide) | Lush",
    meta_description:
      "Transparent website development pricing in New Delhi — static websites, business sites, e-commerce stores & custom web apps.",
    keywords: [
      "Website Development Cost in Delhi",
      "Website Designing Company in Delhi",
      "Business Website Pricing India",
      "Custom Web Development Delhi",
    ],
    is_published: true,
    published_at: "2026-12-01T09:00:00.000Z",
    created_at: "2026-12-01T09:00:00.000Z",
    updated_at: "2026-12-01T09:00:00.000Z",
  },
  {
    id: "default-blog-02",
    slug: "ecommerce-website-with-razorpay-upi-india",
    title: "Building a High-Converting E-Commerce Store in India with UPI & Razorpay",
    excerpt:
      "Why checkout speed, mobile-first product discovery, and native UPI integration decide whether Indian shoppers complete their order.",
    content:
      "More than 75% of Indian e-commerce traffic arrives on mobile devices, where every extra second or confusing form step costs conversions.\n\n## Frictionless Product Discovery\nClean category navigation, instant search, and high-contrast product cards help visitors find what they want in two taps.\n\n## Native UPI & Razorpay Checkout\nIntegrating Razorpay with UPI intent, cards, and netbanking builds immediate buyer trust. Server-side order creation and signature verification also protect your business from tampered amounts.\n\n## Post-Purchase & WhatsApp Follow-Up\n- Automated order confirmation and WhatsApp updates\n- Clean admin dashboard to track payments and inventory\n- SEO-friendly product URLs for organic Google Shopping traffic",
    category: "E-Commerce",
    read_time: "4 min read",
    meta_title: "E-Commerce Website Development with Razorpay & UPI | Lush Delhi",
    meta_description:
      "How to build a fast, high-converting online store in India with UPI, Razorpay, mobile-first UX, and SEO.",
    keywords: [
      "E-commerce Website Development",
      "Online Store Development India",
      "Razorpay UPI Integration",
      "Ecommerce Developer New Delhi",
    ],
    is_published: true,
    published_at: "2026-12-03T09:00:00.000Z",
    created_at: "2026-12-03T09:00:00.000Z",
    updated_at: "2026-12-03T09:00:00.000Z",
  },
  {
    id: "default-blog-03",
    slug: "mobile-app-vs-custom-web-app-for-business",
    title: "Mobile App vs. Custom Web Platform: What Should Your Business Build First?",
    excerpt:
      "A practical framework for founders and teams in Delhi NCR deciding between Android/iOS apps and responsive custom web software.",
    content:
      "Founders often ask whether to launch a native mobile app or a custom web platform first. The answer depends on how frequently users return and what workflows they perform.\n\n## When a Custom Web Platform Wins\n- Customers discover you via Google Search or ads\n- Your team needs internal admin dashboards, CRM, or booking management\n- You want zero app-store friction and instant updates\n\n## When a Mobile App Wins\n- Daily repeat usage, push notifications, or offline workflows\n- Delivery tracking, loyalty programmes, or on-device camera/GPS features\n\nAt Lush Software Development in Greater Kailash-1, New Delhi, we architect both web platforms and cross-platform Android/iOS apps on shared, reliable APIs so you can scale smoothly.",
    category: "Mobile & Strategy",
    read_time: "5 min read",
    meta_title: "Mobile App vs Custom Web App for Business | Lush Software Development",
    meta_description:
      "Should you build a mobile app or a custom web platform first? Practical advice from Lush Software Development, New Delhi.",
    keywords: [
      "Mobile App Development Company Delhi",
      "Custom Web Solutions India",
      "Android iOS App Development",
      "Software Company Greater Kailash",
    ],
    is_published: true,
    published_at: "2026-12-05T09:00:00.000Z",
    created_at: "2026-12-05T09:00:00.000Z",
    updated_at: "2026-12-05T09:00:00.000Z",
  },
];

function normalizeBlog(row: Record<string, unknown>): BlogPostItem {
  const rawKeywords = row.keywords;
  const keywords = Array.isArray(rawKeywords)
    ? rawKeywords.map((item) => String(item).trim()).filter(Boolean)
    : typeof rawKeywords === "string"
      ? rawKeywords
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt ?? ""),
    content: String(row.content ?? ""),
    category: String(row.category ?? "Web Development"),
    read_time: String(row.read_time ?? "4 min read"),
    meta_title: row.meta_title ? String(row.meta_title) : null,
    meta_description: row.meta_description ? String(row.meta_description) : null,
    keywords,
    is_published: row.is_published !== false,
    published_at: String(row.published_at ?? row.created_at ?? new Date().toISOString()),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? row.created_at ?? new Date().toISOString()),
  };
}

export async function getPublishedBlogs(): Promise<BlogPostItem[]> {
  if (!hasSupabasePublicEnv()) return DEFAULT_BLOG_POSTS;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return DEFAULT_BLOG_POSTS;
    }

    return data.map((row) => normalizeBlog(row as Record<string, unknown>));
  } catch {
    return DEFAULT_BLOG_POSTS;
  }
}

export async function getBlogBySlug(slug: string): Promise<BlogPostItem | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  if (!hasSupabasePublicEnv()) {
    return DEFAULT_BLOG_POSTS.find((post) => post.slug === cleanSlug) ?? null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", cleanSlug)
      .eq("is_published", true)
      .single();

    if (error || !data) {
      return DEFAULT_BLOG_POSTS.find((post) => post.slug === cleanSlug) ?? null;
    }

    return normalizeBlog(data as Record<string, unknown>);
  } catch {
    return DEFAULT_BLOG_POSTS.find((post) => post.slug === cleanSlug) ?? null;
  }
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function buildWhatsAppEnquiryUrl(params: {
  name: string;
  email: string;
  phone: string;
  service: string;
  planName?: string | null;
  amountInr?: number | null;
  paymentMode: "pay" | "without_pay";
  paymentStatus?: string;
  razorpayPaymentId?: string | null;
  message: string;
}): string {
  const lines = [
    `*New Project Enquiry — Lush Software Development*`,
    ``,
    `*Name:* ${params.name}`,
    `*Email:* ${params.email}`,
    `*Phone:* ${params.phone}`,
    `*Service:* ${params.service}`,
  ];

  if (params.planName) {
    lines.push(`*Selected Plan:* ${params.planName}`);
  }

  if (params.paymentMode === "pay") {
    const amountText =
      typeof params.amountInr === "number" ? formatInr(params.amountInr) : "N/A";
    lines.push(`*Payment Mode:* Pay Now (${amountText})`);
    if (params.paymentStatus) {
      lines.push(`*Payment Status:* ${params.paymentStatus.toUpperCase()}`);
    }
    if (params.razorpayPaymentId) {
      lines.push(`*Payment ID:* ${params.razorpayPaymentId}`);
    }
  } else {
    lines.push(`*Payment Mode:* Without Pay (Free Enquiry)`);
  }

  lines.push(``, `*Project Details:*`, params.message);

  return `${CONTACT.whatsappHref}?text=${encodeURIComponent(lines.join("\n"))}`;
}
