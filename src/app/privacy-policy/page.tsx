import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, ShieldCheck } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Lush Software Development — how we collect, use, and protect your project enquiry and payment information.",
  alternates: { canonical: "/privacy-policy" },
};

const SECTIONS = [
  {
    num: "01",
    title: "Information We Collect",
    body: "When you submit a project enquiry or initiate a booking on our website, we collect only the details you voluntarily provide: your full name, email address, phone/WhatsApp number, selected service or plan, and project description.",
  },
  {
    num: "02",
    title: "How We Use Your Information",
    body: "We use your information solely to respond to your enquiry, prepare project proposals or quotations, deliver contracted software development services, and communicate with you via email, phone, or WhatsApp. We never sell or rent your personal data to third parties.",
  },
  {
    num: "03",
    title: "Payments & Security",
    body: "Online payments are processed securely through Razorpay. Lush Software Development does not store your credit card, debit card, net-banking, or UPI credentials on our servers. Enquiry and payment status records are stored securely with access restricted to authorized studio administrators.",
  },
  {
    num: "04",
    title: "Cookies & Analytics",
    body: "We use essential HTTP-only cookies only where required for secure studio administration. Public browsing does not require user accounts or intrusive tracking cookies.",
  },
  {
    num: "05",
    title: "Data Retention & Your Rights",
    body: "You may request access to, correction of, or deletion of your enquiry records at any time by contacting our studio directly via email or phone.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <SubpageShell
      eyebrow="Legal · Privacy"
      title="Privacy Policy"
      subtitle="Lush Software Development, Greater Kailash-1, New Delhi — transparent handling of your enquiry and booking data."
      wide
    >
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
                Privacy Contact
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
