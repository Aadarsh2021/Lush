import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { formatInr } from "@/lib/catalog";
import { requireAdmin } from "@/lib/supabase/auth-guard";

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

export async function GET() {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const { data, error: dbError } = await admin
    .from("pricing_plans")
    .select("*")
    .order("sort_order", { ascending: true });

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ plans: data ?? [] });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const body = (await request.json()) as Record<string, unknown>;
  const priceAmount = parsePriceAmount(body.price_amount);
  const priceDisplay =
    String(body.price_display ?? "").trim() ||
    (priceAmount !== null ? formatInr(priceAmount) : "Let's Talk");

  const { data, error: dbError } = await admin
    .from("pricing_plans")
    .insert({
      number: String(body.number ?? "05").trim(),
      name: String(body.name ?? "").trim(),
      price_amount: priceAmount,
      price_display: priceDisplay,
      price_note: String(body.price_note ?? "Starting price").trim(),
      features: parseFeatures(body.features),
      cta: String(body.cta ?? "Get Started").trim(),
      form_value: String(body.form_value ?? "Website Development").trim(),
      featured: Boolean(body.featured),
      tag: body.tag ? String(body.tag).trim() : null,
      allow_pay: body.allow_pay !== undefined ? Boolean(body.allow_pay) : priceAmount !== null,
      allow_without_pay: body.allow_without_pay !== false,
      sort_order: Number(body.sort_order ?? 0),
      is_active: body.is_active !== false,
    })
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ plan: data });
}

export async function PATCH(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const body = (await request.json()) as Record<string, unknown>;
  const id = String(body.id ?? "").trim();
  if (!id) {
    return NextResponse.json({ error: "Plan id is required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.number !== undefined) updates.number = String(body.number).trim();
  if (body.name !== undefined) updates.name = String(body.name).trim();
  if (body.price_amount !== undefined) {
    const parsed = parsePriceAmount(body.price_amount);
    updates.price_amount = parsed;
    if (body.price_display === undefined) {
      updates.price_display = parsed !== null ? formatInr(parsed) : "Let's Talk";
    }
  }
  if (body.price_display !== undefined) {
    updates.price_display = String(body.price_display).trim();
  }
  if (body.price_note !== undefined) updates.price_note = String(body.price_note).trim();
  if (body.features !== undefined) updates.features = parseFeatures(body.features);
  if (body.cta !== undefined) updates.cta = String(body.cta).trim();
  if (body.form_value !== undefined) updates.form_value = String(body.form_value).trim();
  if (body.featured !== undefined) updates.featured = Boolean(body.featured);
  if (body.tag !== undefined) updates.tag = body.tag ? String(body.tag).trim() : null;
  if (body.allow_pay !== undefined) updates.allow_pay = Boolean(body.allow_pay);
  if (body.allow_without_pay !== undefined) {
    updates.allow_without_pay = Boolean(body.allow_without_pay);
  }
  if (body.sort_order !== undefined) updates.sort_order = Number(body.sort_order);
  if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);

  const { data, error: dbError } = await admin
    .from("pricing_plans")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ plan: data });
}

export async function DELETE(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Plan id is required." }, { status: 400 });
  }

  const { error: dbError } = await admin.from("pricing_plans").delete().eq("id", id);
  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
