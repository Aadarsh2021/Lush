"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { CONTACT, SERVICES } from "@/lib/contact";

function safeWhatsappUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (
      parsed.protocol !== "https:" ||
      (parsed.hostname !== "wa.me" && parsed.hostname !== "api.whatsapp.com")
    ) {
      return null;
    }
    return `https://${parsed.hostname}${parsed.pathname}${parsed.search}`;
  } catch {
    return null;
  }
}

export function StandaloneContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState<string>(SERVICES[0]);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!consent) {
      setStatus("error");
      setFeedback("Please accept the Privacy Policy consent checkbox before submitting.");
      return;
    }
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service,
          planId: null,
          message: message.trim(),
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; whatsappUrl?: string; error?: string }
        | null;

      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "Could not submit your enquiry. Please try again.");
      }

      if (data.whatsappUrl) {
        const safeUrl = safeWhatsappUrl(data.whatsappUrl);
        if (safeUrl) {
          setWhatsappUrl(safeUrl);
          window.open(safeUrl, "_blank", "noopener,noreferrer");
        }
      }

      setStatus("success");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setConsent(false);
    } catch (err) {
      setStatus("error");
      setFeedback(
        err instanceof Error ? err.message : "Something went wrong. Please email or call us directly.",
      );
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-[4px] border border-gold/30 bg-[#0F1115] p-6 sm:p-8">
        <div className="flex items-center gap-3 text-gold">
          <CheckCircle2 className="size-6 shrink-0" aria-hidden="true" />
          <h3 className="font-display text-[1.6rem] font-normal text-ink">Enquiry received</h3>
        </div>
        <p className="mt-3 text-[15px] leading-[1.75] font-light text-muted">
          Thank you — your message has been saved to our studio dashboard and we&rsquo;ll get back to
          you shortly.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-[12px] font-medium tracking-[0.1em] text-[#08090B] uppercase transition-colors hover:bg-gold-bright"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Open WhatsApp Message
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="inline-flex min-h-11 items-center rounded-full border border-line px-5 py-2.5 text-[12px] font-medium tracking-[0.1em] text-soft uppercase transition-colors hover:border-gold/50 hover:text-gold-bright"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-[4px] border border-line bg-[#0C0E12] p-6 sm:p-8"
    >
      <div>
        <label htmlFor="contact-name" className="block text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
          Full Name
        </label>
        <input
          id="contact-name"
          type="text"
          required
          minLength={2}
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="mt-2 w-full rounded-[3px] border border-line bg-[#08090B] px-4 py-3 text-[15px] text-ink placeholder:text-dim/60 focus:border-gold focus:outline-none"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-email" className="block text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-2 w-full rounded-[3px] border border-line bg-[#08090B] px-4 py-3 text-[15px] text-ink placeholder:text-dim/60 focus:border-gold focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="block text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
            Phone / WhatsApp
          </label>
          <input
            id="contact-phone"
            type="tel"
            required
            maxLength={30}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="mt-2 w-full rounded-[3px] border border-line bg-[#08090B] px-4 py-3 text-[15px] text-ink placeholder:text-dim/60 focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-service" className="block text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
          Service
        </label>
        <select
          id="contact-service"
          value={service}
          onChange={(e) => setService(e.target.value)}
          className="mt-2 w-full rounded-[3px] border border-line bg-[#08090B] px-4 py-3 text-[15px] text-ink focus:border-gold focus:outline-none"
        >
          {SERVICES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-[11px] font-medium tracking-[0.16em] text-dim uppercase">
          Project Details
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          minLength={20}
          maxLength={5000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your project goals, timeline, and any specific requirements (minimum 20 characters)..."
          className="mt-2 w-full rounded-[3px] border border-line bg-[#08090B] px-4 py-3 text-[15px] text-ink placeholder:text-dim/60 focus:border-gold focus:outline-none"
        />
      </div>

      <div className="flex items-start gap-3">
        <input
          id="contact-consent"
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 size-4 shrink-0 cursor-pointer accent-[#D8B875]"
        />
        <label htmlFor="contact-consent" className="cursor-pointer text-[13px] leading-[1.6] text-muted">
          I consent to{" "}
          <span className="text-ink">{CONTACT.legalName}</span> collecting my name, email, phone, and
          project details to respond to this enquiry in accordance with the{" "}
          <Link href="/privacy-policy" className="text-gold underline underline-offset-4 hover:text-gold-bright">
            Privacy Policy
          </Link>
          .
        </label>
      </div>

      {status === "error" && feedback ? (
        <p className="text-[13.5px] text-red-400" role="alert">
          {feedback}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-6 py-3 text-[13px] font-medium tracking-[0.08em] text-[#08090B] uppercase transition-colors hover:bg-gold-bright disabled:opacity-60"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Sending...
          </>
        ) : (
          <>
            <Send className="size-4" aria-hidden="true" />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
