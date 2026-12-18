import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { getBlogBySlug } from "@/lib/catalog";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 300;

function stripBrandSuffix(rawTitle: string): string {
  return rawTitle
    .replace(/\s*\|\s*Lush(?:\s+Software\s+Development|\s+Delhi)?\s*$/i, "")
    .trim();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = stripBrandSuffix(post.meta_title || post.title);
  const fullTitle = `${title} | Lush Software Development`;
  const description = post.meta_description || post.excerpt;
  const ogImage = post.image_url || "/images/architecture.webp";

  return {
    title,
    description,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      locale: "en_IN",
      siteName: "Lush Software Development",
      url: `/blog/${post.slug}`,
      title: fullTitle,
      description,
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      authors: ["Lush Software Development"],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function renderArticleBlocks(content: string) {
  const blocks = content.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  return blocks.map((block, index) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return null;

    const first = lines[0];

    if (first.startsWith("## ")) {
      const heading = first.replace(/^##\s+/, "");
      const rest = lines.slice(1);
      return (
        <section key={index} className="space-y-3">
          <h2 className="font-display text-[1.6rem] font-normal tracking-[-0.015em] text-ink">
            {heading}
          </h2>
          {rest.length > 0 ? renderLines(rest) : null}
        </section>
      );
    }

    return <div key={index}>{renderLines(lines)}</div>;
  });
}

function renderLines(lines: string[]) {
  const listItems = lines.filter((l) => l.startsWith("- "));
  if (listItems.length === lines.length) {
    return (
      <ul className="list-disc space-y-2 pl-5 text-[15.5px] leading-[1.8] font-light text-muted">
        {listItems.map((item, idx) => (
          <li key={idx}>{item.replace(/^-+\s+/, "")}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-3">
      {lines.map((line, idx) =>
        line.startsWith("- ") ? (
          <p key={idx} className="pl-4 text-[15.5px] leading-[1.8] font-light text-muted">
            • {line.replace(/^-+\s+/, "")}
          </p>
        ) : (
          <p key={idx} className="text-[15.5px] leading-[1.85] font-light text-muted">
            {line}
          </p>
        ),
      )}
    </div>
  );
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/blog/${post.slug}`;
  const rawImage = post.image_url || "/images/architecture.webp";
  const imageUrl = rawImage.startsWith("http") ? rawImage : `${siteUrl}${rawImage}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.meta_description || post.excerpt,
    keywords: post.keywords.join(", "),
    datePublished: post.published_at,
    dateModified: post.updated_at,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    author: {
      "@type": "Organization",
      name: "Lush Software Development",
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Lush Software Development",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/og-logo.png`,
        width: 1200,
        height: 630,
      },
    },
    image: imageUrl,
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  return (
    <SubpageShell
      eyebrow={`${post.category} · ${post.read_time}`}
      title={post.title}
      subtitle={`Published ${formatDate(post.published_at)} by Lush Software Development, New Delhi`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />

      <article className="space-y-7">
        {post.image_url ? (
          <div className="overflow-hidden rounded-[4px] border border-line bg-[#0C0E12]">
            <img
              src={post.image_url}
              alt={post.title}
              width={1200}
              height={630}
              decoding="async"
              className="max-h-[380px] w-full object-cover"
            />
          </div>
        ) : null}

        <p className="rounded-[4px] border border-line bg-[#0C0E12] p-5 text-[15.5px] leading-[1.8] font-light text-soft">
          {post.excerpt}
        </p>

        <div className="space-y-6">{renderArticleBlocks(post.content)}</div>

        {post.keywords.length > 0 ? (
          <div className="flex flex-wrap gap-2 border-t border-line pt-6">
            {post.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-full border border-line px-3 py-1 text-[11.5px] text-dim"
              >
                {kw}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-8 flex flex-col gap-4 rounded-[4px] border border-gold/30 bg-[#0F1115] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] text-gold uppercase">
              Start Your Project
            </p>
            <p className="mt-1 font-display text-[1.45rem] font-normal text-ink">
              Need a website, e-commerce store, or mobile app?
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-[12px] font-medium tracking-[0.1em] text-[#08090B] uppercase transition-colors hover:bg-gold-bright"
          >
            Contact Studio
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="pt-2">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.12em] text-muted uppercase transition-colors hover:text-gold-bright"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All Articles
          </Link>
        </div>
      </article>
    </SubpageShell>
  );
}
