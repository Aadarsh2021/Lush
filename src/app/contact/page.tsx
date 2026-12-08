import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { StandaloneContactForm } from "@/components/StandaloneContactForm";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Lush Software Development in Greater Kailash-1, New Delhi — email info@lushsoftwaredevelopment.com, call +91 79999 99477, or send an enquiry.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <SubpageShell
      eyebrow="Contact · New Delhi"
      title="Get in touch with our studio"
      subtitle="Reach out directly by email, phone, WhatsApp, or send your project enquiry below."
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <a
            href={CONTACT.emailHref}
            className="group flex items-center justify-between gap-4 rounded-[4px] border border-line bg-[#0C0E12] p-4 transition-colors hover:border-gold/45"
          >
            <span className="flex items-center gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold">
                <Mail className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                  Email
                </span>
                <span className="mt-0.5 block break-all text-[14.5px] text-ink">
                  {CONTACT.email}
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-dim group-hover:text-gold" aria-hidden="true" />
          </a>

          <a
            href={CONTACT.phoneHref}
            className="group flex items-center justify-between gap-4 rounded-[4px] border border-line bg-[#0C0E12] p-4 transition-colors hover:border-gold/45"
          >
            <span className="flex items-center gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold">
                <Phone className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                  Phone
                </span>
                <span className="mt-0.5 block text-[14.5px] text-ink">
                  {CONTACT.phoneDisplay}
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-dim group-hover:text-gold" aria-hidden="true" />
          </a>

          <a
            href={CONTACT.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 rounded-[4px] border border-line bg-[#0C0E12] p-4 transition-colors hover:border-gold/45"
          >
            <span className="flex items-center gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold">
                <MessageCircle className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                  WhatsApp
                </span>
                <span className="mt-0.5 block text-[14.5px] text-ink">
                  {CONTACT.phoneDisplay}
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-dim group-hover:text-gold" aria-hidden="true" />
          </a>

          <a
            href={CONTACT.mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 rounded-[4px] border border-line bg-[#0C0E12] p-4 transition-colors hover:border-gold/45"
          >
            <span className="flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/25 text-gold">
                <MapPin className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10.5px] font-medium tracking-[0.16em] text-dim uppercase">
                  Studio Address
                </span>
                <span className="mt-0.5 block text-[14.5px] leading-[1.6] text-ink">
                  {CONTACT.addressLine1},
                  <br />
                  {CONTACT.addressLine2}
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-dim group-hover:text-gold" aria-hidden="true" />
          </a>
        </div>

        <div className="lg:col-span-7">
          <StandaloneContactForm />
        </div>
      </div>
    </SubpageShell>
  );
}
