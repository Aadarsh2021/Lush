import Link from "next/link";
import { ArrowRight, BookOpen, Home, Mail } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";

export default function NotFound() {
  return (
    <SubpageShell
      eyebrow="Error 404"
      title="This page could not be found."
      subtitle="The page you are looking for may have been moved, renamed, or does not exist. Let's get you back on track."
    >
      <div className="rounded-[10px] border border-line bg-[#101216] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-medium text-[#0A0B0D] transition-colors hover:bg-gold-bright"
          >
            <Home className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/blog"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm text-soft transition-colors hover:border-gold/50 hover:text-gold-bright"
          >
            <BookOpen className="size-4 text-gold" aria-hidden="true" />
            Explore Blog
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm text-soft transition-colors hover:border-gold/50 hover:text-gold-bright"
          >
            <Mail className="size-4 text-gold" aria-hidden="true" />
            Contact Us
          </Link>
        </div>

        <div className="mt-8 grid gap-3 border-t border-line pt-6 sm:grid-cols-3">
          <Link
            href="/#services"
            className="group flex items-center justify-between rounded-[6px] border border-line/70 bg-[#0B0D10] px-4 py-3 text-sm text-soft transition-colors hover:border-gold/50 hover:text-ink"
          >
            <span>Services</span>
            <ArrowRight className="size-4 text-gold transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/#pricing"
            className="group flex items-center justify-between rounded-[6px] border border-line/70 bg-[#0B0D10] px-4 py-3 text-sm text-soft transition-colors hover:border-gold/50 hover:text-ink"
          >
            <span>Pricing Plans</span>
            <ArrowRight className="size-4 text-gold transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/#work"
            className="group flex items-center justify-between rounded-[6px] border border-line/70 bg-[#0B0D10] px-4 py-3 text-sm text-soft transition-colors hover:border-gold/50 hover:text-ink"
          >
            <span>Selected Work</span>
            <ArrowRight className="size-4 text-gold transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </SubpageShell>
  );
}
