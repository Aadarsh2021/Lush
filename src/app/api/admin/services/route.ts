import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth-guard";

export async function GET() {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const { data, error: dbError } = await admin
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ services: data ?? [] });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const body = (await request.json()) as Record<string, unknown>;
  const { data, error: dbError } = await admin
    .from("services")
    .insert({
      number: String(body.number ?? "05").trim(),
      title: String(body.title ?? "").trim(),
      description: String(body.description ?? "").trim(),
      icon_key: String(body.icon_key ?? "globe").trim(),
      form_value: String(body.form_value ?? body.title ?? "").trim(),
      discipline: String(body.discipline ?? "").trim(),
      sort_order: Number(body.sort_order ?? 0),
      is_active: body.is_active !== false,
    })
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ service: data });
}

export async function PATCH(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const body = (await request.json()) as Record<string, unknown>;
  const id = String(body.id ?? "").trim();
  if (!id) {
    return NextResponse.json({ error: "Service id is required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.number !== undefined) updates.number = String(body.number).trim();
  if (body.title !== undefined) updates.title = String(body.title).trim();
  if (body.description !== undefined) updates.description = String(body.description).trim();
  if (body.icon_key !== undefined) updates.icon_key = String(body.icon_key).trim();
  if (body.form_value !== undefined) updates.form_value = String(body.form_value).trim();
  if (body.discipline !== undefined) updates.discipline = String(body.discipline).trim();
  if (body.sort_order !== undefined) updates.sort_order = Number(body.sort_order);
  if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);

  const { data, error: dbError } = await admin
    .from("services")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ service: data });
}

export async function DELETE(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Service id is required." }, { status: 400 });
  }

  const { error: dbError } = await admin.from("services").delete().eq("id", id);
  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
