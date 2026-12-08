import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { getPublishedBlogs } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog & Digital Insights",
  description:
    "Guides on website development cost in Delhi, e-commerce with Razorpay & UPI, mobile apps, and custom web software by Lush Software Development.",
  alternates: { canonical: "/blog" },
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default async function BlogIndexPage() {
  const posts = await getPublishedBlogs();

  return (
    <SubpageShell
      eyebrow="Journal · New Delhi"
      title="Insights &amp; Guides"
      subtitle="Practical articles on website pricing, e-commerce architecture, mobile apps, and SEO for businesses across India."
    >
      <div className="space-y-8">
        {posts.map((post) => (
          <article
            key={post.id}
            className="group overflow-hidden rounded-[4px] border border-line bg-[#0C0E12] transition-colors hover:border-gold/45"
          >
            {post.image_url ? (
              <Link href={`/blog/${post.slug}`} className="block overflow-hidden border-b border-line">
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:h-64"
                />
              </Link>
            ) : null}

            <div className="p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
                <span className="text-gold">{post.category}</span>
                <span>
                  {formatDate(post.published_at)} · {post.read_time}
                </span>
              </div>

              <h2 className="mt-3 font-display text-[1.7rem] leading-[1.2] font-normal tracking-[-0.015em] text-ink transition-colors group-hover:text-gold-bright">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>

              <p className="mt-3 text-[15px] leading-[1.75] font-light text-muted">{post.excerpt}</p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex flex-wrap gap-2">
                  {post.keywords.slice(0, 3).map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-dim"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.12em] text-gold uppercase hover:text-gold-bright"
                >
                  Read article
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </SubpageShell>
  );
}
