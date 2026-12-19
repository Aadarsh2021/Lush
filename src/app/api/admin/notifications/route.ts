import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { executeSql, queryRows } from "@/lib/db";
import { listAdminNotifications, retryPendingNotificationEmails } from "@/lib/notifications";

export async function GET(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const limitParam = Number(searchParams.get("limit") || 50);
  const filterParam = searchParams.get("filter") || "all";
  const filter = (
    ["all", "unread", "read", "archived"].includes(filterParam) ? filterParam : "all"
  ) as "all" | "unread" | "read" | "archived";

  try {
    const data = await listAdminNotifications({ limit: limitParam, filter });
    return NextResponse.json(data);
  } catch (err) {
    console.error("[admin/notifications GET] DB error:", err);
    return NextResponse.json(
      { error: "Failed to load notifications." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  let body: {
    action?: string;
    id?: string;
    is_read?: boolean;
    is_archived?: boolean;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    if (body.action === "mark_all_read") {
      await executeSql(
        `UPDATE admin_notifications SET is_read = 1 WHERE is_archived = 0 AND is_read = 0`,
      );
      return NextResponse.json({ ok: true, unreadCount: 0 });
    }

    if (body.action === "retry_failed") {
      const summary = await retryPendingNotificationEmails(10);
      return NextResponse.json({ ok: true, summary });
    }

    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "Notification id is required." }, { status: 400 });
    }

    const sets: string[] = [];
    const params: (number | string)[] = [];

    if (typeof body.is_read === "boolean") {
      sets.push("is_read = ?");
      params.push(body.is_read ? 1 : 0);
    }
    if (typeof body.is_archived === "boolean") {
      sets.push("is_archived = ?");
      params.push(body.is_archived ? 1 : 0);
    }

    if (sets.length === 0) {
      return NextResponse.json(
        { error: "Provide is_read, is_archived, or a valid action." },
        { status: 400 },
      );
    }

    params.push(id);
    const result = await executeSql(
      `UPDATE admin_notifications SET ${sets.join(", ")} WHERE id = ?`,
      params,
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Notification not found." }, { status: 404 });
    }

    const countRows = await queryRows<{ total: number }>(
      `SELECT COUNT(*) AS total FROM admin_notifications WHERE is_archived = 0 AND is_read = 0`,
    );

    return NextResponse.json({
      ok: true,
      unreadCount: Number(countRows[0]?.total ?? 0),
    });
  } catch (err) {
    console.error("[admin/notifications PATCH] DB error:", err);
    return NextResponse.json(
      { error: "Failed to update notification." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = String(searchParams.get("id") ?? "").trim();
  if (!id) {
    return NextResponse.json({ error: "Notification id is required." }, { status: 400 });
  }

  try {
    await executeSql(`DELETE FROM admin_notifications WHERE id = ?`, [id]);
    const countRows = await queryRows<{ total: number }>(
      `SELECT COUNT(*) AS total FROM admin_notifications WHERE is_archived = 0 AND is_read = 0`,
    );
    return NextResponse.json({
      ok: true,
      unreadCount: Number(countRows[0]?.total ?? 0),
    });
  } catch (err) {
    console.error("[admin/notifications DELETE] DB error:", err);
    return NextResponse.json(
      { error: "Failed to delete notification." },
      { status: 500 },
    );
  }
}
