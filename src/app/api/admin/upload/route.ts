import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth-guard";

const BUCKET = "blog-images";
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/avif",
  "image/svg+xml",
]);

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-");
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdmin();
  if (error || !admin) return error!;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image format. Use PNG, JPG, WebP, AVIF, or SVG." },
        { status: 400 },
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 5 MB or smaller." },
        { status: 400 },
      );
    }

    // Ensure public bucket exists (auto-create on first upload)
    const { data: bucketInfo } = await admin.storage.getBucket(BUCKET);
    if (!bucketInfo) {
      const { error: createErr } = await admin.storage.createBucket(BUCKET, {
        public: true,
        fileSizeLimit: MAX_BYTES,
      });
      if (createErr) {
        return NextResponse.json(
          { error: createErr.message || "Could not initialize storage bucket." },
          { status: 500 },
        );
      }
    }

    const safeName = sanitizeFilename(file.name || "cover.webp");
    const path = `covers/${Date.now()}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadErr } = await admin.storage.from(BUCKET).upload(path, buffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

    if (uploadErr) {
      return NextResponse.json(
        { error: uploadErr.message || "Failed to upload image." },
        { status: 500 },
      );
    }

    const { data: publicData } = admin.storage.from(BUCKET).getPublicUrl(path);
    return NextResponse.json({ ok: true, url: publicData.publicUrl });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Image upload failed." },
      { status: 500 },
    );
  }
}
