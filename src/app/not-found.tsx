import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { CONTACT } from "@/lib/contact";

const POPULAR_SERVICES = [
  { label: "Website Development", href: "/#services" },
  { label: "E-Commerce Development", href: "/#services" },
  { label: "Mobile App Development", href: "/#services" },
  { label: "Custom Web Solutions", href: "/#services" },
  { label: "Transparent Pricing Plans", href: "/#pricing" },
  { label: "SEO & Tech Blog", href: "/blog" },
];

export default function NotFound() {
  const whatsappUrl = `${CONTACT.whatsappHref}?text=${encodeURIComponent(
    "Hi Lush Software Development, I would like to discuss a project. Please share available timings and details.",
  )}`;

  return (
    <SubpageShell
      eyebrow="404 · Page Not Found"
      title="We Couldn’t Find That Page."
      subtitle="The link you followed may have moved or been updated on the official Lush Software Development website. Use the links below to explore our New Delhi studio services, transparent pricing, or contact our team directly."
      wide
    >
      <div className="max-w-4xl">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-[4px] bg-gold px-5 py-2.5 text-sm font-medium text-[#0A0B0D] transition-colors hover:bg-gold-bright"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Homepage
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center rounded-[4px] border border-line bg-[#101216] px-5 py-2.5 text-sm text-ink transition-colors hover:border-gold/50 hover:text-gold-bright"
          >
            Contact Us
          </Link>
          <Link
            href="/blog"
            className="inline-flex min-h-11 items-center rounded-[4px] border border-line bg-[#101216] px-5 py-2.5 text-sm text-ink transition-colors hover:border-gold/50 hover:text-gold-bright"
          >
            Blog
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-[4px] border border-line bg-[#101216] px-5 py-2.5 text-sm text-ink transition-colors hover:border-gold/50 hover:text-gold-bright"
          >
            <MessageCircle className="size-4 text-gold" aria-hidden="true" />
            WhatsApp {CONTACT.phoneDisplay}
          </a>
        </div>

        <hr className="my-12 border-line" />

        <h2 className="font-display text-2xl font-light text-ink sm:text-[1.75rem]">
          Popular Services at Lush Software Development
        </h2>

        <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_SERVICES.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group flex items-center justify-between rounded-[4px] border border-line bg-[#101216] px-5 py-4 text-sm text-soft transition-colors hover:border-gold/50 hover:text-ink"
            >
              <span>{item.label}</span>
              <ArrowRight
                className="size-4 text-gold transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </SubpageShell>
  );
}
