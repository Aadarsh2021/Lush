import crypto from "node:crypto";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { formatInr, getPlanByIdFromDb } from "@/lib/catalog";
import { executeSql, hasDatabaseEnv } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS = /^\d{7,15}$/;
const ORDER_WINDOW_MS = 10 * 60 * 1000;
const ORDER_MAX_REQUESTS = 10;

const PAYMENTS_ENABLED = false;

export async function POST(request: Request) {
  // Temporarily disabled pending separate Razorpay account approval.
  if (!PAYMENTS_ENABLED) {
    return NextResponse.json(
      { error: "Online payments are temporarily disabled. Please submit a free enquiry instead." },
      { status: 503 },
    );
  }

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
        { error: "Razorpay is not configured yet." },
        { status: 503 },
      );
    }

    if (!hasDatabaseEnv()) {
      return NextResponse.json(
        { error: "Dashboard database is not connected yet." },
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

    // Fetch price strictly from DB — never accept price/amount from client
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

    const baseInr = plan.price_amount;
    const gstInr = Math.round(baseInr * 0.18);
    const totalInr = baseInr + gstInr;
    const amountPaise = totalInr * 100;

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `lush_${Date.now()}`,
      notes: {
        plan_id: plan.id,
        plan_name: plan.name,
        base_amount_inr: String(baseInr),
        gst_18_inr: String(gstInr),
        total_amount_inr: String(totalInr),
        customer_name: name,
        customer_email: email,
      },
    });

    const paymentRecordId = crypto.randomUUID();
    const enquiryId = crypto.randomUUID();

    try {
      await Promise.all([
        executeSql(
          `INSERT INTO payments (id, client_name, client_email, client_phone, project_title, amount_inr, status, provider, reference_id)
           VALUES (?, ?, ?, ?, ?, ?, 'pending', 'Razorpay', ?)`,
          [
            paymentRecordId,
            name,
            email,
            phone,
            `${service} — ${plan.name} (incl. 18% GST)`,
            totalInr,
            order.id,
          ],
        ),
        executeSql(
          `INSERT INTO enquiries (id, full_name, email, phone, service, budget, description, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'new')`,
          [
            enquiryId,
            name,
            email,
            phone,
            service,
            `${plan.name} (${formatInr(baseInr)} + 18% GST = ${formatInr(totalInr)}) — Pay Now [Pending]`,
            message,
          ],
        ),
      ]);
    } catch (err) {
      console.error("[razorpay/order] DB insert failed:", err);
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
      paymentRecordId,
      enquiryId,
      planName: plan.name,
      baseAmountInr: baseInr,
      gstAmountInr: gstInr,
      amountInr: totalInr,
    });
  } catch (err) {
    console.error("[razorpay/order] unexpected error:", err);
    return NextResponse.json(
      { error: "Failed to create payment order." },
      { status: 500 },
    );
  }
}
