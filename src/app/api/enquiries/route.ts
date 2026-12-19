import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildWhatsAppEnquiryUrl, formatInr, getPlanByIdFromDb } from "@/lib/catalog";
import { executeSql, hasDatabaseEnv } from "@/lib/db";
import { createEnquiryNotification } from "@/lib/notifications";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS = /^\d{7,15}$/;
const ENQUIRY_WINDOW_MS = 10 * 60 * 1000;
const ENQUIRY_MAX_REQUESTS = 10;

export async function POST(request: Request) {
  try {
    const rate = checkRateLimit(
      `enquiry:${getClientIp(request)}`,
      ENQUIRY_MAX_REQUESTS,
      ENQUIRY_WINDOW_MS,
    );
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many enquiry submissions. Please try again in a few minutes." },
        { status: 429 },
      );
    }

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      service?: string;
      planId?: string | null;
      message?: string;
    };

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const service = String(body.service ?? "").trim();
    const message = String(body.message ?? "").trim();
    const planId = body.planId ? String(body.planId).trim() : null;

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json({ error: "Please enter a valid full name (2–120 characters)." }, { status: 400 });
    }
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (phone.length > 30 || !PHONE_DIGITS.test(phone.replace(/[^\d]/g, ""))) {
      return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }
    if (!service || service.length > 120) {
      return NextResponse.json({ error: "Please select a valid service." }, { status: 400 });
    }
    if (message.length < 20 || message.length > 5000) {
      return NextResponse.json(
        { error: "Please share between 20 and 5000 characters about your project." },
        { status: 400 },
      );
    }

    if (!hasDatabaseEnv()) {
      return NextResponse.json(
        { error: "Dashboard database is not connected yet." },
        { status: 503 },
      );
    }

    // Resolve plan & price strictly from the database (never trust frontend price)
    let resolvedPlanName: string | null = null;
    let resolvedAmountInr: number | null = null;
    let budgetLabel = "Without Pay (Free Enquiry)";

    if (planId) {
      const plan = await getPlanByIdFromDb(planId);
      if (!plan) {
        return NextResponse.json({ error: "Selected plan not found." }, { status: 404 });
      }
      if (!plan.allow_without_pay) {
        return NextResponse.json(
          { error: "This plan requires payment to proceed." },
          { status: 400 },
        );
      }
      resolvedPlanName = plan.name;
      resolvedAmountInr = plan.price_amount;
      const priceText =
        typeof plan.price_amount === "number" ? formatInr(plan.price_amount) : plan.price_display;
      budgetLabel = `${plan.name} (${priceText}) — Without Pay`;
    }

    const enquiryId = crypto.randomUUID();
    try {
      await executeSql(
        `INSERT INTO enquiries (id, full_name, email, phone, service, budget, description, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'new')`,
        [enquiryId, name, email, phone, service, budgetLabel, message],
      );
    } catch (err) {
      console.error("[enquiries] insert failed:", err);
      return NextResponse.json(
        { error: "Failed to save enquiry to dashboard." },
        { status: 500 },
      );
    }

    // Create admin notification + send email (Resend primary, SMTP fallback).
    // Never blocks or rolls back the saved enquiry if notification/email fails.
    try {
      await createEnquiryNotification({
        enquiryId,
        name,
        email,
        phone,
        service,
        budget: budgetLabel,
        message,
        submittedAt: new Date(),
      });
    } catch (notifyErr) {
      console.error("[enquiries] notification delivery failed:", notifyErr);
    }

    const whatsappUrl = buildWhatsAppEnquiryUrl({
      name,
      email,
      phone,
      service,
      planName: resolvedPlanName,
      amountInr: resolvedAmountInr,
      paymentMode: "without_pay",
      message,
    });

    return NextResponse.json({
      ok: true,
      enquiryId,
      whatsappUrl,
    });
  } catch (err) {
    console.error("[enquiries] unexpected error:", err);
    return NextResponse.json(
      { error: "Unexpected server error." },
      { status: 500 },
    );
  }
}
