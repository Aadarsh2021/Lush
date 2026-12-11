import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { hasDatabaseEnv } from "@/lib/db";

async function hasTrustedOrigin(): Promise<boolean> {
  const hdrs = await headers();
  const origin = hdrs.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const siteHost = process.env.NEXT_PUBLIC_SITE_URL
      ? new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase()
      : "";

    if (siteHost) {
      const bareSite = siteHost.replace(/^www\./, "");
      return originHost === bareSite || originHost === `www.${bareSite}`;
    }

    const requestHost = (hdrs.get("host") || "").toLowerCase();
    return Boolean(requestHost) && originHost === requestHost;
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  if (!hasDatabaseEnv()) {
    return {
      error: NextResponse.json(
        { error: "Database environment variables are not configured." },
        { status: 503 },
      ),
      user: null,
    };
  }

  if (!(await hasTrustedOrigin())) {
    return {
      error: NextResponse.json({ error: "Forbidden origin" }, { status: 403 }),
      user: null,
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      user: null,
    };
  }

  return {
    error: null,
    user: session,
  };
}
