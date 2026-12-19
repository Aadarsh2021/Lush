import nodemailer from "nodemailer";
import { Resend } from "resend";

export const DEFAULT_ADMIN_EMAIL = "info@lushsoftwaredevelopment.com";

export type NotificationEmailInput = {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  to?: string;
};

export type MailDeliveryResult = {
  status: "sent" | "failed" | "skipped" | "unknown";
  provider: "resend" | "smtp" | null;
  error: string | null;
  messageId?: string | null;
};

type ResendAttemptOutcome =
  | { kind: "sent"; messageId: string | null }
  | { kind: "definitive_failure"; error: string }
  | { kind: "ambiguous_timeout"; error: string };

export function hasResendConfig(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
}

export function hasSmtpConfig(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASSWORD,
  );
}

export function isAmbiguousTransportError(err: unknown): boolean {
  if (!err) return false;
  const name = err instanceof Error ? err.name : "";
  const message = err instanceof Error ? err.message : String(err);
  const combined = `${name} ${message}`.toLowerCase();
  return (
    combined.includes("timeout") ||
    combined.includes("timed out") ||
    combined.includes("etimedout") ||
    combined.includes("aborted") ||
    combined.includes("abort") ||
    combined.includes("econnreset") ||
    combined.includes("socket hang up")
  );
}

async function sendViaResend(
  input: NotificationEmailInput,
  recipient: string,
): Promise<ResendAttemptOutcome> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    return { kind: "definitive_failure", error: "Resend environment variables are missing." };
  }

  const resend = new Resend(apiKey);
  try {
    const response = await resend.emails.send({
      from,
      to: recipient,
      subject: input.subject,
      html: input.html,
      text: input.text,
      ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    });

    if (response.error) {
      const msg = response.error.message || "Resend rejected the email request.";
      if (isAmbiguousTransportError(response.error)) {
        return { kind: "ambiguous_timeout", error: msg };
      }
      return { kind: "definitive_failure", error: msg };
    }

    return { kind: "sent", messageId: response.data?.id ?? null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected Resend transport error.";
    if (isAmbiguousTransportError(err)) {
      return { kind: "ambiguous_timeout", error: message };
    }
    return { kind: "definitive_failure", error: message };
  }
}

async function sendViaSmtp(
  input: NotificationEmailInput,
  recipient: string,
): Promise<MailDeliveryResult> {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM?.trim() || user || DEFAULT_ADMIN_EMAIL;

  if (!host || !user || !pass) {
    return {
      status: "skipped",
      provider: null,
      error: "SMTP fallback environment variables are not configured.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to: recipient,
      subject: input.subject,
      html: input.html,
      text: input.text,
      ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    });

    return {
      status: "sent",
      provider: "smtp",
      error: null,
      messageId: info.messageId ?? null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "SMTP delivery failed.";
    return {
      status: "failed",
      provider: "smtp",
      error: message,
    };
  }
}

export async function sendNotificationEmail(
  input: NotificationEmailInput,
  deps?: {
    resendSender?: (
      input: NotificationEmailInput,
      recipient: string,
    ) => Promise<ResendAttemptOutcome>;
    smtpSender?: (
      input: NotificationEmailInput,
      recipient: string,
    ) => Promise<MailDeliveryResult>;
    resendConfigured?: boolean;
    smtpConfigured?: boolean;
  },
): Promise<MailDeliveryResult> {
  const recipient =
    input.to?.trim() ||
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    DEFAULT_ADMIN_EMAIL;

  const useResend = deps?.resendConfigured ?? hasResendConfig();
  const useSmtp = deps?.smtpConfigured ?? hasSmtpConfig();
  const resendSender = deps?.resendSender ?? sendViaResend;
  const smtpSender = deps?.smtpSender ?? sendViaSmtp;

  if (!useResend && !useSmtp) {
    console.warn("[mailer] Neither Resend nor SMTP is configured; skipping email delivery.");
    return {
      status: "skipped",
      provider: null,
      error: "No email provider configured (set RESEND_API_KEY/EMAIL_FROM or SMTP_* env vars).",
    };
  }

  let resendError: string | null = null;

  if (useResend) {
    const resendOutcome = await resendSender(input, recipient);
    if (resendOutcome.kind === "sent") {
      console.info("[mailer] Notification email delivered via resend.");
      return {
        status: "sent",
        provider: "resend",
        error: null,
        messageId: resendOutcome.messageId,
      };
    }

    if (resendOutcome.kind === "ambiguous_timeout") {
      console.warn(
        "[mailer] Resend request timed out/aborted; skipping SMTP fallback to avoid duplicate emails.",
      );
      return {
        status: "unknown",
        provider: "resend",
        error: resendOutcome.error,
      };
    }

    resendError = resendOutcome.error;
    console.warn("[mailer] Resend definitively failed; checking SMTP fallback:", resendError);
  }

  if (useSmtp) {
    const smtpResult = await smtpSender(input, recipient);
    if (smtpResult.status === "sent") {
      console.info("[mailer] Notification email delivered via smtp fallback.");
      return smtpResult;
    }

    return {
      status: "failed",
      provider: "smtp",
      error: resendError
        ? `Resend: ${resendError} | SMTP: ${smtpResult.error ?? "unknown error"}`
        : smtpResult.error,
    };
  }

  return {
    status: "failed",
    provider: "resend",
    error: resendError || "Resend failed and SMTP fallback is not configured.",
  };
}
