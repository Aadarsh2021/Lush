import { NextResponse } from "next/server";
import { getActivePlans, getActiveServices } from "@/lib/catalog";

export const revalidate = 60;

export async function GET() {
  const [services, plans] = await Promise.all([
    getActiveServices(),
    getActivePlans(),
  ]);

  return NextResponse.json(
    { services, plans },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    },
  );
}
