import type { Metadata } from "next";
import { SubpageShell } from "@/components/SubpageShell";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Refund and Cancellation Policy for bookings and project payments made with Lush Software Development.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <SubpageShell
      eyebrow="Legal · Refunds"
      title="Refund &amp; Cancellation Policy"
      subtitle="Effective Date: December 8, 2026 — Clear and transparent terms for online bookings and project milestones."
    >
      <div className="space-y-8 text-[15px] leading-[1.85] font-light text-muted">
        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">1. Cancellation Before Project Kickoff</h2>
          <p className="mt-2">
            If you cancel a booking within 24 hours of payment and before design, architecture, or
            development work has commenced, you are eligible for a full refund minus any non-recoverable
            payment gateway transaction fees.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">2. Cancellation During Active Work</h2>
          <p className="mt-2">
            Once work has commenced, milestone payments correspond to engineering and design hours
            already allocated. Any unutilized portion of an advance payment beyond completed work may
            be refunded at the studio&rsquo;s discretion after a fair scope review.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">3. Non-Refundable Items</h2>
          <p className="mt-2">
            Domain registrations, SSL certificates, cloud hosting subscriptions, third-party SaaS
            licenses, or paid API credits purchased on your behalf are non-refundable once provisioned.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">4. Refund Processing Timeline</h2>
          <p className="mt-2">
            Approved refunds are processed back to the original payment method via Razorpay within
            5–7 business days. To request a cancellation or refund, email{" "}
            <a href={CONTACT.emailHref} className="text-gold underline-offset-4 hover:underline">
              {CONTACT.email}
            </a>{" "}
            with your payment reference ID, or call{" "}
            <a href={CONTACT.phoneHref} className="text-gold underline-offset-4 hover:underline">
              {CONTACT.phoneDisplay}
            </a>
            .
          </p>
        </section>
      </div>
    </SubpageShell>
  );
}
