import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/ui";
import { Footer } from "@/components/Footer";
import { BlogFeed } from "@/components/BlogFeed";
import { getPublishedBlogs } from "@/lib/catalog";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Blog & Digital Insights",
  description:
    "Guides on website development cost in Delhi, e-commerce with Razorpay & UPI, mobile apps, local SEO, and custom web software by Lush Software Development.",
  path: "/blog",
});

export default async function BlogIndexPage() {
  const posts = await getPublishedBlogs();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ]);

  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="sticky top-0 z-40 border-b border-line bg-[#08090B]/90 backdrop-blur-xl">
        <div className="shell flex h-[72px] items-center justify-between gap-4">
          <BrandMark href="/" />
          <div className="flex items-center gap-3">
            <Link
              href="/contact"
              className="hidden items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-[11.5px] font-medium tracking-[0.1em] text-[#08090B] uppercase transition-colors hover:bg-gold-bright sm:inline-flex"
            >
              Start a Project
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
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

      <main className="shell py-14 sm:py-20">
        <div className="max-w-3xl">
          <p className="eyebrow">Journal · Insights · New Delhi</p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,5.5vw,4.1rem)] leading-[1.04] font-light tracking-[-0.025em] text-ink">
            Engineering, commerce &amp; growth insights.
          </h1>
          <p className="mt-4 text-[16px] leading-[1.75] font-light text-muted sm:text-[17px]">
            In-depth guides on website pricing in Delhi &amp; India, Razorpay e-commerce stores,
            custom web dashboards, mobile apps, and Google SEO.
          </p>
        </div>

        <div className="mt-10">
          <BlogFeed posts={posts} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
