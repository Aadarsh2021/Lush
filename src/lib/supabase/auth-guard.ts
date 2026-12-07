import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { createSupabaseAdminClient, hasSupabaseAdminEnv } from "@/lib/supabase/admin";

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
