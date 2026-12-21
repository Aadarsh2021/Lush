"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { useReveals } from "@/lib/motion";
import { lenisScrollTo } from "@/lib/lenis";
import { SectionHeading } from "@/components/ui";
import {
  CONTACT,
  PRESET_EVENT,
  PRESET_PLAN_EVENT,
  requestService,
  type ServiceValue,
} from "@/lib/contact";
import type { PaymentMode, PricingPlanItem, ServiceItem } from "@/lib/types";
import { cn } from "@/utils/cn";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/* ------------------------------------------------------------------ */
/*  Form                                                               */
/* ------------------------------------------------------------------ */

type FormValues = {
  name: string;
  email: string;
  phone: string;
  service: string;
  planId: string;
  paymentMode: PaymentMode;
  message: string;
  company: string;
  consent: boolean;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;
type Status = "idle" | "submitting" | "success" | "error";

const EMPTY_VALUES: FormValues = {
  name: "",
  email: "",
  phone: "",
  service: "",
  planId: "",
  paymentMode: "without_pay",
  message: "",
  company: "",
  consent: false,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS = /^\d{7,15}$/;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  const phoneDigits = values.phone.replace(/[^\d]/g, "");
  if (!PHONE_DIGITS.test(phoneDigits)) {
    errors.phone = "Please enter a valid phone number with 7–15 digits.";
  }
  if (!values.service) errors.service = "Please select the service you need.";
  if (values.message.trim().length < 20) {
    errors.message = "Please share a little more detail (at least 20 characters).";
  }
  if (!values.consent) {
    errors.consent = "Please accept the Privacy Policy consent before continuing.";
  }
  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-[11px] leading-snug text-[#E0A79F]">
      {message}
    </p>
  );
}

export function Contact({
  plans,
  services,
}: {
  plans: PricingPlanItem[];
  services: ServiceItem[];
}) {
  const scope = useReveals<HTMLElement>();
  const formCardRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const serviceRef = useRef<HTMLSelectElement>(null);

  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const [successName, setSuccessName] = useState("");
  const [successPaid, setSuccessPaid] = useState(false);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState("");
  const [paymentModal, setPaymentModal] = useState<{
    state: "verifying" | "success" | "failed";
    title: string;
    message: string;
    planName?: string;
    amountLabel?: string;
    paymentId?: string;
    whatsappUrl?: string;
  } | null>(null);

  const errors = useMemo(() => validate(values), [values]);

  const serviceOptions = useMemo(() => {
    const names = services.map((s) => s.form_value);
    if (!names.includes("Not sure yet")) names.push("Not sure yet");
    return names;
  }, [services]);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === values.planId) ?? null,
    [plans, values.planId],
  );
  const formatInrClient = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  const selectedPlanBaseInr = selectedPlan?.price_amount ?? 0;
  const selectedPlanGstInr = Math.round(selectedPlanBaseInr * 0.18);
  const selectedPlanTotalInr = selectedPlanBaseInr + selectedPlanGstInr;

  // Pay Now temporarily disabled pending separate Razorpay account approval.
  const canPaySelectedPlan = false;
  // const canPaySelectedPlan = Boolean(
  //   selectedPlan && selectedPlan.allow_pay && selectedPlan.price_amount && selectedPlan.price_amount > 0,
  // );
  const canWithoutPaySelectedPlan = selectedPlan ? selectedPlan.allow_without_pay : true;

  const applyPreset = (service: ServiceValue, planId?: string) => {
    const matchedPlan = planId ? plans.find((p) => p.id === planId) : undefined;
    setValues((current) => ({
      ...current,
      service,
      planId: planId ?? current.planId,
      paymentMode:
        matchedPlan && !matchedPlan.allow_without_pay && matchedPlan.allow_pay
          ? "pay"
          : matchedPlan && !matchedPlan.allow_pay
            ? "without_pay"
            : current.paymentMode,
    }));
    setTouched((current) => ({ ...current, service: false }));
    if (status === "success") setStatus("idle");
    window.setTimeout(() => {
      const card = formCardRef.current;
      if (card) {
        lenisScrollTo(card);
        window.setTimeout(() => serviceRef.current?.focus({ preventScroll: true }), 480);
      }
    }, 60);
  };

  useEffect(() => {
    const onPreset = (event: Event) => {
      const service = (event as CustomEvent<ServiceValue>).detail;
      const matchingPlan = plans.find((p) => p.form_value === service);
      setValues((current) => ({
        ...current,
        service,
        planId: matchingPlan ? matchingPlan.id : "",
        paymentMode:
          matchingPlan && !matchingPlan.allow_pay ? "without_pay" : current.paymentMode,
      }));
      setTouched((current) => ({ ...current, service: false }));
      setStatus((currentStatus) => (currentStatus === "success" ? "idle" : currentStatus));
    };

    const onPlanPreset = (event: Event) => {
      const detail = (event as CustomEvent<{ planId: string; service: ServiceValue }>).detail;
      const matched = plans.find((p) => p.id === detail.planId);
      setValues((current) => ({
        ...current,
        service: detail.service,
        planId: detail.planId,
        paymentMode:
          matched && !matched.allow_pay ? "without_pay" : current.paymentMode,
      }));
      setTouched((current) => ({ ...current, service: false }));
      setStatus((currentStatus) => (currentStatus === "success" ? "idle" : currentStatus));
    };

    window.addEventListener(PRESET_EVENT, onPreset as EventListener);
    window.addEventListener(PRESET_PLAN_EVENT, onPlanPreset as EventListener);
    return () => {
      window.removeEventListener(PRESET_EVENT, onPreset as EventListener);
      window.removeEventListener(PRESET_PLAN_EVENT, onPlanPreset as EventListener);
    };
  }, [plans]);

  const update = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((current) => {
      const next = { ...current, [field]: value };
      if (field === "planId") {
        const plan = plans.find((p) => p.id === value);
        if (plan) {
          if (!next.service) next.service = plan.form_value;
          if (!plan.allow_pay || !plan.price_amount) {
            next.paymentMode = "without_pay";
          } else if (!plan.allow_without_pay) {
            next.paymentMode = "pay";
          }
        } else {
          next.paymentMode = "without_pay";
        }
      }
      return next;
    });
    if (status === "error") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const focusFirstError = (nextErrors: FormErrors) => {
    const order: (keyof FormValues)[] = ["name", "email", "phone", "service", "message"];
    const first = order.find((field) => nextErrors[field]);
    if (!first) return;
    const element =
      first === "service"
        ? document.getElementById("service")
        : first === "message"
          ? document.getElementById("message")
          : document.getElementById(first);
    element?.focus();
  };

  const openWhatsapp = (url: string) => {
    if (!url) return;
    try {
      const parsed = new URL(url);
      if (
        parsed.protocol !== "https:" ||
        (parsed.hostname !== "wa.me" && parsed.hostname !== "api.whatsapp.com")
      ) {
        return;
      }
      const safeUrl = `https://${parsed.hostname}${parsed.pathname}${parsed.search}`;
      setLastWhatsappUrl(safeUrl);
      window.open(safeUrl, "_blank", "noopener,noreferrer");
    } catch {
      // Ignore malformed URLs
    }
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("idle");
      focusFirstError(nextErrors);
      return;
    }

    // Honeypot — silently ignore automated submissions.
    if (values.company.trim() !== "") return;

    setStatus("submitting");
    setFeedback("");

    const activeMode: PaymentMode =
      values.paymentMode === "pay" && canPaySelectedPlan ? "pay" : "without_pay";

    try {
      if (activeMode === "without_pay") {
        const response = await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: values.name.trim(),
            email: values.email.trim(),
            phone: values.phone.trim(),
            service: values.service,
            planId: values.planId || null,
            message: values.message.trim(),
          }),
        });

        const data = (await response.json().catch(() => null)) as
          | { ok?: boolean; whatsappUrl?: string; error?: string }
          | null;

        if (!response.ok || !data?.ok) {
          throw new Error(
            data?.error || "We couldn't submit your enquiry. Please try again.",
          );
        }

        if (data.whatsappUrl) {
          openWhatsapp(data.whatsappUrl);
        }

        setSuccessName(values.name.trim().split(" ")[0] || "there");
        setSuccessPaid(false);
        setStatus("success");
        setValues(EMPTY_VALUES);
        setTouched({});
        setSubmitted(false);
        return;
      }

      // Pay Now flow — order amount is strictly computed on the server from Supabase DB
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          "Payment gateway could not be loaded. Please check your connection or use Without Pay enquiry.",
        );
      }

      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          service: values.service,
          planId: values.planId,
          message: values.message.trim(),
        }),
      });

      const orderData = (await orderRes.json().catch(() => null)) as
        | {
            ok?: boolean;
            keyId?: string;
            orderId?: string;
            amount?: number;
            currency?: string;
            paymentRecordId?: string;
            enquiryId?: string;
            planName?: string;
            error?: string;
          }
        | null;

      if (!orderRes.ok || !orderData?.ok || !orderData.orderId || !orderData.keyId) {
        throw new Error(
          orderData?.error || "Could not initialize payment. Please try Without Pay enquiry.",
        );
      }

      const customerName = values.name.trim();
      const customerEmail = values.email.trim();
      const customerPhone = values.phone.trim();
      const planLabel = orderData.planName || values.service;
      const amountLabel = orderData.amount
        ? formatInrClient(Math.round(orderData.amount / 100))
        : undefined;

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency ?? "INR",
        name: "Lush Software Development",
        description: planLabel,
        order_id: orderData.orderId,
        redirect: false,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: {
          color: "#D8B875",
        },
        modal: {
          backdropclose: false,
          escape: true,
          confirm_close: true,
          ondismiss: () => {
            setStatus("idle");
          },
        },
        handler: async (rzpResponse: {
          razorpay_order_id?: string;
          razorpay_payment_id?: string;
          razorpay_signature?: string;
        }) => {
          setPaymentModal({
            state: "verifying",
            title: "Verifying Payment",
            message: "Please wait while we confirm your payment with Razorpay.",
            planName: planLabel,
            amountLabel,
            paymentId: rzpResponse.razorpay_payment_id,
          });
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                paymentRecordId: orderData.paymentRecordId,
                enquiryId: orderData.enquiryId,
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
              }),
            });

            const verifyData = (await verifyRes.json().catch(() => null)) as
              | { ok?: boolean; whatsappUrl?: string; error?: string }
              | null;

            if (!verifyRes.ok || !verifyData?.ok) {
              throw new Error(verifyData?.error || "Payment verification failed.");
            }

            setLastWhatsappUrl(verifyData.whatsappUrl ?? "");
            setSuccessName(customerName.split(" ")[0] || "there");
            setSuccessPaid(true);
            setStatus("success");
            setValues(EMPTY_VALUES);
            setTouched({});
            setSubmitted(false);
            setPaymentModal({
              state: "success",
              title: "Payment Successful",
              message:
                "Thank you! Your payment is confirmed and your project booking has been saved.",
              planName: planLabel,
              amountLabel,
              paymentId: rzpResponse.razorpay_payment_id,
              whatsappUrl: verifyData.whatsappUrl,
            });
          } catch (verifyErr) {
            const msg =
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed. Please contact us on WhatsApp.";
            setStatus("error");
            setFeedback(msg);
            setPaymentModal({
              state: "failed",
              title: "Payment Verification Failed",
              message: msg,
              planName: planLabel,
              amountLabel,
              paymentId: rzpResponse.razorpay_payment_id,
            });
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        const msg =
          resp?.error?.description ||
          "Payment failed. You can retry or choose Without Pay enquiry.";
        setStatus("error");
        setFeedback(msg);
        setPaymentModal({
          state: "failed",
          title: "Payment Failed",
          message: msg,
          planName: planLabel,
          amountLabel,
        });
      });

      rzp.open();
    } catch (error) {
      setStatus("error");
      setFeedback(
        error instanceof Error
          ? error.message
          : "We couldn't send your enquiry. Please try again, or reach us on WhatsApp.",
      );
    }
  };

  const showError = (field: keyof FormValues) =>
    (touched[field] || submitted) && errors[field] ? errors[field] : undefined;

  return (
    <section
      id="contact"
      ref={scope}
      aria-labelledby="contact-title"
      className="relative border-t border-line bg-[#0A0B0E] py-[clamp(3.5rem,8.5vw,7.5rem)]"
    >
      <div className="shell">
        <SectionHeading
          id="contact-title"
          index="05"
          label="Let's build"
          title={"Have an Idea?\nLet's Build Something Exceptional."}
          description="Tell us what you have in mind. Let's create the right digital solution for your business."
          aside={
            <div className="mt-7 flex flex-wrap items-center gap-2 lg:mt-8">
              <a
                href={CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/15 bg-transparent px-4 py-2 text-[11px] font-medium tracking-[0.15em] text-soft uppercase transition-colors hover:border-gold/60 hover:text-gold-bright sm:min-h-10 sm:px-3.5 sm:text-[10.5px]"
              >
                <MessageCircle className="size-3.5" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={CONTACT.phoneHref}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/15 bg-transparent px-4 py-2 text-[11px] font-medium tracking-[0.15em] text-soft uppercase transition-colors hover:border-gold/60 hover:text-gold-bright sm:min-h-10 sm:px-3.5 sm:text-[10.5px]"
              >
                <Phone className="size-3.5" aria-hidden="true" />
                Call the studio
              </a>
            </div>
          }
        />

        {/* Pricing */}
        <div className="mt-9 sm:mt-12 lg:mt-16">
          <div className="hidden grid-cols-12 gap-6 border-b border-line pb-3 text-[10.5px] font-medium tracking-[0.2em] text-dim uppercase lg:grid">
            <span className="col-span-4">Plan / Investment</span>
            <span className="col-span-5">What&rsquo;s included</span>
            <span className="col-span-3 text-right">Start here</span>
          </div>

          <div data-reveal-stagger>
            {plans.map((plan) => (
              <article
                key={plan.id}
                data-reveal-item
                className={cn(
                  "group relative grid grid-cols-1 gap-x-6 gap-y-5 border-b border-line py-7 transition-colors duration-500 sm:gap-y-6 sm:py-8 lg:grid-cols-12 lg:items-start lg:py-9",
                  plan.featured
                    ? "bg-[linear-gradient(90deg,rgba(41,33,22,0.55),rgba(20,23,28,0.5))] px-4 sm:px-5"
                    : "hover:bg-[#0F1115]",
                )}
              >
                {plan.featured ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-0 w-px bg-gold lg:-left-5"
                  />
                ) : null}

                <div className="lg:col-span-4">
                  <div className="flex items-center justify-between gap-3 lg:justify-start">
                    <span className="text-[11.5px] font-medium tracking-[0.18em] text-dim tabular-nums">
                      {plan.number}
                    </span>
                    {plan.tag ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/[0.07] px-2.5 py-[3px] text-[10px] font-medium tracking-[0.14em] text-gold uppercase">
                        <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
                        {plan.tag}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-2.5 font-display text-[clamp(1.6rem,2.5vw,1.85rem)] leading-[1.1] font-normal tracking-[-0.01em] text-ink">
                    {plan.name}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <p
                      className={cn(
                        "font-display text-[clamp(2.1rem,3.4vw,2.6rem)] leading-none font-light tracking-[-0.015em]",
                        plan.featured ? "text-gold" : "text-ink",
                      )}
                    >
                      {plan.price_display}
                    </p>
                    <p className="text-[11px] font-medium tracking-[0.15em] text-dim/85 uppercase sm:text-[10.5px]">
                      {plan.price_amount && plan.price_amount > 0
                        ? `${plan.price_note ? `${plan.price_note} · ` : ""}+ 18% GST`
                        : plan.price_note}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 lg:pt-1">
                  <ul className="grid gap-2.5 sm:gap-2.5">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-[15px] leading-[1.7] font-light text-muted lg:text-[15.5px]"
                      >
                        <Check
                          className={cn(
                            "mt-[5px] size-3.5 shrink-0",
                            plan.featured ? "text-gold" : "text-dim/70",
                          )}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-3 lg:flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() => applyPreset(plan.form_value, plan.id)}
                    className={cn(
                      "group/cta inline-flex min-h-11 w-full items-center justify-between gap-4 rounded-full py-[8px] pr-[8px] pl-5 text-[14px] font-medium transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[13.5px] lg:w-auto lg:min-w-[206px]",
                      plan.featured
                        ? "bg-gold text-[#0A0B0D] hover:bg-gold-bright"
                        : "border border-ink/18 text-soft hover:border-gold/60 hover:text-gold-bright",
                    )}
                  >
                    <span>{plan.cta}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-400",
                        plan.featured
                          ? "bg-[#0A0B0D]/10 group-hover/cta:bg-[#0A0B0D] group-hover/cta:text-gold-bright"
                          : "bg-ink/[0.07] group-hover/cta:bg-gold group-hover/cta:text-[#0A0B0D]",
                      )}
                    >
                      <ArrowUpRight className="size-[13px] transition-transform duration-400 group-hover/cta:-translate-y-px group-hover/cta:translate-x-px" />
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 text-[12.5px] leading-[1.7] text-dim sm:flex-row sm:items-center sm:justify-between lg:text-[13px]">
            <p>Choose a starting point — every plan is shaped around your actual scope.</p>
            <p className="flex items-center gap-2 font-medium tracking-[0.1em] uppercase">
              <span aria-hidden="true" className="h-px w-5 bg-gold/40" />
              No obligation to proceed
            </p>
          </div>
        </div>

        {/* Contact + form */}
        <div
          id="project-form"
          className="mt-16 grid scroll-mt-28 grid-cols-1 gap-10 border-t border-line pt-12 lg:mt-24 lg:grid-cols-12 lg:gap-8 lg:pt-14"
        >
          <div className="lg:col-span-5">
            <p data-reveal className="text-[11.5px] font-medium tracking-[0.2em] text-dim uppercase">
              Speak with the studio
            </p>
            <h3
              data-reveal
              className="mt-4 max-w-[19ch] font-display text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
            >
              A good project starts with a clear conversation.
            </h3>
            <p
              data-reveal
              className="mt-4 max-w-[38ch] text-[15.5px] leading-[1.8] font-light text-muted lg:text-[16.5px]"
            >
              Tell us about the business, the goal and the timeline. We&rsquo;ll come back with a
              considered recommendation — not a sales pitch.
            </p>

            <div className="mt-8 border-t border-line" data-reveal-stagger>
              <a
                data-reveal-item
                href={CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[68px] items-center justify-between gap-4 border-b border-line py-4 transition-colors hover:border-gold/40 sm:py-5"
              >
                <span className="flex items-center gap-3.5">
                  <span className="grid size-9 place-items-center rounded-full border border-gold/25 bg-transparent text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-[#0A0B0D]">
                    <MessageCircle className="size-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[10.5px] font-medium tracking-[0.18em] text-dim uppercase">
                      WhatsApp
                    </span>
                    <span className="mt-1 block text-[15.5px] font-medium tracking-[-0.005em] text-ink">
                      {CONTACT.phoneDisplay}
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 text-dim transition-all duration-400 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold"
                  aria-hidden="true"
                />
              </a>

              <a
                data-reveal-item
                href={CONTACT.phoneHref}
                className="group flex min-h-[68px] items-center justify-between gap-4 border-b border-line py-4 transition-colors hover:border-gold/40 sm:py-5"
              >
                <span className="flex items-center gap-3.5">
                  <span className="grid size-9 place-items-center rounded-full border border-gold/25 bg-transparent text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-[#0A0B0D]">
                    <Phone className="size-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[10.5px] font-medium tracking-[0.18em] text-dim uppercase">
                      Call
                    </span>
                    <span className="mt-1 block text-[15.5px] font-medium tracking-[-0.005em] text-ink">
                      {CONTACT.phoneDisplay}
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 text-dim transition-all duration-400 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold"
                  aria-hidden="true"
                />
              </a>

              <a
                data-reveal-item
                href={CONTACT.emailHref}
                className="group flex min-h-[68px] items-center justify-between gap-4 border-b border-line py-4 transition-colors hover:border-gold/40 sm:py-5"
              >
                <span className="flex items-center gap-3.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/25 bg-transparent text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-[#0A0B0D]">
                    <Mail className="size-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[10.5px] font-medium tracking-[0.18em] text-dim uppercase">
                      Email
                    </span>
                    <span className="mt-1 block break-all text-[15.5px] font-medium tracking-[-0.005em] text-ink">
                      {CONTACT.email}
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-dim transition-all duration-400 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold"
                  aria-hidden="true"
                />
              </a>

              <a
                data-reveal-item
                href={CONTACT.mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[68px] items-center justify-between gap-4 border-b border-line py-4 transition-colors hover:border-gold/40 sm:py-5"
              >
                <span className="flex items-start gap-3.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/25 bg-transparent text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-[#0A0B0D]">
                    <MapPin className="size-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[10.5px] font-medium tracking-[0.18em] text-dim uppercase">
                      Studio
                    </span>
                    <span className="mt-1 block max-w-[30ch] text-[14.5px] leading-[1.7] text-soft/85">
                      {CONTACT.addressLine1},
                      <br />
                      {CONTACT.addressLine2}
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-dim transition-all duration-400 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold"
                  aria-hidden="true"
                />
              </a>
            </div>

            <div
              data-reveal
              className="relative mt-6 overflow-hidden rounded-[3px] border border-line bg-[#0F1115] p-4"
            >
              <div className="grid-field absolute inset-0 opacity-60" />
              <div className="relative flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10.5px] font-medium tracking-[0.16em] text-muted uppercase">
                    Find us
                  </p>
                  <p className="mt-1.5 font-display text-[1.3rem] font-normal text-ink">
                    Greater Kailash-1, New Delhi
                  </p>
                  <a
                    href={CONTACT.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-[11px] font-medium tracking-[0.15em] text-gold uppercase transition-colors hover:text-gold-bright"
                  >
                    Open in Google Maps
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                </div>
                <span className="relative grid size-14 shrink-0 place-items-center rounded-full border border-gold/30 bg-transparent">
                  <span className="absolute inset-2 rounded-full border border-gold/15" />
                  <MapPin className="size-4 text-gold" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          <div ref={formCardRef} className="scroll-mt-28 lg:col-span-7">
            <div
              data-reveal-scale
              className="overflow-hidden rounded-[3px] border border-line bg-[linear-gradient(165deg,#15181D_0%,#101216_60%,#0C0E11_100%)] shadow-[0_30px_80px_-50px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-4 sm:px-7 sm:py-5">
                <div>
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-dim uppercase">
                    Project enquiry
                  </p>
                  <h3 className="mt-2 font-display text-[clamp(1.65rem,2.8vw,2rem)] leading-tight font-light tracking-[-0.015em] text-ink">
                    Tell us what you have in mind.
                  </h3>
                </div>
                <span
                  className="hidden shrink-0 items-center gap-1.5 rounded-full border border-line bg-transparent px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-dim uppercase sm:flex"
                  aria-hidden="true"
                >
                  <ShieldCheck className="size-3 text-gold" />
                  Secure
                </span>
              </div>

              <form onSubmit={onSubmit} noValidate className="px-4 py-5 sm:px-7 sm:py-7">
                <p className="mb-5 text-[12.5px] leading-relaxed text-dim">
                  Fields marked <span className="text-gold">*</span> are required.
                </p>

                {status === "success" ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mb-5 rounded-[3px] border border-[#3F6353] bg-[#121C17] p-4"
                  >
                    <p className="flex items-center gap-2 text-[12px] font-medium text-[#9ECDB5]">
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      Thank you, {successName}.{" "}
                      {successPaid
                        ? "Your payment and project booking are confirmed."
                        : "Your enquiry has been received."}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#8FB6A1]">
                      Your details are saved to our studio dashboard and ready for WhatsApp.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      {lastWhatsappUrl ? (
                        <a
                          href={lastWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.15em] text-[#9ECDB5] uppercase underline decoration-[#9ECDB5]/40 underline-offset-4 hover:decoration-[#9ECDB5]"
                        >
                          <MessageCircle className="size-3" aria-hidden="true" />
                          Open WhatsApp Message
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className="text-[9.5px] font-medium tracking-[0.15em] text-[#9ECDB5] uppercase underline decoration-[#9ECDB5]/30 underline-offset-4 transition-colors hover:decoration-[#9ECDB5]"
                      >
                        Send another enquiry
                      </button>
                    </div>
                  </div>
                ) : null}

                {status === "error" ? (
                  <div
                    role="alert"
                    className="mb-5 rounded-[3px] border border-[#6E4340] bg-[#1B1211] p-4"
                  >
                    <p className="text-[11.5px] leading-relaxed text-[#E0A79F]">{feedback}</p>
                    <a
                      href={CONTACT.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-[9.5px] font-medium tracking-[0.14em] text-[#E0A79F] uppercase underline underline-offset-4"
                    >
                      Message us on WhatsApp instead
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  </div>
                ) : null}

                <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-1.5 block text-[11.5px] font-medium tracking-[0.14em] text-soft/75 uppercase sm:text-[11px]"
                    >
                      Full Name <span className="text-gold">*</span>
                    </label>
                    <input
                      ref={firstFieldRef}
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={values.name}
                      onChange={(event) => update("name", event.target.value)}
                      onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                      className="field"
                      placeholder="Your full name"
                      aria-invalid={Boolean(showError("name"))}
                      aria-describedby={showError("name") ? "name-error" : undefined}
                    />
                    <FieldError id="name-error" message={showError("name")} />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-[11.5px] font-medium tracking-[0.14em] text-soft/75 uppercase sm:text-[11px]"
                    >
                      Email Address <span className="text-gold">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={values.email}
                      onChange={(event) => update("email", event.target.value)}
                      onBlur={() => setTouched((current) => ({ ...current, email: true }))}
                      className="field"
                      placeholder="you@company.com"
                      aria-invalid={Boolean(showError("email"))}
                      aria-describedby={showError("email") ? "email-error" : undefined}
                    />
                    <FieldError id="email-error" message={showError("email")} />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-1.5 block text-[11.5px] font-medium tracking-[0.14em] text-soft/75 uppercase sm:text-[11px]"
                    >
                      Phone Number <span className="text-gold">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={values.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      onBlur={() => setTouched((current) => ({ ...current, phone: true }))}
                      className="field"
                      placeholder="+91 00000 00000"
                      aria-invalid={Boolean(showError("phone"))}
                      aria-describedby={showError("phone") ? "phone-error" : undefined}
                    />
                    <FieldError id="phone-error" message={showError("phone")} />
                  </div>

                  <div>
                    <label
                      htmlFor="service"
                      className="mb-1.5 block text-[11.5px] font-medium tracking-[0.14em] text-soft/75 uppercase sm:text-[11px]"
                    >
                      Service Required <span className="text-gold">*</span>
                    </label>
                    <select
                      ref={serviceRef}
                      id="service"
                      name="service"
                      required
                      value={values.service}
                      onChange={(event) => update("service", event.target.value)}
                      onBlur={() => setTouched((current) => ({ ...current, service: true }))}
                      className={cn(
                        "field appearance-none bg-[length:14px] bg-[right_0.8rem_center] bg-no-repeat pr-9",
                        !values.service && "text-[#9aa5b6]",
                      )}
                      style={{
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2368758A' stroke-width='1.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
                      }}
                      aria-invalid={Boolean(showError("service"))}
                      aria-describedby={showError("service") ? "service-error" : undefined}
                    >
                      <option value="">Select a service</option>
                      {serviceOptions.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </select>
                    <FieldError id="service-error" message={showError("service")} />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="planId"
                      className="mb-1.5 block text-[11.5px] font-medium tracking-[0.14em] text-soft/75 uppercase sm:text-[11px]"
                    >
                      Selected Plan (Optional)
                    </label>
                    <select
                      id="planId"
                      name="planId"
                      value={values.planId}
                      onChange={(event) => update("planId", event.target.value)}
                      className={cn(
                        "field appearance-none bg-[length:14px] bg-[right_0.8rem_center] bg-no-repeat pr-9",
                        !values.planId && "text-[#9aa5b6]",
                      )}
                      style={{
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2368758A' stroke-width='1.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
                      }}
                    >
                      <option value="">No specific plan — Custom enquiry</option>
                      {plans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {plan.name} ({plan.price_display})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pay & Without Pay option */}
                  {selectedPlan && (canPaySelectedPlan || canWithoutPaySelectedPlan) ? (
                    <div className="sm:col-span-2">
                      <span className="mb-2 block text-[11.5px] font-medium tracking-[0.14em] text-soft/75 uppercase sm:text-[11px]">
                        How would you like to proceed?
                      </span>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {canWithoutPaySelectedPlan ? (
                          <button
                            type="button"
                            onClick={() => update("paymentMode", "without_pay")}
                            className={cn(
                              "flex items-center justify-between rounded-[3px] border px-3.5 py-3 text-left transition-colors",
                              values.paymentMode === "without_pay" || !canPaySelectedPlan
                                ? "border-gold/70 bg-gold/[0.08] text-ink"
                                : "border-line bg-[#111317] text-muted hover:border-ink/25",
                            )}
                          >
                            <span className="text-[12.5px] font-medium">
                              Free Enquiry or Get Quotation
                            </span>
                            <MessageCircle
                              className={cn(
                                "size-4 shrink-0",
                                values.paymentMode === "without_pay" || !canPaySelectedPlan
                                  ? "text-gold"
                                  : "text-dim",
                              )}
                              aria-hidden="true"
                            />
                          </button>
                        ) : null}

                        {/* Pay Now button temporarily disabled & commented out
                        {canPaySelectedPlan ? (
                          <button
                            type="button"
                            onClick={() => update("paymentMode", "pay")}
                            className={cn(
                              "flex items-center justify-between rounded-[3px] border px-3.5 py-3 text-left transition-colors",
                              values.paymentMode === "pay"
                                ? "border-gold/70 bg-gold/[0.08] text-ink"
                                : "border-line bg-[#111317] text-muted hover:border-ink/25",
                            )}
                          >
                            <span className="text-[12.5px] font-medium">
                              Pay Now
                            </span>
                            <CreditCard
                              className={cn(
                                "size-4 shrink-0",
                                values.paymentMode === "pay" ? "text-gold" : "text-dim",
                              )}
                              aria-hidden="true"
                            />
                          </button>
                        ) : null}
                        */}
                      </div>

                      {/* GST payable breakdown temporarily disabled & commented out
                      {values.paymentMode === "pay" && canPaySelectedPlan && selectedPlanBaseInr > 0 ? (
                        <div className="mt-3 rounded-[3px] border border-gold/25 bg-gold/[0.04] px-3.5 py-3 text-[12.5px]">
                          <div className="flex items-center justify-between text-muted">
                            <span>Plan Price</span>
                            <span className="tabular-nums">{formatInrClient(selectedPlanBaseInr)}</span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-muted">
                            <span>GST (18%)</span>
                            <span className="tabular-nums">+ {formatInrClient(selectedPlanGstInr)}</span>
                          </div>
                          <div className="mt-2 flex items-center justify-between border-t border-gold/20 pt-2 font-medium text-ink">
                            <span>Total Payable</span>
                            <span className="text-gold tabular-nums">
                              {formatInrClient(selectedPlanTotalInr)}
                            </span>
                          </div>
                        </div>
                      ) : null}
                      */}
                    </div>
                  ) : null}

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="message"
                      className="mb-1.5 block text-[11.5px] font-medium tracking-[0.14em] text-soft/75 uppercase sm:text-[11px]"
                    >
                      Project Details <span className="text-gold">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      required
                      value={values.message}
                      onChange={(event) => update("message", event.target.value)}
                      onBlur={() => setTouched((current) => ({ ...current, message: true }))}
                      className="field min-h-[132px] resize-y"
                      placeholder="A little about your business, what you'd like to build and any timeline you have in mind."
                      aria-invalid={Boolean(showError("message"))}
                      aria-describedby={showError("message") ? "message-error" : "message-hint"}
                    />
                    {showError("message") ? (
                      <FieldError id="message-error" message={showError("message")} />
                    ) : (
                      <p id="message-hint" className="mt-1.5 text-[12.5px] text-dim">
                        A few sentences is plenty to get started.
                      </p>
                    )}
                  </div>
                </div>

                {/* Honeypot — hidden from humans and assistive technology */}
                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label htmlFor="company">Company website</label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.company}
                    onChange={(event) => update("company", event.target.value)}
                  />
                  <input type="checkbox" name="botcheck" tabIndex={-1} defaultChecked={false} />
                </div>

                <div className="mt-5">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      id="consent"
                      name="consent"
                      type="checkbox"
                      checked={values.consent}
                      onChange={(event) => update("consent", event.target.checked)}
                      onBlur={() => setTouched((current) => ({ ...current, consent: true }))}
                      aria-invalid={Boolean(showError("consent"))}
                      aria-describedby={showError("consent") ? "consent-error" : undefined}
                      className="mt-1 size-4 shrink-0 cursor-pointer accent-[#D8B875]"
                    />
                    <span className="text-[12.5px] leading-[1.6] text-muted">
                      I consent to{" "}
                      <span className="text-ink">{CONTACT.legalName}</span> collecting my contact
                      and project details to respond to this enquiry or booking as described in the{" "}
                      <a
                        href="/privacy-policy"
                        className="text-gold underline underline-offset-4 hover:text-gold-bright"
                      >
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>
                  {showError("consent") ? (
                    <FieldError id="consent-error" message={showError("consent")} />
                  ) : null}
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2 text-[11.5px] leading-[1.6] tracking-[0.02em] text-dim sm:text-[11px]">
                    <ShieldCheck className="size-3.5 shrink-0 text-gold/80" aria-hidden="true" />
                    Sent to our studio dashboard &amp; WhatsApp simultaneously.
                  </p>
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className={cn(
                      "group inline-flex min-h-12 w-full shrink-0 items-center justify-between gap-4 rounded-full py-[8px] pr-[8px] pl-5 text-[14.5px] font-medium transition-all duration-400 sm:min-h-0 sm:w-auto sm:text-[14px]",
                      status === "submitting"
                        ? "cursor-wait bg-gold/60 text-[#0A0B0D]"
                        : "bg-gold text-[#0A0B0D] hover:bg-gold-bright",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {status === "submitting" ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : values.paymentMode === "pay" && canPaySelectedPlan ? (
                        <CreditCard className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Send className="size-3.5" aria-hidden="true" />
                      )}
                      {status === "submitting"
                        ? "Processing…"
                        : values.paymentMode === "pay" && canPaySelectedPlan
                          ? `Pay ${formatInrClient(selectedPlanTotalInr)} & Send`
                          : "Send Enquiry"}
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid size-7 place-items-center rounded-full bg-[#0A0B0D]/10 transition-colors group-hover:bg-[#0A0B0D] group-hover:text-gold-bright"
                    >
                      <ArrowUpRight className="size-[13px] transition-transform duration-400 group-hover:-translate-y-px group-hover:translate-x-px" />
                    </span>
                  </button>
                </div>

                <p className="sr-only" aria-live="polite">
                  {status === "submitting"
                    ? "Sending your enquiry."
                    : status === "success"
                      ? "Your enquiry has been sent successfully."
                      : ""}
                </p>
              </form>
            </div>

            <div className="mt-4 flex flex-col gap-1 text-[12.5px] text-dim sm:flex-row sm:items-center sm:justify-between sm:gap-2 lg:text-[13px]">
              <button
                type="button"
                onClick={() => requestService("Not sure yet")}
                className="flex min-h-10 items-center gap-1.5 text-left transition-colors hover:text-soft sm:min-h-0"
              >
                Not sure which service?
                <span className="font-medium text-gold underline decoration-gold/30 underline-offset-4">
                  Start a conversation
                </span>
              </button>
              <p className="flex items-center gap-1.5">
                <MapPin className="size-3" aria-hidden="true" />
                Greater Kailash-1, New Delhi
              </p>
            </div>
          </div>
        </div>
      </div>

      {paymentModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-status-title"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-[4px] border border-line bg-[#101217] p-6 shadow-2xl">
            {paymentModal.state !== "verifying" ? (
              <button
                type="button"
                onClick={() => setPaymentModal(null)}
                aria-label="Close payment status"
                className="absolute top-3.5 right-3.5 flex size-8 items-center justify-center rounded-full text-dim transition-colors hover:bg-white/5 hover:text-ivory"
              >
                <X className="size-4" />
              </button>
            ) : null}

            <div className="flex flex-col items-center text-center">
              <div
                className={cn(
                  "mb-4 flex size-12 items-center justify-center rounded-full border",
                  paymentModal.state === "success"
                    ? "border-[#3F6353] bg-[#121C17] text-[#9ECDB5]"
                    : paymentModal.state === "failed"
                      ? "border-[#6E4340] bg-[#1B1211] text-[#E0A79F]"
                      : "border-gold/40 bg-gold/10 text-gold",
                )}
              >
                {paymentModal.state === "verifying" ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : paymentModal.state === "success" ? (
                  <CheckCircle2 className="size-6" />
                ) : (
                  <AlertCircle className="size-6" />
                )}
              </div>

              <h3
                id="payment-status-title"
                className="font-display text-[22px] font-medium text-ivory"
              >
                {paymentModal.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-dim">
                {paymentModal.message}
              </p>

              {(paymentModal.planName || paymentModal.amountLabel || paymentModal.paymentId) ? (
                <div className="mt-4 w-full space-y-1.5 rounded-[3px] border border-line bg-[#0B0D11] p-3 text-left text-[12px]">
                  {paymentModal.planName ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-dim">Plan</span>
                      <span className="font-medium text-ivory">{paymentModal.planName}</span>
                    </div>
                  ) : null}
                  {paymentModal.amountLabel ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-dim">Amount (incl. GST)</span>
                      <span className="font-medium text-gold">{paymentModal.amountLabel}</span>
                    </div>
                  ) : null}
                  {paymentModal.paymentId ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-dim">Payment ID</span>
                      <span className="font-mono text-[11px] text-soft">
                        {paymentModal.paymentId}
                      </span>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {paymentModal.state !== "verifying" ? (
                <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
                  {paymentModal.state === "success" && paymentModal.whatsappUrl ? (
                    <a
                      href={paymentModal.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-[3px] bg-gold px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#090A0D] uppercase transition-colors hover:bg-[#E5C88B]"
                    >
                      <MessageCircle className="size-3.5" />
                      Continue on WhatsApp
                    </a>
                  ) : null}

                  {paymentModal.state === "failed" ? (
                    <a
                      href={CONTACT.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-[3px] border border-line bg-[#161920] px-4 py-2.5 text-[11px] font-medium tracking-[0.14em] text-ivory uppercase transition-colors hover:border-gold/50"
                    >
                      <MessageCircle className="size-3.5" />
                      WhatsApp Support
                    </a>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => setPaymentModal(null)}
                    className={cn(
                      "inline-flex items-center justify-center rounded-[3px] border border-line px-4 py-2.5 text-[11px] font-medium tracking-[0.14em] text-soft uppercase transition-colors hover:bg-white/5",
                      paymentModal.state === "success" && !paymentModal.whatsappUrl
                        ? "flex-1"
                        : "",
                    )}
                  >
                    Close
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
