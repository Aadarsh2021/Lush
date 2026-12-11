import { CONTACT } from "@/lib/contact";
import { hasDatabaseEnv, parseJsonField, queryRows } from "@/lib/db";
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

function toIsoString(value: unknown, fallback?: string): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value.trim()) return value;
  return fallback ?? new Date().toISOString();
}

function normalizeService(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id),
    number: String(row.number ?? "01"),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    icon_key: String(row.icon_key ?? "globe"),
    form_value: String(row.form_value ?? ""),
    discipline: String(row.discipline ?? ""),
    sort_order: typeof row.sort_order === "number" ? row.sort_order : Number(row.sort_order ?? 0),
    is_active: row.is_active !== false && row.is_active !== 0,
  };
}

function normalizePlan(row: Record<string, unknown>): PricingPlanItem {
  const parsedFeatures = parseJsonField<unknown[]>(row.features, []);
  const features = Array.isArray(parsedFeatures)
    ? parsedFeatures.map((item) => String(item))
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
    allow_without_pay: row.allow_without_pay !== false && row.allow_without_pay !== 0,
    sort_order: typeof row.sort_order === "number" ? row.sort_order : Number(row.sort_order ?? 0),
    is_active: row.is_active !== false && row.is_active !== 0,
  };
}

export async function getActiveServices(): Promise<ServiceItem[]> {
  if (!hasDatabaseEnv()) return DEFAULT_SERVICES;

  try {
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT id, number, title, description, icon_key, form_value, discipline, sort_order, is_active
       FROM services
       WHERE is_active = 1
       ORDER BY sort_order ASC`,
    );

    if (!rows || rows.length === 0) {
      return DEFAULT_SERVICES;
    }

    return rows.map(normalizeService);
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function getActivePlans(): Promise<PricingPlanItem[]> {
  if (!hasDatabaseEnv()) return DEFAULT_PLANS;

  try {
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT id, number, name, price_amount, price_display, price_note, features, cta, form_value, featured, tag, allow_pay, allow_without_pay, sort_order, is_active
       FROM pricing_plans
       WHERE is_active = 1
       ORDER BY sort_order ASC`,
    );

    if (!rows || rows.length === 0) {
      return DEFAULT_PLANS;
    }

    return rows.map(normalizePlan);
  } catch {
    return DEFAULT_PLANS;
  }
}

