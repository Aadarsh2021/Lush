import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { executeSql, queryRows, toMysqlDatetime, type SqlParam } from "@/lib/db";

function formatServiceRow(row: Record<string, unknown>) {
  return {
    ...row,
    is_active: row.is_active !== false && row.is_active !== 0,
  };
}

function parseSortOrder(raw: unknown): number {
  const num = Number(raw ?? 0);
  return Number.isFinite(num) ? Math.trunc(num) : 0;
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM services ORDER BY sort_order ASC`,
    );
    return NextResponse.json({ services: rows.map(formatServiceRow) });
  } catch (err) {
    console.error("[admin/services GET] DB error:", err);
    return NextResponse.json({ error: "Failed to load services." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = (await request.json()) as Record<string, unknown>;
  const title = String(body.title ?? "").trim();
  if (!title) {
    return NextResponse.json({ error: "Service title is required." }, { status: 400 });
  }
  const id = crypto.randomUUID();

  try {
    await executeSql(
      `INSERT INTO services
        (id, number, title, description, icon_key, form_value, discipline, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        String(body.number ?? "05").trim(),
        title,
        String(body.description ?? "").trim(),
        String(body.icon_key ?? "globe").trim(),
        String(body.form_value ?? title).trim(),
        String(body.discipline ?? "").trim(),
        parseSortOrder(body.sort_order),
        body.is_active !== false ? 1 : 0,
      ],
    );

    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM services WHERE id = ? LIMIT 1`,
      [id],
    );
    revalidatePath("/");
    return NextResponse.json({ service: rows[0] ? formatServiceRow(rows[0]) : null });
  } catch (err) {
    console.error("[admin/services POST] DB error:", err);
    return NextResponse.json({ error: "Failed to create service." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = (await request.json()) as Record<string, unknown>;
  const id = String(body.id ?? "").trim();
  if (!id) {
    return NextResponse.json({ error: "Service id is required." }, { status: 400 });
  }

  const fields: string[] = ["updated_at = ?"];
  const values: SqlParam[] = [toMysqlDatetime()];

  if (body.number !== undefined) {
    fields.push("number = ?");
    values.push(String(body.number).trim());
  }
  if (body.title !== undefined) {
    fields.push("title = ?");
    values.push(String(body.title).trim());
  }
  if (body.description !== undefined) {
    fields.push("description = ?");
    values.push(String(body.description).trim());
  }
  if (body.icon_key !== undefined) {
    fields.push("icon_key = ?");
    values.push(String(body.icon_key).trim());
  }
  if (body.form_value !== undefined) {
    fields.push("form_value = ?");
    values.push(String(body.form_value).trim());
  }
  if (body.discipline !== undefined) {
    fields.push("discipline = ?");
    values.push(String(body.discipline).trim());
  }
  if (body.sort_order !== undefined) {
    fields.push("sort_order = ?");
    values.push(parseSortOrder(body.sort_order));
  }
  if (body.is_active !== undefined) {
    fields.push("is_active = ?");
    values.push(body.is_active ? 1 : 0);
  }

  values.push(id);

  try {
    await executeSql(`UPDATE services SET ${fields.join(", ")} WHERE id = ?`, values);
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM services WHERE id = ? LIMIT 1`,
      [id],
    );
    if (!rows[0]) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    revalidatePath("/");
    return NextResponse.json({ service: formatServiceRow(rows[0]) });
  } catch (err) {
    console.error("[admin/services PATCH] DB error:", err);
    return NextResponse.json({ error: "Failed to update service." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Service id is required." }, { status: 400 });
  }

  try {
    await executeSql(`DELETE FROM services WHERE id = ?`, [id]);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/services DELETE] DB error:", err);
    return NextResponse.json({ error: "Failed to delete service." }, { status: 500 });
  }
}
