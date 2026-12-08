import { NextResponse } from "next/server";
import { getActivePlans, getActiveServices, getPublishedBlogs } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const [services, plans, blogs] = await Promise.all([
    getActiveServices(),
    getActivePlans(),
    getPublishedBlogs(),
  ]);

  return NextResponse.json(
    { services, plans, blogs },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
