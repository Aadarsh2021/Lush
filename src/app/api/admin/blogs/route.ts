import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { executeSql, parseJsonField, queryRows, toMysqlDatetime, type SqlParam } from "@/lib/db";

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

function formatBlogRow(row: Record<string, unknown>) {
  const keywords = parseJsonField<unknown[]>(row.keywords, []);
  return {
    ...row,
    keywords: Array.isArray(keywords) ? keywords.map((k) => String(k)) : [],
    is_published: row.is_published !== false && row.is_published !== 0,
  };
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM blog_posts ORDER BY published_at DESC`,
    );
    return NextResponse.json({ blogs: rows.map(formatBlogRow) });
  } catch (err) {
    console.error("[admin/blogs GET] DB error:", err);
    return NextResponse.json({ error: "Failed to load blog posts." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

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

  const id = crypto.randomUUID();
  const now = toMysqlDatetime();
  const isPublished = body.is_published !== false;
  const keywords = parseKeywords(body.keywords);

  try {
    await executeSql(
      `INSERT INTO blog_posts
        (id, slug, title, excerpt, content, image_url, category, read_time, meta_title, meta_description, keywords, is_published, published_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        slug,
        title,
        excerpt,
        content,
        imageUrl,
        String(body.category ?? "Web Development").trim() || "Web Development",
        String(body.read_time ?? "4 min read").trim() || "4 min read",
        body.meta_title ? String(body.meta_title).trim() : null,
        body.meta_description ? String(body.meta_description).trim() : null,
        JSON.stringify(keywords),
        isPublished ? 1 : 0,
        now,
        now,
      ],
    );

    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM blog_posts WHERE id = ? LIMIT 1`,
      [id],
    );
    revalidateBlogRoutes(slug);
    return NextResponse.json({ blog: rows[0] ? formatBlogRow(rows[0]) : null });
  } catch (err) {
    console.error("[admin/blogs POST] DB error:", err);
    return NextResponse.json({ error: "Failed to create blog post." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = (await request.json()) as Record<string, unknown>;
  const id = String(body.id ?? "").trim();
  if (!id) {
    return NextResponse.json({ error: "Blog id is required." }, { status: 400 });
  }

  const fields: string[] = ["updated_at = ?"];
  const values: SqlParam[] = [toMysqlDatetime()];

  if (body.title !== undefined) {
    fields.push("title = ?");
    values.push(String(body.title).trim());
  }
  if (body.slug !== undefined) {
    fields.push("slug = ?");
    values.push(slugify(String(body.slug)));
  }
  if (body.excerpt !== undefined) {
    fields.push("excerpt = ?");
    values.push(String(body.excerpt).trim());
  }
  if (body.content !== undefined) {
    fields.push("content = ?");
    values.push(String(body.content).trim());
  }
  if (body.image_url !== undefined) {
    const imageUrl = sanitizeImageUrl(body.image_url);
    if (imageUrl === "invalid") {
      return NextResponse.json(
        { error: "Cover image URL must start with https:// or /." },
        { status: 400 },
      );
    }
    fields.push("image_url = ?");
    values.push(imageUrl);
  }
  if (body.category !== undefined) {
    fields.push("category = ?");
    values.push(String(body.category).trim());
  }
  if (body.read_time !== undefined) {
    fields.push("read_time = ?");
    values.push(String(body.read_time).trim());
  }
  if (body.meta_title !== undefined) {
    fields.push("meta_title = ?");
    values.push(body.meta_title ? String(body.meta_title).trim() : null);
  }
  if (body.meta_description !== undefined) {
    fields.push("meta_description = ?");
    values.push(body.meta_description ? String(body.meta_description).trim() : null);
  }
  if (body.keywords !== undefined) {
    fields.push("keywords = ?");
    values.push(JSON.stringify(parseKeywords(body.keywords)));
  }
  if (body.is_published !== undefined) {
    fields.push("is_published = ?");
    values.push(body.is_published ? 1 : 0);
  }

  values.push(id);

  try {
    await executeSql(`UPDATE blog_posts SET ${fields.join(", ")} WHERE id = ?`, values);
    const rows = await queryRows<Record<string, unknown>>(
      `SELECT * FROM blog_posts WHERE id = ? LIMIT 1`,
      [id],
    );
    if (!rows[0]) {
      return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
    }
    const formatted = formatBlogRow(rows[0]);
    revalidateBlogRoutes(typeof rows[0].slug === "string" ? rows[0].slug : undefined);
    return NextResponse.json({ blog: formatted });
  } catch (err) {
    console.error("[admin/blogs PATCH] DB error:", err);
    return NextResponse.json({ error: "Failed to update blog post." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Blog id is required." }, { status: 400 });
  }

  try {
    await executeSql(`DELETE FROM blog_posts WHERE id = ?`, [id]);
    revalidateBlogRoutes();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/blogs DELETE] DB error:", err);
    return NextResponse.json({ error: "Failed to delete blog post." }, { status: 500 });
  }
}
