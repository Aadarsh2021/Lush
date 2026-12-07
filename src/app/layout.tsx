import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Manrope } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Lush Software Development | Premium Website & App Development Studio in Delhi",
  description:
    "Lush Software Development is a premium digital studio in New Delhi crafting custom websites, e-commerce platforms and mobile applications for ambitious businesses.",
  keywords: [
    "Website Development Company in Delhi",
    "Website Designing Company in Delhi",
    "E-commerce Website Development",
    "Mobile App Development Company",
    "Custom Web Development Services",
  ],
  authors: [{ name: "Lush Software Development" }],
  robots: { index: true, follow: true },
  icons: {
    icon: "/images/favicon.svg",
    shortcut: "/images/favicon.svg",
    apple: "/images/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Lush Software Development",
    title: "Lush Software Development | Digital experiences, beautifully engineered",
    description:
      "A premium website and mobile application development studio in New Delhi. Exceptional websites, e-commerce platforms and custom digital products.",
    images: [
      {
        url: "/images/architecture.webp",
        alt: "Architectural detail in pale stone and blue glass",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lush Software Development | Premium Digital Studio, New Delhi",
    description: "Websites, e-commerce and mobile applications, designed with intent and engineered for performance.",
    images: ["/images/architecture.webp"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Lush Software Development",
  description:
    "Website and mobile application development company in New Delhi, creating custom websites, e-commerce platforms, web platforms and mobile apps.",
  telephone: "+91-79999-99477",
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: "R-254, Greater Kailash-1",
    addressLocality: "New Delhi",
    postalCode: "110048",
    addressCountry: "IN",
  },
  areaServed: ["New Delhi", "Delhi NCR", "India"],
  knowsAbout: [
    "Website Development",
    "E-commerce Website Development",
    "Custom Web Solutions",
    "Mobile App Development",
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
          description: "Modern online stores designed for seamless shopping, secure payments and business growth.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Custom Web Solutions",
          description: "Custom dashboards, booking systems, business platforms and tailored digital solutions.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Mobile App Development",
          description: "Modern Android, iOS and cross-platform applications designed around user experience.",
        },
      },
    ],
  },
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {children}
        <noscript>
          Lush Software Development — premium website and mobile app development studio, R-254, Greater Kailash-1,
          New Delhi 110048. Call +91 79999 99477.
        </noscript>
      </body>
    </html>
  );
}
