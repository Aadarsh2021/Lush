import { CONTACT } from "@/lib/contact";
import { createSupabaseAdminClient, hasSupabaseAdminEnv } from "@/lib/supabase/admin";
import { createSupabaseServerClient, hasSupabasePublicEnv } from "@/lib/supabase/server";
import type { PricingPlanItem, ServiceItem } from "@/lib/types";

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
