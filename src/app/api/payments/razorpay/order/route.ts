import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { formatInr, getPlanByIdFromDb } from "@/lib/catalog";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { createSupabaseAdminClient, hasSupabaseAdminEnv } from "@/lib/supabase/admin";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS = /^\d{7,15}$/;
const ORDER_WINDOW_MS = 10 * 60 * 1000;
const ORDER_MAX_REQUESTS = 10;

export async function POST(request: Request) {
  try {
    const rate = checkRateLimit(
      `razorpay-order:${getClientIp(request)}`,
      ORDER_MAX_REQUESTS,
      ORDER_WINDOW_MS,
    );
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many payment attempts. Please try again in a few minutes." },
        { status: 429 },
      );
    }
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            "Razorpay is not configured yet. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local.",
        },
        { status: 503 },
      );
    }

    if (!hasSupabaseAdminEnv()) {
      return NextResponse.json(
        {
          error:
            "Dashboard database is not connected yet. Add Supabase credentials to .env.local.",
        },
        { status: 503 },
      );
    }

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      service?: string;
      planId?: string;
      message?: string;
    };

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const service = String(body.service ?? "").trim();
    const message = String(body.message ?? "").trim();
    const planId = String(body.planId ?? "").trim();

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json({ error: "Please enter a valid full name (2–120 characters)." }, { status: 400 });
    }
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (phone.length > 30 || !PHONE_DIGITS.test(phone.replace(/[^\d]/g, ""))) {
      return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }
    if (!service || service.length > 120 || !planId || planId.length > 120) {
      return NextResponse.json(
        { error: "Please select a payable plan to proceed with payment." },
        { status: 400 },
      );
    }
    if (message.length < 20 || message.length > 5000) {
      return NextResponse.json(
        { error: "Please share between 20 and 5000 characters about your project." },
        { status: 400 },
      );
    }

    // Fetch price strictly from Supabase DB — never accept price/amount from client
    const plan = await getPlanByIdFromDb(planId);
    if (!plan) {
      return NextResponse.json({ error: "Selected plan not found." }, { status: 404 });
    }
    if (!plan.allow_pay || !plan.price_amount || plan.price_amount <= 0) {
      return NextResponse.json(
        { error: "Online payment is not enabled for this plan. Please use Without Pay enquiry." },
        { status: 400 },
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const amountPaise = plan.price_amount * 100;
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `lush_${Date.now()}`,
      notes: {
        plan_id: plan.id,
        plan_name: plan.name,
        customer_name: name,
        customer_email: email,
      },
    });

    const admin = createSupabaseAdminClient();

    const [{ data: paymentRow, error: paymentErr }, { data: enquiryRow, error: enquiryErr }] =
      await Promise.all([
        admin
          .from("payments")
          .insert({
            client_name: name,
            client_email: email,
            client_phone: phone,
            project_title: `${service} — ${plan.name}`,
            amount_inr: plan.price_amount,
            status: "pending",
            provider: "Razorpay",
            reference_id: order.id,
          })
          .select("id")
          .single(),
        admin
          .from("enquiries")
          .insert({
            full_name: name,
            email,
            phone,
            service,
            budget: `${plan.name} (${formatInr(plan.price_amount)}) — Pay Now [Pending]`,
            description: message,
            status: "new",
          })
          .select("id")
          .single(),
      ]);

    if (paymentErr || !paymentRow || enquiryErr || !enquiryRow) {
      console.error("[razorpay/order] DB insert failed:", paymentErr?.message || enquiryErr?.message);
      return NextResponse.json(
        { error: "Failed to record order in dashboard." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      ok: true,
      keyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentRecordId: paymentRow.id,
      enquiryId: enquiryRow.id,
      planName: plan.name,
      amountInr: plan.price_amount,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create payment order." },
      { status: 500 },
    );
  }
}