export async function getPlanByIdFromDb(
  planId: string,
): Promise<PricingPlanItem | null> {
  if (!hasDatabaseEnv()) {
    return DEFAULT_PLANS.find((plan) => plan.id === planId) ?? null;
  }

  const rows = await queryRows<Record<string, unknown>>(
    `SELECT * FROM pricing_plans WHERE id = ? AND is_active = 1 LIMIT 1`,
    [planId],
  );

  if (!rows || rows.length === 0) return null;
  return normalizePlan(rows[0]);
}

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    id: "default-blog-01",
    slug: "website-development-cost-in-delhi-india",
    title: "Website Development Cost in Delhi & India (2026 Complete Pricing Guide)",
    excerpt:
      "A complete 2026 breakdown of website development cost in New Delhi & India — static websites (₹5,999), business sites (₹9,999), e-commerce stores (₹21,999), and custom web apps.",
    content:
      "If you are searching for the real website development cost in Delhi or anywhere in India in 2026, pricing can feel confusing — quotes range anywhere from ₹3,000 templates to ₹2,50,000 agency builds. At Lush Software Development in Greater Kailash-1, New Delhi, we believe founders and business owners deserve transparent pricing before a single line of code is written.\n\n## 1. Starter Static Website (Starting ₹5,999 · 24–48 Hours)\nBest for local businesses, clinics, consultants, and startups that need a fast, credible online presence quickly. Includes 2 custom pages (Home and About/Contact), mobile-responsive layout, direct WhatsApp & call integration, basic on-page SEO meta tags, and 1 round of design revision.\n\n## 2. Business & Corporate Website (Starting ₹9,999 · 48 Hours)\nDesigned for growing companies that want to rank on Google and convert ad traffic into enquiries. Includes up to 5 custom-designed pages, mobile-first performance optimization, direct WhatsApp and enquiry form integration, on-page SEO structure, and 2 rounds of revisions.\n\n## 3. E-Commerce Website Development (Starting ₹21,999 · 4–6 Days)\nBuilt for D2C brands and retail stores selling online across India. Includes up to 15 pages and product catalogue setup, Razorpay payment gateway (UPI, Cards, NetBanking), shipping integration, mobile-optimized cart and fast checkout, and 3 rounds of revisions.\n\n## 4. Custom Web Solutions & Business Platforms\nWhen off-the-shelf websites are not enough — such as booking engines, internal CRM dashboards, client portals, or SaaS tools — custom Next.js and database engineering gives you full control over speed, security, and scalability.\n\n## What Actually Affects Website Cost in Delhi NCR?\n- Number of custom page layouts and interactive sections\n- Payment gateway (Razorpay/UPI), admin dashboard, or real-time database needs\n- Technical SEO setup (canonical URLs, sitemap.xml, schema markup, Core Web Vitals)\n- Domain and hosting (keep in mind: domain registration is always billed separately so you retain 100% ownership)\n\n## How to Choose the Right Website Designing Company in Delhi\n- Check live mobile speed and real production sites — not just screenshots\n- Confirm whether SEO tags, robots.txt, and sitemap.xml are included by default\n- Ensure your enquiries go directly to your dashboard and WhatsApp without middlemen\n\n## Frequently Asked Questions\n- How fast can my website go live? Starter and business websites launch in 24–48 hours; e-commerce stores take 4–6 days.\n- Is a domain included in the package? No, domains are purchased in your own name so you keep full ownership.\n- Can I upgrade later? Yes — every Lush build is modular so you can add e-commerce, blogs, or an admin panel anytime.\n\nReady to get an exact quote? Call or WhatsApp Lush Software Development at +91 79999 99477 or email info@lushsoftwaredevelopment.com.",
    image_url: "/images/architecture.webp",
    category: "Web Development",
    read_time: "6 min read",
    meta_title: "Website Development Cost in Delhi & India (2026 Guide) | Lush",
    meta_description:
      "Compare website development cost in Delhi & India (2026): static websites from ₹5,999, business sites ₹9,999, e-commerce ₹21,999 & custom web apps.",
    keywords: [
      "Website Development Cost in Delhi",
      "Website Designing Company in Delhi",
      "Website Development Company in New Delhi",
      "Business Website Pricing India",
      "Custom Web Development Delhi",
      "Lush Software Development",
    ],
    is_published: true,
    published_at: "2026-12-01T09:00:00.000Z",
    created_at: "2026-12-01T09:00:00.000Z",
    updated_at: "2026-12-08T09:00:00.000Z",
  },
  {
    id: "default-blog-02",
    slug: "ecommerce-website-with-razorpay-upi-india",
    title: "Building a High-Converting E-Commerce Store in India with UPI & Razorpay",
    excerpt:
      "Learn how Indian D2C brands and retailers increase checkout conversions with mobile-first UX, native UPI & Razorpay payments, server-side security, and technical SEO.",
    content:
      "More than 75% of e-commerce traffic in India comes from smartphones. Yet most online stores lose ready-to-buy shoppers because of slow pages, cluttered product grids, or clunky checkout flows. Building a high-converting e-commerce website in India requires engineering specifically for Indian buyers and mobile networks.\n\n## 1. Mobile-First Product Discovery\nShoppers decide in the first 3 seconds whether they trust your store. Clean typography, crisp product photography, clear INR pricing, and effortless category navigation keep visitors browsing instead of bouncing back to marketplaces.\n\n## 2. Native UPI & Razorpay Checkout Integration\nIn India, UPI accounts for the majority of digital transactions. Integrating Razorpay with instant UPI intent (Google Pay, PhonePe, Paytm), credit/debit cards, and netbanking removes checkout friction.\n\n- Server-side order creation so product prices are always verified from your database\n- Cryptographic HMAC-SHA256 signature verification before confirming any paid order\n- Instant order confirmation and WhatsApp notification so buyers feel confident immediately\n\n## 3. Technical SEO for Organic Product Traffic\nPaid ads get expensive quickly if your store does not rank organically. Every e-commerce website built by Lush Software Development includes clean URLs, fast Core Web Vitals, structured metadata, and an auto-updating XML sitemap so Google indexes your pages cleanly.\n\n## 4. Admin Control & Inventory Visibility\nA great storefront needs an equally clear backend. Managing products, pricing plans, enquiries, and payment statuses from one real-time admin dashboard saves hours every week.\n\n## Frequently Asked Questions\n- How much does an e-commerce website cost in Delhi? Packages at Lush Software Development start at ₹21,999 with Razorpay payment gateway and shipping setup.\n- How long does launch take? Most stores launch in 4 to 6 days.\n- Do you support UPI, Cards, and NetBanking? Yes, full Razorpay checkout is included.\n\nPlanning to launch or upgrade your online store? Reach out to Lush Software Development in Greater Kailash-1, New Delhi at +91 79999 99477 or info@lushsoftwaredevelopment.com.",
    image_url: "/images/cosmetics.webp",
    category: "E-Commerce",
    read_time: "5 min read",
    meta_title: "E-Commerce Website Development with Razorpay & UPI | Lush Delhi",
    meta_description:
      "Build a high-converting e-commerce website in India with native UPI, Razorpay checkout, mobile-first UX, and SEO. Starting ₹21,999 in New Delhi.",
    keywords: [
      "E-commerce Website Development",
      "E-commerce Website Development Company in Delhi",
      "Online Store Development India",
      "Razorpay UPI Integration",
      "Ecommerce Developer New Delhi",
    ],
    is_published: true,
    published_at: "2026-12-03T09:00:00.000Z",
    created_at: "2026-12-03T09:00:00.000Z",
    updated_at: "2026-12-08T09:00:00.000Z",
  },
  {
    id: "default-blog-03",
    slug: "mobile-app-vs-custom-web-app-for-business",
    title: "Mobile App vs. Custom Web Platform: What Should Your Business Build First?",
    excerpt:
      "A practical decision guide for startups and businesses in Delhi NCR & India comparing Android/iOS mobile apps vs. custom web platforms on cost, speed, and ROI.",
    content:
      "One of the most common questions founders ask Lush Software Development in New Delhi is whether to invest first in an Android/iOS mobile app or a custom web platform. Building the wrong one first wastes months of budget — here is a clear framework to decide.\n\n## When a Custom Web Platform Should Come First\nA modern web application (built with Next.js and cloud databases like Supabase) works on every phone, tablet, and desktop browser with zero app-store downloads.\n\n- Customers find you through Google Search, Google Maps, or Google Ads\n- You need custom admin dashboards, booking systems, CRM workflows, or client portals\n- You want faster launch timelines (days/weeks instead of months) and lower initial cost\n- You want instant updates without waiting for Play Store or App Store approvals\n\n## When a Mobile App (Android & iOS) Wins\nA dedicated mobile app becomes essential once you have repeat daily users or device-level workflows.\n\n- Push notifications for order updates, reminders, or retention\n- Live GPS tracking, camera scanning, or offline field operations\n- Loyalty programmes, marketplaces, or high-frequency consumer habits\n\n## The Smartest Strategy: Shared Backend Architecture\nYou do not have to choose blindly. At Lush Software Development (Greater Kailash-1, New Delhi), we design clean REST APIs and scalable databases so your custom web platform can launch first, and your Android/iOS app can plug into the exact same backend when you are ready to scale.\n\n## Frequently Asked Questions\n- Which is cheaper to launch first? A custom web platform is almost always faster and more cost-effective for v1 validation.\n- Can a web app work well on mobile phones? Yes — mobile-first web apps feel instantaneous and convert directly to WhatsApp or UPI checkout.\n- Do you build both web platforms and mobile apps? Yes, we engineer custom web solutions as well as Android, iOS, and cross-platform mobile apps.\n\nWant help choosing the right roadmap? Talk to our studio at +91 79999 99477 or info@lushsoftwaredevelopment.com.",
    image_url: "/images/interior.webp",
    category: "Mobile & Strategy",
    read_time: "6 min read",
    meta_title: "Mobile App vs Custom Web App for Business | Lush Software Development",
    meta_description:
      "Should your business build a mobile app or a custom web platform first? Compare cost, SEO, and ROI with Lush Software Development, New Delhi.",
    keywords: [
      "Mobile App Development Company Delhi",
      "Custom Web Solutions India",
      "Android iOS App Development",
      "Custom Software Development New Delhi",
      "Software Company Greater Kailash",
    ],
    is_published: true,
    published_at: "2026-12-05T09:00:00.000Z",
    created_at: "2026-12-05T09:00:00.000Z",
    updated_at: "2026-12-08T09:00:00.000Z",
  },
  {
    id: "default-blog-04",
    slug: "how-to-rank-business-website-on-google-delhi-ncr",
    title: "How to Rank Your Business Website on Google in Delhi NCR (2026 Local SEO Guide)",
    excerpt:
      "A step-by-step local SEO playbook for businesses in Delhi NCR — technical speed, schema markup, Google Business Profile signals, and high-intent service pages.",
    content:
      "Launching a website is only half the job — ranking on the first page of Google when customers in Delhi NCR search for your service is what drives consistent organic leads without paying for every click.\n\n## 1. Fix Your Technical Foundation First\nGoogle rewards websites that load fast on 4G mobile networks and follow clean crawlability standards.\n\n- Single canonical HTTPS URL (redirecting HTTP and duplicate hosts cleanly)\n- Dynamic XML sitemap and robots.txt blocking private admin routes\n- Clean semantic headings (one H1 per page, clear H2 sections)\n- Fast mobile Core Web Vitals with optimized WebP/SVG assets\n\n## 2. Add LocalBusiness & Service JSON-LD Schema\nStructured data tells Google your exact business name, Greater Kailash-1 / New Delhi address, phone number, and service catalogue. At Lush Software Development, every website ships with JSON-LD schema and Open Graph metadata out of the box.\n\n## 3. Connect Your Website to Google Business Profile\nKeep your Name, Address, and Phone (NAP) identical across your website footer, schema markup, and Google Business Profile. Publish regular updates and link directly to your service or blog pages.\n\n## 4. Publish Location & Problem-Focused Blog Articles\nInstead of generic posts, write detailed guides answering real buyer questions — pricing, timelines, comparisons, and checklists specific to Delhi NCR and India.\n\n## Frequently Asked Questions\n- How long does local SEO take to show results? Initial indexing happens in days; competitive keyword movement typically builds over 4–12 weeks.\n- Do Lush websites come SEO-ready? Yes — canonical tags, sitemap.xml, robots.txt, and JSON-LD schema are built in from day one.\n\nWant an SEO-ready website built for Google rankings? Call or WhatsApp +91 79999 99477 or email info@lushsoftwaredevelopment.com.",
    image_url: "/images/silk.webp",
    category: "SEO & Growth",
    read_time: "5 min read",
    meta_title: "Rank Business Website on Google in Delhi NCR (2026 SEO Guide) | Lush",
    meta_description:
      "Practical local SEO guide for Delhi NCR businesses: technical speed, JSON-LD schema, Google Business Profile, and content strategy.",
    keywords: [
      "SEO Friendly Website Development Delhi",
      "Local SEO for Business Website India",
      "Google Ranking Website Design Delhi NCR",
      "Core Web Vitals Optimization India",
    ],
    is_published: true,
    published_at: "2026-12-06T09:00:00.000Z",
    created_at: "2026-12-06T09:00:00.000Z",
    updated_at: "2026-12-08T09:00:00.000Z",
  },
  {
    id: "default-blog-05",
    slug: "custom-crm-booking-dashboard-for-indian-businesses",
    title: "Why Growing Businesses Need a Custom Booking & Admin Dashboard Instead of Spreadsheets",
    excerpt:
      "How replacing manual Excel sheets with a custom web dashboard eliminates missed enquiries, tracks Razorpay payments in real time, and saves hours every week.",
    content:
      "Most growing service businesses start by tracking leads in WhatsApp chats and Excel spreadsheets. That works for 5 enquiries a week — but as soon as ad campaigns or Google traffic scale up, leads get lost, follow-ups are delayed, and payment tracking turns messy.\n\n## Signs You Have Outgrown Spreadsheets\n- Multiple team members editing different copies of the same enquiry sheet\n- No instant visibility into which leads are new, contacted, or closed\n- Manual reconciliation between Razorpay payments and client enquiries\n- Updating service prices or packages requires calling a developer every time\n\n## What a Custom Admin Dashboard Solves\nAt Lush Software Development in New Delhi, our custom web platforms pair a fast public website with a secure, role-protected studio dashboard:\n\n- Real-time enquiry and payment sync (backed by PostgreSQL / Supabase)\n- One-click status updates, search filters, pagination, and CSV export\n- Live control over services, pricing plans, and SEO blog posts\n- Direct one-tap WhatsApp reply links pre-filled with the client's name and project\n\n## Built for Speed, Security & Ownership\nUnlike expensive SaaS subscriptions with per-user fees, a custom web dashboard belongs to your business, enforces strict server-side authentication, and scales cleanly as your team grows.\n\n## Frequently Asked Questions\n- Can I manage pricing and blogs myself without coding? Yes — our admin panel lets you update plans, services, and blogs in real time.\n- Is my business data secure? Yes — protected by HTTP-only signed sessions, rate limiting, and database row-level security.\n\nReady to automate your workflow? Contact Lush Software Development at +91 79999 99477 or info@lushsoftwaredevelopment.com.",
    image_url: "/images/architecture.webp",
    category: "Custom Software",
    read_time: "5 min read",
    meta_title: "Custom Booking & Admin Dashboard Development India | Lush",
    meta_description:
      "Replace manual spreadsheets with a custom web dashboard, real-time enquiry & Razorpay payment tracking. Built in New Delhi.",
    keywords: [
      "Custom Web Solutions Delhi",
      "Custom Admin Dashboard Development",
      "Booking System Development India",
      "Business Automation Software New Delhi",
    ],
    is_published: true,
    published_at: "2026-12-07T09:00:00.000Z",
    created_at: "2026-12-07T09:00:00.000Z",
    updated_at: "2026-12-08T09:00:00.000Z",
  },
  {
    id: "default-blog-06",
    slug: "whatsapp-business-website-integration-for-leads",
    title: "How Direct WhatsApp Integration Doubles Website Lead Conversions in India",
    excerpt:
      "Why Indian customers prefer instant WhatsApp conversations over slow email forms — and how combining dashboard logging with pre-filled WhatsApp messages wins more clients.",
    content:
      "In India, buyers rarely wait 24 hours for an email reply. When a prospect visits your website from Google Search or an ad, they want immediate clarity on pricing, timeline, and next steps. Direct WhatsApp integration bridges that gap instantly.\n\n## Why Email-Only Contact Forms Lose Leads\nStandard contact forms feel like a black hole — visitors submit their details and have no idea if anyone read them. By the time a team replies the next day, the customer has already contacted two competitors.\n\n## The Dual-Delivery Pattern (Dashboard + WhatsApp)\nAt Lush Software Development, we engineer a dual-delivery enquiry flow that gives you both reliability and speed:\n\n- Every enquiry is validated and saved securely to your studio admin dashboard first\n- Immediately after saving, a pre-filled WhatsApp message opens with the client's name, selected service, plan, and project details\n- Even if a browser blocks popups, a clear fallback button lets the visitor open the pre-filled WhatsApp chat in one tap\n- For paid bookings via Razorpay, the WhatsApp summary automatically includes the verified payment ID and amount\n\n## Best Practices for High-Converting WhatsApp Buttons\n- Keep a subtle floating WhatsApp button accessible on both mobile and desktop\n- Pre-fill context (service or plan name) so you never have to ask 'Hi, what are you looking for?'\n- Track every submission in your database so zero leads slip through\n\n## Frequently Asked Questions\n- Is WhatsApp integration included in Lush starter plans? Yes — even our ₹5,999 Starter Static Website includes direct WhatsApp integration.\n- Can we combine Razorpay Pay Now with WhatsApp? Yes — verified payments automatically generate a confirmation WhatsApp summary.\n\nWant this dual WhatsApp + dashboard flow on your website? Message or call +91 79999 99477 or email info@lushsoftwaredevelopment.com.",
    image_url: "/images/cosmetics.webp",
    category: "Conversion & UX",
    read_time: "5 min read",
    meta_title: "WhatsApp Business Website Integration for More Leads | Lush Delhi",
    meta_description:
      "Double website lead conversions in India with dual WhatsApp + admin dashboard enquiry integration and Razorpay checkout. Lush New Delhi.",
    keywords: [
      "WhatsApp Integration for Business Website",
      "Lead Generation Website Design India",
      "Website with WhatsApp Enquiry Form",
      "Lush Software Development New Delhi",
    ],
    is_published: true,
    published_at: "2026-12-08T09:00:00.000Z",
    created_at: "2026-12-08T09:00:00.000Z",
    updated_at: "2026-12-08T09:00:00.000Z",
  },
];

