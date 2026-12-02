import { randomUUID } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  sanitizeDisplayFilename,
  verifyFileMagicBytes,
  verifySameOrigin
} from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import {
  ALLOWED_IMAGE_MIMES,
  MAX_IMAGE_BYTES,
  uploadKindSchema
} from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Storage service unavailable" }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data" }, { status: 400 });
  }

  const file = formData.get("file");
  const rawKind = (formData.get("kind") as string | null) || "photo";
  const parsedKind = uploadKindSchema.safeParse(rawKind);
  if (!parsedKind.success) {
    return NextResponse.json(
      { error: "Only image uploads (JPG, PNG, WebP, AVIF) are allowed." },
      { status: 400 }
    );
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  if (file.size <= 0) {
    return NextResponse.json({ error: "Uploaded file is empty" }, { status: 400 });
  }

  const kind = parsedKind.data;
  const isPoster = kind === "poster";
  const isCategory = kind === "category";

  const allowedMimes: readonly string[] = ALLOWED_IMAGE_MIMES;
  if (!allowedMimes.includes(file.type)) {
    return NextResponse.json(
      { error: "Unsupported image format. Use JPG, PNG, WebP, or AVIF." },
      { status: 400 }
    );
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Image exceeds 10MB size limit." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const verifiedExt = verifyFileMagicBytes(buffer, file.type);
  if (!verifiedExt) {
    return NextResponse.json(
      { error: "File contents do not match the declared image format." },
      { status: 400 }
    );
  }

  const bucket = isPoster
    ? "prompt-posters"
    : isCategory
      ? "category-thumbs"
      : "prompt-media";

  const storagePath = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${verifiedExt}`;

  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false
    });

  if (uploadError) {
    console.error("Storage upload error:", uploadError.message);
    return NextResponse.json(
      { error: "Failed to upload image to storage." },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl }
  } = client.storage.from(bucket).getPublicUrl(storagePath);

  const assetType = isPoster ? "poster" : "photo";
  const { data: asset } = await client
    .from("media_assets")
    .insert({
      storage_path: `${bucket}/${storagePath}`,
      public_url: publicUrl,
      file_name: sanitizeDisplayFilename(file.name),
      mime_type: file.type,
      size_bytes: file.size,
      media_type: assetType
    })
    .select("*")
    .single();

  return NextResponse.json(
    {
      url: publicUrl,
      storage_path: `${bucket}/${storagePath}`,
      asset
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
