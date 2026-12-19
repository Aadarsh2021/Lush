import crypto from "node:crypto";
import { executeSql, queryRows } from "@/lib/db";
import { buildEnquiryNotificationEmail, type EnquiryEmailPayload } from "@/lib/emailTemplate";
import { sendNotificationEmail } from "@/lib/mailer";
import type { AdminNotificationItem, EnquiryItem, NotificationType } from "@/lib/types";

const MAX_EMAIL_ATTEMPTS = 5;

function mapNotificationRow(row: Record<string, unknown>): AdminNotificationItem {
  return {
    id: String(row.id),
    type: String(row.type),
    reference_id: String(row.reference_id),
    title: String(row.title),
    message: String(row.message),
    is_read: Boolean(row.is_read),
    is_archived: Boolean(row.is_archived),
    email_status: String(row.email_status ?? "pending"),
    email_provider: row.email_provider ? String(row.email_provider) : null,
    email_attempts: Number(row.email_attempts ?? 0),
    email_error: row.email_error ? String(row.email_error) : null,
    last_email_attempt_at: row.last_email_attempt_at
      ? String(row.last_email_attempt_at)
      : null,
    email_sent_at: row.email_sent_at ? String(row.email_sent_at) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function createAdminNotification(params: {
  type: NotificationType | string;
  referenceId: string;
  title: string;
  message: string;
}): Promise<{ id: string; inserted: boolean }> {
  const id = crypto.randomUUID();
  const result = await executeSql(
    `INSERT IGNORE INTO admin_notifications (id, type, reference_id, title, message, is_read, is_archived, email_status)
     VALUES (?, ?, ?, ?, ?, 0, 0, 'pending')`,
    [
      id,
      params.type.slice(0, 40),
      params.referenceId.slice(0, 64),
      params.title.slice(0, 200),
      params.message,
    ],
  );

  if (result.affectedRows > 0) {
    return { id, inserted: true };
  }

  const existing = await queryRows<{ id: string }>(
    `SELECT id FROM admin_notifications WHERE type = ? AND reference_id = ? LIMIT 1`,
    [params.type.slice(0, 40), params.referenceId.slice(0, 64)],
  );

  return { id: existing[0]?.id ?? id, inserted: false };
}

async function deliverEnquiryEmailAndRecord(
  notificationId: string,
  payload: EnquiryEmailPayload,
): Promise<{ status: string; provider: string | null; error: string | null }> {
  const email = buildEnquiryNotificationEmail(payload);
  const result = await sendNotificationEmail({
    subject: email.subject,
    html: email.html,
    text: email.text,
    replyTo: payload.email,
  });

  await executeSql(
    `UPDATE admin_notifications
     SET email_status = ?,
         email_provider = ?,
         email_attempts = email_attempts + 1,
         email_error = ?,
         last_email_attempt_at = CURRENT_TIMESTAMP(3),
         email_sent_at = CASE WHEN ? = 'sent' THEN CURRENT_TIMESTAMP(3) ELSE email_sent_at END
     WHERE id = ?`,
    [
      result.status,
      result.provider,
      result.error ? result.error.slice(0, 1000) : null,
      result.status,
      notificationId,
    ],
  );

  return {
    status: result.status,
    provider: result.provider,
    error: result.error,
  };
}

export async function createEnquiryNotification(payload: EnquiryEmailPayload): Promise<void> {
  const snippet =
    payload.message.length > 160 ? `${payload.message.slice(0, 157)}...` : payload.message;
  const title = `New enquiry from ${payload.name}`;
  const summary = `${payload.service} · ${snippet}`;

  const { id, inserted } = await createAdminNotification({
    type: "enquiry",
    referenceId: payload.enquiryId,
    title,
    message: summary,
  });

  // Prevent duplicate emails if this notification already existed.
  if (!inserted) {
    return;
  }

  await deliverEnquiryEmailAndRecord(id, payload);
}

export async function listAdminNotifications(options?: {
  limit?: number;
  filter?: "all" | "unread" | "read" | "archived";
}): Promise<{ notifications: AdminNotificationItem[]; unreadCount: number }> {
  const limit = Math.min(Math.max(Number(options?.limit || 50), 1), 100);
  const filter = options?.filter ?? "all";

  let where = "WHERE is_archived = 0";
  if (filter === "unread") where = "WHERE is_archived = 0 AND is_read = 0";
  else if (filter === "read") where = "WHERE is_archived = 0 AND is_read = 1";
  else if (filter === "archived") where = "WHERE is_archived = 1";

  const [rows, countRows] = await Promise.all([
    queryRows<Record<string, unknown>>(
      `SELECT * FROM admin_notifications ${where} ORDER BY created_at DESC LIMIT ?`,
      [limit],
    ),
    queryRows<{ total: number }>(
      `SELECT COUNT(*) AS total FROM admin_notifications WHERE is_archived = 0 AND is_read = 0`,
    ),
  ]);

  return {
    notifications: (rows ?? []).map(mapNotificationRow),
    unreadCount: Number(countRows[0]?.total ?? 0),
  };
}

export async function retryPendingNotificationEmails(limit = 10): Promise<{
  attempted: number;
  sent: number;
  failed: number;
  unknown: number;
  skipped: number;
}> {
  const safeLimit = Math.min(Math.max(Number(limit || 10), 1), 25);
  // Only retry definitely failed or never-sent pending rows; NEVER retry 'unknown' (timeout) to avoid duplicates.
  const rows = await queryRows<Record<string, unknown>>(
    `SELECT n.id AS notification_id, e.*
     FROM admin_notifications n
     INNER JOIN enquiries e ON e.id = n.reference_id
     WHERE n.type = 'enquiry'
       AND n.email_status IN ('failed', 'pending')
       AND n.email_attempts < ?
     ORDER BY n.created_at ASC
     LIMIT ?`,
    [MAX_EMAIL_ATTEMPTS, safeLimit],
  );

  let sent = 0;
  let failed = 0;
  let unknown = 0;
  let skipped = 0;

  for (const row of rows ?? []) {
    const enquiry = row as unknown as EnquiryItem & { notification_id: string };
    const outcome = await deliverEnquiryEmailAndRecord(String(enquiry.notification_id), {
      enquiryId: String(enquiry.id),
      name: String(enquiry.full_name),
      email: String(enquiry.email),
      phone: enquiry.phone ? String(enquiry.phone) : null,
      service: String(enquiry.service),
      budget: enquiry.budget ? String(enquiry.budget) : null,
      message: String(enquiry.description),
      submittedAt: enquiry.created_at ? String(enquiry.created_at) : undefined,
    });

    if (outcome.status === "sent") sent += 1;
    else if (outcome.status === "unknown") unknown += 1;
    else if (outcome.status === "skipped") skipped += 1;
    else failed += 1;
  }

  return { attempted: rows?.length ?? 0, sent, failed, unknown, skipped };
}
