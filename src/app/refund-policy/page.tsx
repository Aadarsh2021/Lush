import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, RefreshCw } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { CONTACT } from "@/lib/contact";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund & Cancellation Policy",
  description:
    "Refund and Cancellation Policy for bookings and project payments made with Lush Software Development.",
  path: "/refund-policy",
});

const SECTIONS = [
  {
    num: "01",
    title: "Cancellation Before Project Kickoff",
    body: "If you cancel a booking within 24 hours of payment and before design, architecture, or development work has commenced, you are eligible for a full refund minus any non-recoverable payment gateway transaction fees.",
  },
  {
    num: "02",
    title: "Cancellation During Active Work",
    body: "Once work has commenced, milestone payments correspond to engineering and design hours already allocated. Any unutilized portion of an advance payment beyond completed work may be refunded at the studio's discretion after a fair scope review.",
  },
  {
    num: "03",
    title: "Non-Refundable Items",
    body: "Domain registrations, SSL certificates, cloud hosting subscriptions, third-party SaaS licenses, or paid API credits purchased on your behalf are non-refundable once provisioned.",
  },
  {
    num: "04",
    title: "Refund Processing Timeline",
    body: "Approved refunds are processed back to the original payment method via Razorpay within 5–7 business days. To request a cancellation or refund, email us with your payment reference ID or call the studio directly.",
  },
];

export default function RefundPolicyPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Refund & Cancellation Policy", path: "/refund-policy" },
  ]);

  return (
    <SubpageShell
      eyebrow="Legal · Refunds"
      title="Refund &amp; Cancellation Policy"
      subtitle="Clear and transparent terms for online bookings and project milestones with Lush Software Development Pvt. Ltd."
      wide
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-5 rounded-[6px] border border-line bg-[#0C0E12] p-6">
            <div className="flex items-center gap-2.5 text-gold">
              <RefreshCw className="size-4" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.16em] uppercase">
                5–7 Business Days
              </span>
            </div>
            <p className="text-[14px] leading-[1.7] font-light text-muted">
              Approved refunds are credited back to your original Razorpay payment method within
              5–7 business days.
            </p>
            <div className="border-t border-line pt-4 text-[13px] text-soft">
              <p className="text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                Refund Support
              </p>
              <a
                href={CONTACT.emailHref}
                className="mt-1.5 inline-flex items-center gap-2 break-all text-gold hover:text-gold-bright"
              >
                <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                {CONTACT.email}
              </a>
            </div>
            <div className="border-t border-line pt-4">
              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-[11.5px] font-medium tracking-[0.12em] text-gold uppercase transition-colors hover:bg-gold hover:text-[#08090B]"
              >
                Request Support
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </aside>

        <div className="space-y-5 lg:col-span-8">
          {SECTIONS.map((item) => (
            <section
              key={item.num}
              className="rounded-[6px] border border-line bg-[#0C0E12] p-6 transition-colors hover:border-gold/35 sm:p-7"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[12px] tracking-[0.16em] text-gold">{item.num}</span>
                <h2 className="font-display text-[1.55rem] font-normal tracking-[-0.01em] text-ink">
                  {item.title}
                </h2>
              </div>
              <p className="mt-3 text-[15px] leading-[1.8] font-light text-muted">{item.body}</p>
            </section>
          ))}
        </div>
      </div>
    </SubpageShell>
  );
}
