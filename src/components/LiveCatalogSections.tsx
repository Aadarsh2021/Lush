"use client";

import { useCallback, useEffect, useState } from "react";
import { Services } from "@/components/sections/Services";
import { Work } from "@/components/sections/Work";
import { Approach } from "@/components/sections/Approach";
import { Blog } from "@/components/sections/Blog";
import { Contact } from "@/components/sections/Contact";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { BlogPostItem, PricingPlanItem, ServiceItem } from "@/lib/types";

export function LiveCatalogSections({
  initialServices,
  initialPlans,
  initialBlogs,
}: {
  initialServices: ServiceItem[];
  initialPlans: PricingPlanItem[];
  initialBlogs: BlogPostItem[];
}) {
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [plans, setPlans] = useState<PricingPlanItem[]>(initialPlans);
  const [blogs, setBlogs] = useState<BlogPostItem[]>(initialBlogs);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        services?: ServiceItem[];
        plans?: PricingPlanItem[];
        blogs?: BlogPostItem[];
      };
      if (Array.isArray(data.services)) setServices(data.services);
      if (Array.isArray(data.plans)) setPlans(data.plans);
      if (Array.isArray(data.blogs)) setBlogs(data.blogs);
    } catch {
      // Ignore transient network errors during background sync
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("lush-live-catalog")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "services" },
        () => {
          refreshCatalog();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pricing_plans" },
        () => {
          refreshCatalog();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "blog_posts" },
        () => {
          refreshCatalog();
        },
      )
      .subscribe();

    const onFocus = () => {
      refreshCatalog();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      window.removeEventListener("focus", onFocus);
      supabase.removeChannel(channel);
    };
  }, [refreshCatalog]);

  return (
    <>
      <Services services={services} />
      <Work />
      <Approach />
      <Blog posts={blogs} />
      <Contact plans={plans} services={services} />
    </>
  );
}
