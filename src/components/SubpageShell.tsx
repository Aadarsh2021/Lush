import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { BrandMark } from "@/components/ui";
import { Footer } from "@/components/Footer";
import { cn } from "@/utils/cn";

export function SubpageShell({
  eyebrow,
  title,
  subtitle,
  wide = false,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-[#08090B]/90 backdrop-blur-xl">
        <div className="shell flex h-[72px] items-center justify-between gap-4">
          <BrandMark href="/" />
          <div className="flex items-center gap-3">
            <Link
              href="/blog"
              className="hidden items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[11.5px] font-medium tracking-[0.12em] text-muted uppercase transition-colors hover:border-gold/50 hover:text-gold-bright sm:inline-flex"
            >
              <BookOpen className="size-3.5 text-gold" aria-hidden="true" />
              Blog
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 py-2 text-[12px] font-medium tracking-[0.12em] text-soft uppercase transition-colors hover:border-gold/50 hover:text-gold-bright"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px]"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 25% 0%, rgba(216,184,117,0.09) 0%, transparent 75%)",
          }}
        />
        <div className="shell relative py-14 sm:py-20">
          <div className={cn(wide ? "w-full" : "mx-auto max-w-3xl")}>
            <div className="max-w-3xl">
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="mt-4 font-display text-[clamp(2.3rem,5.2vw,3.9rem)] leading-[1.05] font-light tracking-[-0.02em] text-ink">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-4 text-[15.5px] leading-[1.75] font-light text-muted sm:text-[17px]">
                  {subtitle}
                </p>
              ) : null}
            </div>
            <div className="mt-10 border-t border-line pt-10">{children}</div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
