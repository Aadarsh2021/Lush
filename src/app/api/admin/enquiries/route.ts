import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth-guard";

export async function GET() {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const [enquiriesRes, paymentsRes] = await Promise.all([
    admin.from("enquiries").select("*").order("created_at", { ascending: false }),
    admin.from("payments").select("*").order("created_at", { ascending: false }),
  ]);

  if (enquiriesRes.error) {
    return NextResponse.json({ error: enquiriesRes.error.message }, { status: 500 });
  }
  if (paymentsRes.error) {
    return NextResponse.json({ error: paymentsRes.error.message }, { status: 500 });
  }

  return NextResponse.json({
    enquiries: enquiriesRes.data ?? [],
    payments: paymentsRes.data ?? [],
  });
}

export async function PATCH(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const body = (await request.json()) as { id?: string; status?: string };
  const id = String(body.id ?? "").trim();
  const status = String(body.status ?? "").trim();

  if (!id || !["new", "contacted", "closed"].includes(status)) {
    return NextResponse.json(
      { error: "Valid enquiry id and status (new, contacted, closed) are required." },
      { status: 400 },
    );
  }

  const { data, error: dbError } = await admin
    .from("enquiries")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ enquiry: data });
}

export async function DELETE(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Enquiry id is required." }, { status: 400 });
  }

  const { error: dbError } = await admin.from("enquiries").delete().eq("id", id);
  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
