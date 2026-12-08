import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/ui";
import { Footer } from "@/components/Footer";

export function SubpageShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-[#08090B]/90 backdrop-blur-xl">
        <div className="shell flex h-[72px] items-center justify-between gap-4">
          <BrandMark href="/" />
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 py-2 text-[12px] font-medium tracking-[0.12em] text-soft uppercase transition-colors hover:border-gold/50 hover:text-gold-bright"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="shell py-14 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.06] font-light tracking-[-0.02em] text-ink">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-4 text-[15.5px] leading-[1.75] font-light text-muted sm:text-[16.5px]">
              {subtitle}
            </p>
          ) : null}
          <div className="mt-10 border-t border-line pt-10">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
