import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hasDatabaseEnv } from "@/lib/db";
import { retryPendingNotificationEmails } from "@/lib/notifications";

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  if (!hasDatabaseEnv()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const secret = process.env.NOTIFICATION_RETRY_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "NOTIFICATION_RETRY_SECRET is not configured." },
      { status: 503 },
    );
  }

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !safeCompare(token, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await retryPendingNotificationEmails(15);
    return NextResponse.json({ ok: true, summary });
  } catch (err) {
    console.error("[internal/notifications/retry] failed:", err);
    return NextResponse.json({ error: "Retry batch failed." }, { status: 500 });
  }
}
