import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { createSupabaseAdminClient, hasSupabaseAdminEnv } from "@/lib/supabase/admin";

async function hasTrustedOrigin(): Promise<boolean> {
  const hdrs = await headers();
  const origin = hdrs.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (hdrs.get("x-forwarded-host") || hdrs.get("host") || "").toLowerCase();
    const siteHost = process.env.NEXT_PUBLIC_SITE_URL
      ? new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase()
      : "";
    return originHost === requestHost || (Boolean(siteHost) && originHost === siteHost);
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  if (!hasSupabaseAdminEnv()) {
    return {
      error: NextResponse.json(
        { error: "Supabase environment variables are not configured." },
        { status: 503 },
      ),
      admin: null,
      user: null,
    };
  }

  if (!(await hasTrustedOrigin())) {
    return {
      error: NextResponse.json({ error: "Forbidden origin" }, { status: 403 }),
      admin: null,
      user: null,
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      admin: null,
      user: null,
    };
  }

  return {
    error: null,
    admin: createSupabaseAdminClient(),
    user: session,
  };
}
