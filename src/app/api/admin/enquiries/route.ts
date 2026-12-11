import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { executeSql, queryRows } from "@/lib/db";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const [enquiries, payments] = await Promise.all([
      queryRows(`SELECT * FROM enquiries ORDER BY created_at DESC`),
      queryRows(`SELECT * FROM payments ORDER BY created_at DESC`),
    ]);

    return NextResponse.json({
      enquiries: enquiries ?? [],
      payments: payments ?? [],
    });
  } catch (err) {
    console.error("[admin/enquiries GET] DB error:", err);
    return NextResponse.json({ error: "Failed to load enquiries." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = (await request.json()) as { id?: string; status?: string };
  const id = String(body.id ?? "").trim();
  const status = String(body.status ?? "").trim();

  if (!id || !["new", "contacted", "closed"].includes(status)) {
    return NextResponse.json(
      { error: "Valid enquiry id and status (new, contacted, closed) are required." },
      { status: 400 },
    );
  }

  try {
    await executeSql(`UPDATE enquiries SET status = ? WHERE id = ?`, [status, id]);
    const rows = await queryRows(`SELECT * FROM enquiries WHERE id = ? LIMIT 1`, [id]);
    if (!rows[0]) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ enquiry: rows[0] });
  } catch (err) {
    console.error("[admin/enquiries PATCH] DB error:", err);
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Enquiry id is required." }, { status: 400 });
  }

  try {
    await executeSql(`DELETE FROM enquiries WHERE id = ?`, [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/enquiries DELETE] DB error:", err);
    return NextResponse.json({ error: "Failed to delete enquiry." }, { status: 500 });
  }
}
