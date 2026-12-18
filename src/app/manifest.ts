import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lush Software Development",
    short_name: "Lush",
    description:
      "Premium website, e-commerce, custom web platform, and mobile app development studio in New Delhi.",
    start_url: "/",
    id: "/",
    display: "standalone",
    background_color: "#08090B",
    theme_color: "#08090B",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
