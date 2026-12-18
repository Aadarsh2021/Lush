import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

/**
 * Build consistent route-level Metadata with canonical URL, Open Graph, and Twitter tags.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  image = "/images/og-logo.png",
  imageAlt = "Lush Software Development — Premium Website & App Development Studio in New Delhi",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}): Metadata {
  const fullTitle = `${title} | Lush Software Development`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: path,
      siteName: "Lush Software Development",
      title: fullTitle,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

/**
 * Build a valid schema.org BreadcrumbList JSON-LD object using the canonical site URL.
 */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? siteUrl : `${siteUrl}${item.path}`,
    })),
  };
}
