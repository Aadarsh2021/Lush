import { getSiteUrl } from "@/lib/site";

export const ENQUIRY_EMAIL_SUBJECT = "New Contact Enquiry – Lush Software Development";

export type EnquiryEmailPayload = {
  enquiryId: string;
  name: string;
  email: string;
  phone?: string | null;
  service: string;
  budget?: string | null;
  subject?: string | null;
  message: string;
  submittedAt?: Date | string;
};

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatIstTimestamp(input?: Date | string): string {
  const date = input ? new Date(input) : new Date();
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(safe);
}

export function buildEnquiryNotificationEmail(payload: EnquiryEmailPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const siteUrl = getSiteUrl();
  const adminUrl = `${siteUrl}/admin?enquiryId=${encodeURIComponent(payload.enquiryId)}`;
  const timestamp = `${formatIstTimestamp(payload.submittedAt)} IST`;

  const phone = payload.phone?.trim() || "Not provided";
  const budget = payload.budget?.trim() || "Not specified";
  const subjectLine = payload.subject?.trim() || null;

  const rows: Array<{ label: string; value: string; isHtml?: boolean }> = [
    { label: "Customer Name", value: payload.name },
    {
      label: "Email",
      value: `<a href="mailto:${escapeHtml(payload.email)}" style="color:#D8B875;text-decoration:none;">${escapeHtml(payload.email)}</a>`,
      isHtml: true,
    },
    { label: "Phone", value: phone },
    { label: "Requested Service", value: payload.service },
    { label: "Budget / Plan", value: budget },
    ...(subjectLine ? [{ label: "Subject", value: subjectLine }] : []),
    { label: "Submitted At", value: timestamp },
  ];

  const rowsHtml = rows
    .map(
      (row) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #22262E;color:#9CA3AF;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;width:160px;vertical-align:top;">
            ${escapeHtml(row.label)}
          </td>
          <td style="padding:10px 14px;border-bottom:1px solid #22262E;color:#F3F4F6;font-size:14px;vertical-align:top;">
            ${row.isHtml ? row.value : escapeHtml(row.value)}
          </td>
        </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(ENQUIRY_EMAIL_SUBJECT)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#08090B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#F3F4F6;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#08090B;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#0F1216;border:1px solid #22262E;border-radius:6px;overflow:hidden;">
            <tr>
              <td style="padding:22px 24px;border-bottom:1px solid #22262E;background-color:#0C0E11;">
                <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#D8B875;">
                  Lush Software Development
                </p>
                <h1 style="margin:8px 0 0;font-size:22px;font-weight:500;color:#F9FAFB;">
                  New Contact Enquiry
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 24px;">
                <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#CBD5E1;">
                  A new enquiry has been submitted on the website. Reply directly to this email to respond to the customer.
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #22262E;border-radius:4px;background-color:#13171D;border-collapse:collapse;">
                  ${rowsHtml}
                </table>
                <div style="margin-top:20px;padding:16px;border:1px solid #22262E;border-radius:4px;background-color:#13171D;">
                  <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#D8B875;">
                    Project Message
                  </p>
                  <p style="margin:0;font-size:14px;line-height:1.6;color:#E5E7EB;white-space:pre-wrap;">${escapeHtml(payload.message)}</p>
                </div>
                <div style="margin-top:24px;text-align:left;">
                  <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:11px 20px;background-color:#D8B875;color:#0A0B0D;font-size:13px;font-weight:600;text-decoration:none;border-radius:4px;">
                    View Enquiry in Admin Panel
                  </a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:14px 24px;border-top:1px solid #22262E;background-color:#0C0E11;">
                <p style="margin:0;font-size:11px;color:#6B7280;">
                  Enquiry ID: ${escapeHtml(payload.enquiryId)} · Automated notification from Lush Software Development
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textLines = [
    ENQUIRY_EMAIL_SUBJECT,
    "",
    `Customer Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${phone}`,
    `Requested Service: ${payload.service}`,
    `Budget / Plan: ${budget}`,
    ...(subjectLine ? [`Subject: ${subjectLine}`] : []),
    `Submitted At: ${timestamp}`,
    "",
    "Message:",
    payload.message,
    "",
    `View in Admin Panel: ${adminUrl}`,
    `Enquiry ID: ${payload.enquiryId}`,
  ];

  return {
    subject: ENQUIRY_EMAIL_SUBJECT,
    html,
    text: textLines.join("\n"),
  };
}
