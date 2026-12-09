import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildWhatsAppEnquiryUrl, formatInr } from "@/lib/catalog";
import { createSupabaseAdminClient, hasSupabaseAdminEnv } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret || !hasSupabaseAdminEnv()) {
      return NextResponse.json(
        { error: "Payment verification is not configured." },
        { status: 503 },
      );
    }

    const body = (await request.json()) as {
      paymentRecordId?: string;
      enquiryId?: string;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const paymentRecordId = String(body.paymentRecordId ?? "").trim();
    const enquiryId = String(body.enquiryId ?? "").trim();
    const orderId = String(body.razorpay_order_id ?? "").trim();
    const paymentId = String(body.razorpay_payment_id ?? "").trim();
    const signature = String(body.razorpay_signature ?? "").trim();

    if (!paymentRecordId || !orderId || !paymentId || !signature) {
      return NextResponse.json({ error: "Missing payment verification fields." }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const admin = createSupabaseAdminClient();

    if (expectedSignature !== signature) {
      await admin
        .from("payments")
        .update({ status: "failed" })
        .eq("id", paymentRecordId)
        .eq("reference_id", orderId)
        .neq("status", "paid");

      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    // Idempotency check: if already verified & paid, return existing record safely
    const { data: existingPayment } = await admin
      .from("payments")
      .select("*")
      .eq("id", paymentRecordId)
      .single();

    if (existingPayment?.status === "paid" && existingPayment.reference_id === paymentId) {
      const whatsappUrl = buildWhatsAppEnquiryUrl({
        name: String(existingPayment.client_name),
        email: String(existingPayment.client_email),
        phone: String(existingPayment.client_phone),
        service: String(existingPayment.project_title),
        planName: String(existingPayment.project_title),
        amountInr:
          typeof existingPayment.amount_inr === "number" ? existingPayment.amount_inr : null,
        paymentMode: "pay",
        paymentStatus: "paid",
        razorpayPaymentId: paymentId,
        message: `Paid booking for ${existingPayment.project_title}`,
      });
      return NextResponse.json({
        ok: true,
        enquiryId,
        paymentRecordId: existingPayment.id,
        whatsappUrl,
      });
    }

    const { data: updatedPayment, error } = await admin
      .from("payments")
      .update({
        status: "paid",
        reference_id: paymentId,
        paid_at: new Date().toISOString(),
      })
      .eq("id", paymentRecordId)
      .eq("reference_id", orderId)
      .select("*")
      .single();

    if (error || !updatedPayment) {
      if (error) console.error("[razorpay/verify] update failed:", error.message);
      return NextResponse.json(
        { error: "Failed to update payment status." },
        { status: 500 },
      );
    }

    let enquiryDescription = "";
    let enquiryService = String(updatedPayment.project_title);

    if (enquiryId) {
      const { data: enq } = await admin
        .from("enquiries")
        .select("service, description, budget")
        .eq("id", enquiryId)
        .single();

      if (enq) {
        enquiryDescription = String(enq.description ?? "");
        enquiryService = String(enq.service ?? enquiryService);
        await admin
          .from("enquiries")
          .update({
            budget: `${updatedPayment.project_title} (${formatInr(updatedPayment.amount_inr)}) — Paid [${paymentId}]`,
          })
          .eq("id", enquiryId);
      }
    }

    const whatsappUrl = buildWhatsAppEnquiryUrl({
      name: String(updatedPayment.client_name),
      email: String(updatedPayment.client_email),
      phone: String(updatedPayment.client_phone),
      service: enquiryService,
      planName: String(updatedPayment.project_title),
      amountInr: typeof updatedPayment.amount_inr === "number" ? updatedPayment.amount_inr : null,
      paymentMode: "pay",
      paymentStatus: "paid",
      razorpayPaymentId: paymentId,
      message: enquiryDescription || `Paid booking for ${updatedPayment.project_title}`,
    });

    return NextResponse.json({
      ok: true,
      enquiryId,
      paymentRecordId: updatedPayment.id,
      whatsappUrl,
    });
  } catch (err) {
    console.error("[razorpay/verify] unexpected error:", err);
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 },
    );
  }
}
