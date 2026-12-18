import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Manrope } from "next/font/google";
import { getSiteUrl } from "@/lib/site";
import { HiringPopup } from "@/components/HiringPopup";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#08090B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Lush Software Development | Premium Website & App Development Studio in Delhi",
    template: "%s | Lush Software Development",
  },
  description:
    "Lush Software Development is a premium digital studio in New Delhi crafting custom websites, e-commerce stores, business dashboards, and mobile applications for ambitious businesses.",
  applicationName: "Lush Software Development",
  category: "technology",
  keywords: [
    "Lush Software Development",
    "Lush Software",
    "Lush Web Development",
    "Best Website Developer",
    "Best Website Developer in Delhi",
    "Best Website Developer in India",
    "Best Web Development Agency Delhi NCR",
    "Website Development Company in Delhi",
    "Website Designing Company in Delhi",
    "Web Development Agency New Delhi",
    "Custom Website Development India",
    "Next.js Development Company",
    "React Web Development",
    "E-commerce Website Development",
    "Online Store Development India",
    "Mobile App Development Company",
    "Android and iOS App Development",
    "Cross Platform App Development",
    "Custom Web Solutions",
    "Business Dashboard Development",
    "Booking System Development",
    "SaaS Development Company",
    "UI UX Design Studio Delhi",
    "Greater Kailash Web Developer",
    "South Delhi Software Company",
    "Delhi NCR App Developers",
  ],
  authors: [{ name: "Lush Software Development", url: SITE_URL }],
  creator: "Lush Software Development",
  publisher: "Lush Software Development",
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/images/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Lush Software Development",
    title: "Lush Software Development | Premium Website & App Development Studio in Delhi",
    description:
      "A premium website and mobile application development studio in New Delhi. Exceptional websites, e-commerce platforms and custom digital products.",
    images: [
      {
        url: "/images/og-logo.png",
        width: 1200,
        height: 630,
        alt: "Lush Software Development — Premium Website & App Development Studio in New Delhi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lush Software Development | Premium Website & App Development Studio in Delhi",
    description:
      "Websites, e-commerce and mobile applications, designed with intent and engineered for performance.",
    images: ["/images/og-logo.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Lush Software Development",
      description:
        "Website, e-commerce, custom web platform, and mobile application development studio in New Delhi.",
      inLanguage: "en-IN",
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#organization`,
      name: "Lush Software Development",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/og-logo.png`,
        width: 1200,
        height: 630,
      },
      image: `${SITE_URL}/images/og-logo.png`,
      description:
        "Website and mobile application development company in New Delhi, creating custom websites, e-commerce platforms, web platforms and mobile apps.",
      telephone: "+91-79999-99477",
      email: "info@lushsoftwaredevelopment.com",
      priceRange: "₹₹",
      address: {
        "@type": "PostalAddress",
        streetAddress: "R-254, Greater Kailash-1",
        addressLocality: "New Delhi",
        postalCode: "110048",
        addressCountry: "IN",
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+91-79999-99477",
        email: "info@lushsoftwaredevelopment.com",
        contactType: "sales",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
      areaServed: ["New Delhi", "Delhi NCR", "India"],
      knowsAbout: [
        "Website Development",
        "E-commerce Website Development",
        "Custom Web Solutions",
        "Mobile App Development",
        "Next.js",
        "UI/UX Design",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Digital development services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Website Development",
              description:
                "Professional websites with beautiful design, responsive layouts and performance-focused development.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "E-commerce Development",
              description:
                "Modern online stores designed for seamless shopping, secure payments and business growth.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Custom Web Solutions",
              description:
                "Custom dashboards, booking systems, business platforms and tailored digital solutions.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Mobile App Development",
              description:
                "Modern Android, iOS and cross-platform applications designed around user experience.",
            },
          },
        ],
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${manrope.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        {children}
        <HiringPopup />
        <noscript>
          Lush Software Development — premium website and mobile app development studio, R-254, Greater Kailash-1,
          New Delhi 110048. Call +91 79999 99477.
        </noscript>
      </body>
    </html>
  );
}