function normalizeBlog(row: Record<string, unknown>): BlogPostItem {
  const parsedKeywords = parseJsonField<unknown>(row.keywords, []);
  const keywords = Array.isArray(parsedKeywords)
    ? parsedKeywords.map((item) => String(item).trim()).filter(Boolean)
    : typeof row.keywords === "string"
      ? row.keywords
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
    image_url: row.image_url ? String(row.image_url) : null,
    category: String(row.category ?? "Web Development"),
    read_time: String(row.read_time ?? "4 min read"),
    meta_title: row.meta_title ? String(row.meta_title) : null,
    meta_description: row.meta_description ? String(row.meta_description) : null,
    keywords,
    is_published: row.is_published !== false && row.is_published !== 0,
    published_at: toIsoString(row.published_at ?? row.created_at),
    created_at: toIsoString(row.created_at),
    updated_at: toIsoString(row.updated_at ?? row.created_at),
  };
}

export async function getPublishedBlogs(): Promise<BlogPostItem[]> {
  if (!hasDatabaseEnv()) return DEFAULT_BLOG_POSTS;

  try {
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT id, slug, title, excerpt, content, image_url, category, read_time, meta_title, meta_description, keywords, is_published, published_at, created_at, updated_at
       FROM blog_posts
       WHERE is_published = 1
       ORDER BY published_at DESC`,
    );

    if (!rows || rows.length === 0) {
      return DEFAULT_BLOG_POSTS;
    }

    return rows.map(normalizeBlog);
  } catch {
    return DEFAULT_BLOG_POSTS;
  }
}

export async function getBlogBySlug(slug: string): Promise<BlogPostItem | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  if (!hasDatabaseEnv()) {
    return DEFAULT_BLOG_POSTS.find((post) => post.slug === cleanSlug) ?? null;
  }

  try {
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1 LIMIT 1`,
      [cleanSlug],
    );

    if (!rows || rows.length === 0) {
      return DEFAULT_BLOG_POSTS.find((post) => post.slug === cleanSlug) ?? null;
    }

    return normalizeBlog(rows[0]);
  } catch {
    return DEFAULT_BLOG_POSTS.find((post) => post.slug === cleanSlug) ?? null;
  }
}

export async function getPublishedBlogSlugs(): Promise<
  Array<{ slug: string; updated_at: string; published_at: string }>
> {
  if (!hasDatabaseEnv()) {
    return DEFAULT_BLOG_POSTS.map((p) => ({
      slug: p.slug,
      updated_at: p.updated_at,
      published_at: p.published_at,
    }));
  }

  try {
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT slug, updated_at, published_at
       FROM blog_posts
       WHERE is_published = 1
       ORDER BY published_at DESC`,
    );

    if (!rows || rows.length === 0) {
      return DEFAULT_BLOG_POSTS.map((p) => ({
        slug: p.slug,
        updated_at: p.updated_at,
        published_at: p.published_at,
      }));
    }

    return rows.map((row) => ({
      slug: String(row.slug),
      updated_at: toIsoString(row.updated_at ?? row.published_at),
      published_at: toIsoString(row.published_at),
    }));
  } catch {
    return DEFAULT_BLOG_POSTS.map((p) => ({
      slug: p.slug,
      updated_at: p.updated_at,
      published_at: p.published_at,
    }));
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
