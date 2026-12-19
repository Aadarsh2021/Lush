import { NextResponse } from "next/server";
import { getActivePlans, getActiveServices } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const [services, plans] = await Promise.all([
    getActiveServices(),
    getActivePlans(),
  ]);

  return NextResponse.json(
    { services, plans },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}
