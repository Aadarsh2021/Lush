import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingActions } from "@/components/FloatingActions";
import { BootLoader } from "@/components/BootLoader";
import { GlobalInteractions } from "@/components/interactions/GlobalInteractions";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Hero } from "@/components/sections/Hero";
import { LiveCatalogSections } from "@/components/LiveCatalogSections";
import { getActivePlans, getActiveServices } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [services, plans] = await Promise.all([
    getActiveServices(),
    getActivePlans(),
  ]);

  return (
    <div className="relative min-h-screen bg-paper">
      <BootLoader />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2.5 focus:text-[11px] focus:font-medium focus:tracking-[0.08em] focus:text-[#08090B]"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content">
        <Hero />
        <LiveCatalogSections initialServices={services} initialPlans={plans} />
      </main>
      <Footer />
      <FloatingActions />
      <SmoothScroll />
      <GlobalInteractions />
    </div>
  );
}
