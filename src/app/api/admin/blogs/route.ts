import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth-guard";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseKeywords(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function sanitizeImageUrl(raw: unknown): string | null | "invalid" {
  const val = String(raw ?? "").trim();
  if (!val) return null;
  if (val.startsWith("/") && !val.startsWith("//")) return val;
  try {
    const parsed = new URL(val);
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    return "invalid";
  }
  return "invalid";
}

function revalidateBlogRoutes(slug?: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

export async function GET() {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const { data, error: dbError } = await admin
    .from("blog_posts")
    .select("*")
    .order("published_at", { ascending: false });

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ blogs: data ?? [] });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const body = (await request.json()) as Record<string, unknown>;
  const title = String(body.title ?? "").trim();
  const excerpt = String(body.excerpt ?? "").trim();
  const content = String(body.content ?? "").trim();
  const rawSlug = String(body.slug ?? "").trim();
  const slug = slugify(rawSlug || title);

  if (!title || !slug || !excerpt || !content) {
    return NextResponse.json(
      { error: "Title, slug, excerpt, and content are required." },
      { status: 400 },
    );
  }

  const imageUrl = sanitizeImageUrl(body.image_url);
  if (imageUrl === "invalid") {
    return NextResponse.json(
      { error: "Cover image URL must start with https:// or /." },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const isPublished = body.is_published !== false;

  const { data, error: dbError } = await admin
    .from("blog_posts")
    .insert({
      slug,
      title,
      excerpt,
      content,
      image_url: imageUrl,
      category: String(body.category ?? "Web Development").trim() || "Web Development",
      read_time: String(body.read_time ?? "4 min read").trim() || "4 min read",
      meta_title: body.meta_title ? String(body.meta_title).trim() : null,
      meta_description: body.meta_description ? String(body.meta_description).trim() : null,
      keywords: parseKeywords(body.keywords),
      is_published: isPublished,
      published_at: now,
      updated_at: now,
    })
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidateBlogRoutes(slug);
  return NextResponse.json({ blog: data });
}

export async function PATCH(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const body = (await request.json()) as Record<string, unknown>;
  const id = String(body.id ?? "").trim();
  if (!id) {
    return NextResponse.json({ error: "Blog id is required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.title !== undefined) updates.title = String(body.title).trim();
  if (body.slug !== undefined) updates.slug = slugify(String(body.slug));
  if (body.excerpt !== undefined) updates.excerpt = String(body.excerpt).trim();
  if (body.content !== undefined) updates.content = String(body.content).trim();
  if (body.image_url !== undefined) {
    const imageUrl = sanitizeImageUrl(body.image_url);
    if (imageUrl === "invalid") {
      return NextResponse.json(
        { error: "Cover image URL must start with https:// or /." },
        { status: 400 },
      );
    }
    updates.image_url = imageUrl;
  }
  if (body.category !== undefined) updates.category = String(body.category).trim();
  if (body.read_time !== undefined) updates.read_time = String(body.read_time).trim();
  if (body.meta_title !== undefined) {
    updates.meta_title = body.meta_title ? String(body.meta_title).trim() : null;
  }
  if (body.meta_description !== undefined) {
    updates.meta_description = body.meta_description ? String(body.meta_description).trim() : null;
  }
  if (body.keywords !== undefined) updates.keywords = parseKeywords(body.keywords);
  if (body.is_published !== undefined) updates.is_published = Boolean(body.is_published);

  const { data, error: dbError } = await admin
    .from("blog_posts")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidateBlogRoutes(typeof data?.slug === "string" ? data.slug : undefined);
  return NextResponse.json({ blog: data });
}

export async function DELETE(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Blog id is required." }, { status: 400 });
  }

  const { error: dbError } = await admin.from("blog_posts").delete().eq("id", id);
  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  revalidateBlogRoutes();
  return NextResponse.json({ ok: true });
}
