"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { BlogPostItem } from "@/lib/types";
import { cn } from "@/utils/cn";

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

export function BlogFeed({ posts }: { posts: BlogPostItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return ["All", ...unique];
  }, [posts]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return posts;
    return posts.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  const featured = filtered[0] ?? null;
  const rest = filtered.slice(1);

  return (
    <div className="space-y-12">
      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-[11.5px] font-medium tracking-[0.12em] uppercase transition-colors",
                  active
                    ? "border-gold bg-gold text-[#08090B]"
                    : "border-line bg-transparent text-muted hover:border-gold/45 hover:text-ink",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
        <p className="font-mono text-[11px] tracking-[0.16em] text-dim uppercase">
          {filtered.length} {filtered.length === 1 ? "Article" : "Articles"}
        </p>
      </div>

      {/* Featured Latest Post (Wide Editorial Split Card) */}
      {featured ? (
        <article className="group grid overflow-hidden rounded-[6px] border border-line bg-[#0C0E12] transition-colors duration-400 hover:border-gold/50 lg:grid-cols-12">
          <Link
            href={`/blog/${featured.slug}`}
            className="relative block overflow-hidden border-b border-line bg-[#08090B] lg:col-span-7 lg:border-r lg:border-b-0"
          >
            <img
              src={featured.image_url || "/images/architecture.webp"}
              alt={featured.title}
              width={1200}
              height={630}
              decoding="async"
              className="h-64 w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] sm:h-80 lg:h-full lg:min-h-[360px]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090B]/70 via-transparent to-transparent" />
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-[#08090B]/85 px-3 py-1 text-[10.5px] font-medium tracking-[0.16em] text-gold uppercase backdrop-blur-md">
              <Sparkles className="size-3" aria-hidden="true" />
              Latest
            </span>
          </Link>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
                <span className="text-gold">{featured.category}</span>
                <span>·</span>
                <span>{featured.read_time}</span>
              </div>

              <h2 className="mt-4 font-display text-[clamp(1.75rem,2.8vw,2.45rem)] leading-[1.15] font-light tracking-[-0.02em] text-ink transition-colors group-hover:text-gold-bright">
                <Link href={`/blog/${featured.slug}`}>{featured.title}</Link>
              </h2>

              <p className="mt-4 text-[15px] leading-[1.8] font-light text-muted">
                {featured.excerpt}
              </p>

              {featured.keywords.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {featured.keywords.slice(0, 3).map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-dim"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
              <time dateTime={featured.published_at} className="text-[12px] text-dim">
                {formatDate(featured.published_at)}
              </time>
              <Link
                href={`/blog/${featured.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2 text-[11.5px] font-medium tracking-[0.12em] text-[#08090B] uppercase transition-colors hover:bg-gold-bright"
              >
                Read Article
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      ) : null}

      {/* All Remaining Articles Grid */}
      {rest.length > 0 ? (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col justify-between overflow-hidden rounded-[6px] border border-line bg-[#0C0E12] transition-colors duration-400 hover:border-gold/50"
            >
              <div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="relative block overflow-hidden border-b border-line bg-[#08090B]"
                >
                  <img
                    src={post.image_url || "/images/architecture.webp"}
                    alt={post.title}
                    width={1200}
                    height={630}
                    loading="lazy"
                    decoding="async"
                    className="h-48 w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090B]/55 via-transparent to-transparent" />
                </Link>

                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
                    <span className="text-gold">{post.category}</span>
                    <span>{post.read_time}</span>
                  </div>

                  <h3 className="mt-3 font-display text-[1.48rem] leading-[1.22] font-normal tracking-[-0.015em] text-ink transition-colors group-hover:text-gold-bright">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>

                  <p className="mt-3 line-clamp-3 text-[14.5px] leading-[1.75] font-light text-muted">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6">
                <div className="flex items-center justify-between border-t border-line pt-4">
                  <time dateTime={post.published_at} className="text-[12px] text-dim">
                    {formatDate(post.published_at)}
                  </time>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.12em] text-gold uppercase transition-colors hover:text-gold-bright"
                  >
                    Read article
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
