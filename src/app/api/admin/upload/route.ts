import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const UPLOAD_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const UPLOAD_MAX_REQUESTS = 15;
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/avif",
]);

function matchesImageMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mime === "image/jpeg" || mime === "image/jpg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mime === "image/avif") {
    const ftyp = buf.subarray(4, 12).toString("ascii");
    return ftyp === "ftypavif" || ftyp === "ftypavis";
  }
  return false;
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const rate = checkRateLimit(
    `admin-upload:${getClientIp(request)}`,
    UPLOAD_MAX_REQUESTS,
    UPLOAD_WINDOW_MS,
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Upload limit reached (max 15 images per hour). Please try again later." },
      { status: 429 },
    );
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Cloudinary credentials are not configured." },
      { status: 503 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image format. Use PNG, JPG, WebP, or AVIF." },
        { status: 400 },
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 2 MB or smaller." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesImageMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "Invalid or corrupted image file signature." },
        { status: 400 },
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "lush-blog-covers";
    const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHash("sha1")
      .update(signaturePayload)
      .digest("hex");

    const uploadForm = new FormData();
    uploadForm.append("file", new Blob([buffer], { type: file.type }), file.name || "cover.webp");
    uploadForm.append("api_key", apiKey);
    uploadForm.append("timestamp", String(timestamp));
    uploadForm.append("folder", folder);
    uploadForm.append("signature", signature);

    const cloudinaryRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      {
        method: "POST",
        body: uploadForm,
      },
    );

    const payload = (await cloudinaryRes.json()) as {
      secure_url?: string;
      error?: { message?: string };
    };

    if (!cloudinaryRes.ok || !payload.secure_url) {
      console.error("[admin/upload] Cloudinary error:", payload.error?.message);
      return NextResponse.json(
        { error: "Failed to upload image to Cloudinary." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true, url: payload.secure_url });
  } catch (err) {
    console.error("[admin/upload] unexpected error:", err);
    return NextResponse.json(
      { error: "Image upload failed." },
      { status: 500 },
    );
  }
}
