import type { Metadata } from "next";
import { SubpageShell } from "@/components/SubpageShell";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Lush Software Development — how we collect, use, and protect your project enquiry and payment information.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <SubpageShell
      eyebrow="Legal · Privacy"
      title="Privacy Policy"
      subtitle="Effective Date: December 8, 2026 — Lush Software Development, Greater Kailash-1, New Delhi."
    >
      <div className="space-y-8 text-[15px] leading-[1.85] font-light text-muted">
        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">1. Information We Collect</h2>
          <p className="mt-2">
            When you submit a project enquiry or initiate a booking on our website, we collect the
            details you voluntarily provide: your full name, email address, phone/WhatsApp number,
            selected service or plan, and project description.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">2. How We Use Your Information</h2>
          <p className="mt-2">
            We use your information solely to respond to your enquiry, prepare project proposals or
            quotations, deliver contracted software development services, and communicate with you via
            email, phone, or WhatsApp. We never sell or rent your personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">3. Payments &amp; Security</h2>
          <p className="mt-2">
            Online payments are processed securely through Razorpay. Lush Software Development does
            not store your credit card, debit card, net-banking, or UPI credentials on our servers.
            Enquiry and payment status records are stored securely with access restricted to authorized
            studio administrators.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">4. Cookies &amp; Analytics</h2>
          <p className="mt-2">
            We use essential cookies only where required for secure studio administration. Public
            browsing does not require user accounts or tracking cookies.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">5. Data Retention &amp; Your Rights</h2>
          <p className="mt-2">
            You may request access to, correction of, or deletion of your enquiry records at any time
            by contacting us at{" "}
            <a href={CONTACT.emailHref} className="text-gold underline-offset-4 hover:underline">
              {CONTACT.email}
            </a>{" "}
            or calling{" "}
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
