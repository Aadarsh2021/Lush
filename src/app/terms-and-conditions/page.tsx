import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileCheck2, Mail } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { CONTACT } from "@/lib/contact";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions",
  description:
    "Terms and Conditions governing website, e-commerce, custom web, and mobile app development services by Lush Software Development.",
  path: "/terms-and-conditions",
});

const SECTIONS = [
  {
    num: "01",
    title: "Scope of Services",
    body: "Lush Software Development Pvt. Ltd. provides website design and development, e-commerce solutions, custom web applications, and mobile app development. Starting package prices shown on our website represent baseline scopes exclusive of 18% GST (added separately at checkout/invoicing); final deliverables, timelines, and pricing are confirmed in writing prior to project kickoff.",
  },
  {
    num: "02",
    title: "Client Responsibilities",
    body: "Timely delivery depends on receiving required brand assets, content, credentials, and milestone feedback from the client. Delays in client approvals or content delivery may shift projected launch dates accordingly.",
  },
  {
    num: "03",
    title: "Intellectual Property",
    body: "Upon full and final payment, ownership of custom-built deliverables transfers to the client, excluding any open-source libraries, third-party licenses, or pre-existing studio tooling which remain subject to their respective licenses.",
  },
  {
    num: "04",
    title: "Third-Party Services",
    body: "Projects may integrate third-party providers such as domain registrars, cloud hosting, payment gateways (e.g., Razorpay), or databases. Any ongoing fees charged by third-party providers are borne directly by the client unless explicitly included in a written plan.",
  },
  {
    num: "05",
    title: "Limitation of Liability & Governing Law",
    body: "To the maximum extent permitted by law, Lush Software Development Pvt. Ltd.'s total liability for any claim shall not exceed the fees paid by the client for the specific project phase. These terms are governed by the laws of India, with jurisdiction in New Delhi.",
  },
];

export default function TermsAndConditionsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms-and-conditions" },
  ]);

  return (
    <SubpageShell
      eyebrow="Legal · Terms"
      title="Terms &amp; Conditions"
      subtitle="Clear engagement terms for website, e-commerce, custom platform, and mobile app development."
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
              <FileCheck2 className="size-4" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.16em] uppercase">
                Studio Terms
              </span>
            </div>
            <p className="text-[14px] leading-[1.7] font-light text-muted">
              Every project is backed by transparent milestones, written scope confirmation, and
              full client ownership upon completion.
            </p>
            <div className="border-t border-line pt-4 text-[13px] text-soft">
              <p className="text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                Legal &amp; Billing Desk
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
                Ask a Question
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
