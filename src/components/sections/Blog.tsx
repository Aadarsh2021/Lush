"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { SectionHeading } from "@/components/ui";
import { useReveals } from "@/lib/motion";
import type { BlogPostItem } from "@/lib/types";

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

export function Blog({ posts }: { posts: BlogPostItem[] }) {
  const scope = useReveals<HTMLElement>();
  const featuredPosts = posts.slice(0, 6);

  if (featuredPosts.length === 0) return null;

  return (
    <section
      id="blog"
      ref={scope}
      aria-labelledby="blog-title"
      className="relative border-t border-line bg-[#08090B] py-[clamp(3.5rem,8.5vw,7.5rem)]"
    >
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            index="04"
            label="Journal · Insights"
            title="Ideas on web engineering, commerce & growth."
            description="Practical guides for businesses in Delhi NCR and India planning a website, online store, or mobile app."
            id="blog-title"
          />
          <Link
            href="/blog"
            data-reveal
            className="group inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-line px-5 py-2.5 text-[12px] font-medium tracking-[0.14em] text-soft uppercase transition-colors hover:border-gold/50 hover:text-gold-bright"
          >
            <BookOpen className="size-3.5 text-gold" aria-hidden="true" />
            All Articles
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div
          className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-14 lg:grid-cols-3"
          data-reveal-stagger
        >
          {featuredPosts.map((post) => (
            <article
              key={post.id}
              data-reveal-item
              className="group flex flex-col justify-between rounded-[4px] border border-line bg-[#0C0E12] p-6 transition-colors duration-400 hover:border-gold/45 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
                  <span className="text-gold">{post.category}</span>
                  <span>{post.read_time}</span>
                </div>

                <h3 className="mt-4 font-display text-[1.55rem] leading-[1.2] font-normal tracking-[-0.015em] text-ink transition-colors group-hover:text-gold-bright">
                  <Link href={`/blog/${post.slug}`} className="focus:outline-none">
                    {post.title}
                  </Link>
                </h3>

                <p className="mt-3 line-clamp-3 text-[14.5px] leading-[1.75] font-light text-muted">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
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
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
