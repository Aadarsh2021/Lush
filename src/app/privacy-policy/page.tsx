import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, ShieldCheck } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { CONTACT } from "@/lib/contact";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy Policy for Lush Software Development — how we collect, use, and protect your project enquiry and payment information.",
  path: "/privacy-policy",
});

const SECTIONS = [
  {
    num: "01",
    title: "Information We Collect",
    body: "When you submit a project enquiry or initiate a booking on our website, Lush Software Development Pvt. Ltd. collects only the minimum details needed to respond: your full name, email address, phone/WhatsApp number, selected service or plan, and project description.",
  },
  {
    num: "02",
    title: "How We Use Your Information",
    body: "We use your information solely to respond to your enquiry, prepare project proposals or quotations, deliver contracted software development services, and communicate with you via email, phone, or WhatsApp. We never sell or rent your personal data to third parties.",
  },
  {
    num: "03",
    title: "Third-Party Services & Data Sharing",
    body: "We do not run third-party advertising pixels or behavioural tracking scripts. Limited technical or transactional data is processed only by essential service providers: Razorpay (online payment checkout and verification), Hostinger MySQL (secure enquiry and booking storage), Cloudinary (blog cover image hosting), and Google Fonts (typography rendering). Lush Software Development Pvt. Ltd. does not store card, net-banking, or UPI credentials on our servers.",
  },
  {
    num: "04",
    title: "Cookies & Essential Storage",
    body: "We use essential HTTP-only cookies strictly where required for secure studio administration. Public browsing does not require user accounts, and we do not place non-essential marketing or analytics cookies.",
  },
  {
    num: "05",
    title: "Data Retention & Your Rights (DPDP Act 2023)",
    body: "Enquiry and booking records are retained for up to 24 months or as required under applicable Indian contract and tax laws. In accordance with the Digital Personal Data Protection Act, 2023 and IT (SPDI) Rules, 2011, you may request access to, correction of, withdrawal of consent, or deletion of your personal data at any time by contacting our Grievance Officer.",
  },
  {
    num: "06",
    title: "Grievance Officer",
    body: "In accordance with the Information Technology (SPDI) Rules, 2011 and Consumer Protection (E-Commerce) Rules, 2020, grievances are acknowledged within 48 hours and resolved within 1 month. Grievance Officer: Divyam Juneja (Grievance Officer) · Email: info@lushsoftwaredevelopment.com · Phone: +91 79999 99477 · Address: R-254, Greater Kailash-1, New Delhi — 110048, India.",
  },
];

export default function PrivacyPolicyPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy" },
  ]);

  return (
    <SubpageShell
      eyebrow="Legal · Privacy"
      title="Privacy Policy"
      subtitle="Lush Software Development Pvt. Ltd., Greater Kailash-1, New Delhi — transparent handling of your enquiry and booking data."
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
              <ShieldCheck className="size-4" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.16em] uppercase">
                Data Protection
              </span>
            </div>
            <p className="text-[14px] leading-[1.7] font-light text-muted">
              Your enquiry details and Razorpay transactions are handled with strict confidentiality
              and never shared with third-party brokers.
            </p>
            <div className="border-t border-line pt-4 text-[13px] text-soft">
              <p className="text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                Grievance Officer
              </p>
              <p className="mt-1.5 font-medium text-ink">{CONTACT.grievanceOfficer.name}</p>
              <p className="text-[12.5px] text-muted">{CONTACT.grievanceOfficer.designation}</p>
              <a
                href={CONTACT.emailHref}
                className="mt-1.5 inline-flex items-center gap-2 break-all text-gold hover:text-gold-bright"
              >
                <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                {CONTACT.grievanceOfficer.email}
              </a>
              <p className="mt-1 text-[12.5px] text-soft">{CONTACT.grievanceOfficer.phone}</p>
            </div>
            <div className="border-t border-line pt-4">
              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-[11.5px] font-medium tracking-[0.12em] text-gold uppercase transition-colors hover:bg-gold hover:text-[#08090B]"
              >
                Contact Studio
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
