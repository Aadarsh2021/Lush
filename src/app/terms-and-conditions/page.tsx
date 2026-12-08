import type { Metadata } from "next";
import { SubpageShell } from "@/components/SubpageShell";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and Conditions governing website, e-commerce, custom web, and mobile app development services by Lush Software Development.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsAndConditionsPage() {
  return (
    <SubpageShell
      eyebrow="Legal · Terms"
      title="Terms &amp; Conditions"
      subtitle="Effective Date: December 8, 2026 — Please read these terms carefully before engaging Lush Software Development."
    >
      <div className="space-y-8 text-[15px] leading-[1.85] font-light text-muted">
        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">1. Scope of Services</h2>
          <p className="mt-2">
            Lush Software Development provides website design and development, e-commerce solutions,
            custom web applications, and mobile app development. Starting package prices shown on our
            website represent baseline scopes; final deliverables, timelines, and pricing are confirmed
            in writing prior to project kickoff.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">2. Client Responsibilities</h2>
          <p className="mt-2">
            Timely delivery depends on receiving required brand assets, content, credentials, and
            milestone feedback from the client. Delays in client approvals or content delivery may
            shift projected launch dates accordingly.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">3. Intellectual Property</h2>
          <p className="mt-2">
            Upon full and final payment, ownership of custom-built deliverables transfers to the
            client, excluding any open-source libraries, third-party licenses, or pre-existing studio
            tooling which remain subject to their respective licenses.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">4. Third-Party Services</h2>
          <p className="mt-2">
            Projects may integrate third-party providers such as domain registrars, cloud hosting,
            payment gateways (e.g., Razorpay), or databases. Any ongoing fees charged by third-party
            providers are borne directly by the client unless explicitly included in a written plan.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.5rem] font-normal text-ink">5. Limitation of Liability &amp; Governing Law</h2>
          <p className="mt-2">
            To the maximum extent permitted by law, Lush Software Development&rsquo;s total liability
            for any claim shall not exceed the fees paid by the client for the specific project phase.
            These terms are governed by the laws of India, with jurisdiction in New Delhi. For
            questions, reach us at{" "}
            <a href={CONTACT.emailHref} className="text-gold underline-offset-4 hover:underline">
              {CONTACT.email}
            </a>
            .
          </p>
        </section>
      </div>
    </SubpageShell>
  );
}
