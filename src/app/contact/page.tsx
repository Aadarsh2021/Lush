import type { Metadata } from "next";
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { StandaloneContactForm } from "@/components/StandaloneContactForm";
import { CONTACT } from "@/lib/contact";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Contact Lush Software Development in Greater Kailash-1, New Delhi — email info@lushsoftwaredevelopment.com, call +91 79999 99477, or send an enquiry.",
  path: "/contact",
});

export default function ContactPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);

  return (
    <SubpageShell
      eyebrow="Contact · New Delhi"
      title="Get in touch with our studio"
      subtitle="Reach out directly by email, phone, WhatsApp, or share your project details below for a fast, considered response."
      wide
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <a
            href={CONTACT.emailHref}
            className="group flex items-center justify-between gap-4 rounded-[6px] border border-line bg-[#0C0E12] p-5 transition-colors hover:border-gold/45"
          >
            <span className="flex items-center gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-[#08090B]">
                <Mail className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                  Email
                </span>
                <span className="mt-0.5 block break-all text-[15px] text-ink">
                  {CONTACT.email}
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" aria-hidden="true" />
          </a>

          <a
            href={CONTACT.phoneHref}
            className="group flex items-center justify-between gap-4 rounded-[6px] border border-line bg-[#0C0E12] p-5 transition-colors hover:border-gold/45"
          >
            <span className="flex items-center gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-[#08090B]">
                <Phone className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                  Phone
                </span>
                <span className="mt-0.5 block text-[15px] text-ink">
                  {CONTACT.phoneDisplay}
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" aria-hidden="true" />
          </a>

          <a
            href={CONTACT.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 rounded-[6px] border border-line bg-[#0C0E12] p-5 transition-colors hover:border-gold/45"
          >
            <span className="flex items-center gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-[#08090B]">
                <MessageCircle className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                  WhatsApp
                </span>
                <span className="mt-0.5 block text-[15px] text-ink">
                  {CONTACT.phoneDisplay}
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" aria-hidden="true" />
          </a>

          <a
            href={CONTACT.mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 rounded-[6px] border border-line bg-[#0C0E12] p-5 transition-colors hover:border-gold/45"
          >
            <span className="flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-[#08090B]">
                <MapPin className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                  Studio Address
                </span>
                <span className="mt-0.5 block text-[14.5px] leading-[1.65] text-ink">
                  {CONTACT.addressLine1},
                  <br />
                  {CONTACT.addressLine2}
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" aria-hidden="true" />
          </a>

          <div className="flex items-center gap-3.5 rounded-[6px] border border-line bg-[#0C0E12] p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold">
              <Clock className="size-4" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                Studio Hours
              </span>
              <span className="mt-0.5 block text-[14.5px] text-soft">
                Mon – Sat · 10:00 AM – 7:00 PM IST
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-[6px] border border-line bg-[#0C0E12] p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                Grievance Officer
              </span>
              <span className="mt-0.5 block text-[14.5px] font-medium text-ink">
                {CONTACT.grievanceOfficer.name} · {CONTACT.grievanceOfficer.designation}
              </span>
              <span className="mt-1 block break-all text-[13px] text-soft">
                {CONTACT.grievanceOfficer.email} · {CONTACT.grievanceOfficer.phone}
              </span>
              <span className="mt-1 block text-[12px] text-dim">
                {CONTACT.legalName} · Acknowledgement within 48 hours, resolution within 1 month.
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <StandaloneContactForm />
        </div>
      </div>
    </SubpageShell>
  );
}
