import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { formatInr } from "@/lib/catalog";
import { executeSql, parseJsonField, queryRows, toMysqlDatetime, type SqlParam } from "@/lib/db";

function parseFeatures(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
}

function parsePriceAmount(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num);
}

function parseSortOrder(raw: unknown): number {
  const num = Number(raw ?? 0);
  return Number.isFinite(num) ? Math.trunc(num) : 0;
}

function formatPlanRow(row: Record<string, unknown>) {
  const features = parseJsonField<unknown[]>(row.features, []);
  return {
    ...row,
    features: Array.isArray(features) ? features.map((f) => String(f)) : [],
    featured: Boolean(row.featured),
    allow_pay: Boolean(row.allow_pay),
    allow_without_pay: row.allow_without_pay !== false && row.allow_without_pay !== 0,
    is_active: row.is_active !== false && row.is_active !== 0,
  };
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM pricing_plans ORDER BY sort_order ASC`,
    );
    return NextResponse.json({ plans: rows.map(formatPlanRow) });
  } catch (err) {
    console.error("[admin/plans GET] DB error:", err);
    return NextResponse.json({ error: "Failed to load pricing plans." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = (await request.json()) as Record<string, unknown>;
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Plan name is required." }, { status: 400 });
  }
  const priceAmount = parsePriceAmount(body.price_amount);
  const priceDisplay =
    String(body.price_display ?? "").trim() ||
    (priceAmount !== null ? formatInr(priceAmount) : "Let's Talk");
  const id = crypto.randomUUID();
  const features = parseFeatures(body.features);
  const allowPay = body.allow_pay !== undefined ? Boolean(body.allow_pay) : priceAmount !== null;

  try {
    await executeSql(
      `INSERT INTO pricing_plans
        (id, number, name, price_amount, price_display, price_note, features, cta, form_value, featured, tag, allow_pay, allow_without_pay, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        String(body.number ?? "05").trim(),
        name,
        priceAmount,
        priceDisplay,
        String(body.price_note ?? "Starting price").trim(),
        JSON.stringify(features),
        String(body.cta ?? "Get Started").trim(),
        String(body.form_value ?? "Website Development").trim(),
        body.featured ? 1 : 0,
        body.tag ? String(body.tag).trim() : null,
        allowPay ? 1 : 0,
        body.allow_without_pay !== false ? 1 : 0,
        parseSortOrder(body.sort_order),
        body.is_active !== false ? 1 : 0,
      ],
    );

    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM pricing_plans WHERE id = ? LIMIT 1`,
      [id],
    );
    revalidatePath("/");
    return NextResponse.json({ plan: rows[0] ? formatPlanRow(rows[0]) : null });
  } catch (err) {
    console.error("[admin/plans POST] DB error:", err);
    return NextResponse.json({ error: "Failed to create pricing plan." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = (await request.json()) as Record<string, unknown>;
  const id = String(body.id ?? "").trim();
  if (!id) {
    return NextResponse.json({ error: "Plan id is required." }, { status: 400 });
  }

  const fields: string[] = ["updated_at = ?"];
  const values: SqlParam[] = [toMysqlDatetime()];

  if (body.number !== undefined) {
    fields.push("number = ?");
    values.push(String(body.number).trim());
  }
  if (body.name !== undefined) {
    fields.push("name = ?");
    values.push(String(body.name).trim());
  }
  if (body.price_amount !== undefined) {
    const parsed = parsePriceAmount(body.price_amount);
    fields.push("price_amount = ?");
    values.push(parsed);
    if (body.price_display === undefined) {
      fields.push("price_display = ?");
      values.push(parsed !== null ? formatInr(parsed) : "Let's Talk");
    }
  }
  if (body.price_display !== undefined) {
    fields.push("price_display = ?");
    values.push(String(body.price_display).trim());
  }
  if (body.price_note !== undefined) {
    fields.push("price_note = ?");
    values.push(String(body.price_note).trim());
  }
  if (body.features !== undefined) {
    fields.push("features = ?");
    values.push(JSON.stringify(parseFeatures(body.features)));
  }
  if (body.cta !== undefined) {
    fields.push("cta = ?");
    values.push(String(body.cta).trim());
  }
  if (body.form_value !== undefined) {
    fields.push("form_value = ?");
    values.push(String(body.form_value).trim());
  }
  if (body.featured !== undefined) {
    fields.push("featured = ?");
    values.push(body.featured ? 1 : 0);
  }
  if (body.tag !== undefined) {
    fields.push("tag = ?");
    values.push(body.tag ? String(body.tag).trim() : null);
  }
  if (body.allow_pay !== undefined) {
    fields.push("allow_pay = ?");
    values.push(body.allow_pay ? 1 : 0);
  }
  if (body.allow_without_pay !== undefined) {
    fields.push("allow_without_pay = ?");
    values.push(body.allow_without_pay ? 1 : 0);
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
    await executeSql(
      `UPDATE pricing_plans SET ${fields.join(", ")} WHERE id = ?`,
      values,
    );
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM pricing_plans WHERE id = ? LIMIT 1`,
      [id],
    );
    if (!rows[0]) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }
    revalidatePath("/");
    return NextResponse.json({ plan: formatPlanRow(rows[0]) });
  } catch (err) {
    console.error("[admin/plans PATCH] DB error:", err);
    return NextResponse.json({ error: "Failed to update pricing plan." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Plan id is required." }, { status: 400 });
  }

  try {
    await executeSql(`DELETE FROM pricing_plans WHERE id = ?`, [id]);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/plans DELETE] DB error:", err);
    return NextResponse.json({ error: "Failed to delete pricing plan." }, { status: 500 });
  }
}
