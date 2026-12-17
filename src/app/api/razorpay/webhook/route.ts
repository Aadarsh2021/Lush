import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { executeSql, hasDatabaseEnv, toMysqlDatetime } from "@/lib/db";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        status?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        status?: string;
      };
    };
  };
}

function safeHexEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, "utf8");
  const bBuf = Buffer.from(b, "utf8");
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * Handles Razorpay webhook events at /api/razorpay/webhook.
 * Verifies the HMAC-SHA256 x-razorpay-signature header against the raw body
 * and reconciles payment status in MySQL if the client callback missed it.
 */
export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "Webhook secret is not configured." },
        { status: 500 },
      );
    }

    const signature = request.headers.get("x-razorpay-signature")?.trim();
    if (!signature) {
      return NextResponse.json({ error: "Missing webhook signature." }, { status: 400 });
    }

    const rawBody = await request.text();
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (!safeHexEqual(expectedSignature, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }

    if (!hasDatabaseEnv()) {
      return NextResponse.json({ ok: true, skipped: "no-db" });
    }

    const body = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const event = body.event ?? "";
    const paymentEntity = body.payload?.payment?.entity;
    const orderEntity = body.payload?.order?.entity;
    const paymentId = paymentEntity?.id?.trim();
    const orderId = (paymentEntity?.order_id ?? orderEntity?.id)?.trim();

    if ((event === "payment.captured" || event === "order.paid") && orderId && paymentId) {
      const paidAt = toMysqlDatetime();
      await executeSql(
        `UPDATE payments
         SET status = 'paid', reference_id = ?, paid_at = COALESCE(paid_at, ?)
         WHERE reference_id = ? AND status <> 'paid'`,
        [paymentId, paidAt, orderId],
      );
    } else if (event === "payment.failed" && orderId) {
      await executeSql(
        `UPDATE payments
         SET status = 'failed'
         WHERE reference_id = ? AND status <> 'paid'`,
        [orderId],
      );
    }

    return NextResponse.json({ ok: true, event });
  } catch (error) {
    console.error("[razorpay/webhook] error:", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
