import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildWhatsAppEnquiryUrl, formatInr } from "@/lib/catalog";
import { executeSql, hasDatabaseEnv, queryRows, toMysqlDatetime } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const VERIFY_WINDOW_MS = 10 * 60 * 1000;
const VERIFY_MAX_REQUESTS = 30;

function safeHexEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, "utf8");
  const bBuf = Buffer.from(b, "utf8");
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

interface PaymentRow {
  id: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  project_title: string;
  amount_inr: number;
  status: string;
  reference_id: string | null;
}

interface EnquiryRow {
  service: string;
  description: string;
  budget: string;
}

export async function POST(request: Request) {
  try {
    const rate = checkRateLimit(
      `razorpay-verify:${getClientIp(request)}`,
      VERIFY_MAX_REQUESTS,
      VERIFY_WINDOW_MS,
    );
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please try again shortly." },
        { status: 429 },
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret || !hasDatabaseEnv()) {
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

    if (!safeHexEqual(expectedSignature, signature)) {
      await executeSql(
        `UPDATE payments SET status = 'failed' WHERE id = ? AND reference_id = ? AND status <> 'paid'`,
        [paymentRecordId, orderId],
      );

      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    // Idempotency check: if already verified & paid, return existing record safely
    const existingRows = await queryRows<PaymentRow>(
      `SELECT id, client_name, client_email, client_phone, project_title, amount_inr, status, reference_id
       FROM payments WHERE id = ? LIMIT 1`,
      [paymentRecordId],
    );
    const existingPayment = existingRows[0];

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

    const paidAt = toMysqlDatetime();
    const updateRes = await executeSql(
      `UPDATE payments SET status = 'paid', reference_id = ?, paid_at = ?
       WHERE id = ? AND reference_id = ? AND status <> 'paid'`,
      [paymentId, paidAt, paymentRecordId, orderId],
    );

    if (updateRes.affectedRows === 0) {
      return NextResponse.json(
        { error: "Failed to update payment status." },
        { status: 500 },
      );
    }

    const updatedRows = await queryRows<PaymentRow>(
      `SELECT id, client_name, client_email, client_phone, project_title, amount_inr, status, reference_id
       FROM payments WHERE id = ? LIMIT 1`,
      [paymentRecordId],
    );
    const updatedPayment = updatedRows[0];

    if (!updatedPayment) {
      return NextResponse.json(
        { error: "Failed to load updated payment." },
        { status: 500 },
      );
    }

    let enquiryDescription = "";
    let enquiryService = String(updatedPayment.project_title);

    if (enquiryId) {
      const enqRows = await queryRows<EnquiryRow>(
        `SELECT service, description, budget FROM enquiries WHERE id = ? LIMIT 1`,
        [enquiryId],
      );
      const enq = enqRows[0];

      if (enq) {
        enquiryDescription = String(enq.description ?? "");
        enquiryService = String(enq.service ?? enquiryService);
        await executeSql(
          `UPDATE enquiries SET budget = ? WHERE id = ?`,
          [
            `${updatedPayment.project_title} (${formatInr(updatedPayment.amount_inr)}) — Paid [${paymentId}]`,
            enquiryId,
          ],
        );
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
