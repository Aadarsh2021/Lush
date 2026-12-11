import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "@/lib/adminAuth";
import {
  clearRateLimit,
  getClientIp,
  isRateLimited,
  recordFailedAttempt,
} from "@/lib/rateLimit";

const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 10;

export async function POST(request: Request) {
  try {
    const ip = `admin-login:${getClientIp(request)}`;

    if (isRateLimited(ip, MAX_FAILED_ATTEMPTS)) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again in 15 minutes." },
        { status: 429 },
      );
    }

    const body = (await request.json()) as { email?: string; password?: string };
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "");

    if (!email || email.length > 254 || !password || password.length > 256) {
      recordFailedAttempt(ip, RATE_WINDOW_MS);
      return NextResponse.json(
        { error: "Invalid admin email or password." },
        { status: 401 },
      );
    }

    if (!verifyAdminCredentials(email, password)) {
      recordFailedAttempt(ip, RATE_WINDOW_MS);
      return NextResponse.json(
        { error: "Invalid admin email or password." },
        { status: 401 },
      );
    }

    clearRateLimit(ip);

    const token = createAdminSessionToken(email);
    const response = NextResponse.json({ ok: true, email });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
