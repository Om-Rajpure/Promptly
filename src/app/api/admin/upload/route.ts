import { randomUUID } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_VIDEO_MIMES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES
} from "@/lib/validation";

export async function POST(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Service role missing" }, { status: 503 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const kind = (formData.get("kind") as string | null) || "photo";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  const isVideo = kind === "video";
  const isPoster = kind === "poster";
  const isCategory = kind === "category";

  const allowedMimes: readonly string[] = isVideo
    ? ALLOWED_VIDEO_MIMES
    : ALLOWED_IMAGE_MIMES;

  if (!allowedMimes.includes(file.type)) {
    return NextResponse.json(
      { error: `Unsupported file type: ${file.type}` },
      { status: 400 }
    );
  }

  const maxSize = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxSize) {
    return NextResponse.json(
      {
        error: `File exceeds ${isVideo ? "50MB video" : "10MB image"} size limit.`
      },
      { status: 400 }
    );
  }

  const bucket = isPoster
    ? "prompt-posters"
    : isCategory
      ? "category-thumbs"
      : "prompt-media";

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const storagePath = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl }
  } = client.storage.from(bucket).getPublicUrl(storagePath);

  const assetType = isVideo ? "video" : isPoster ? "poster" : "photo";
  const { data: asset } = await client
    .from("media_assets")
    .insert({
      storage_path: `${bucket}/${storagePath}`,
      public_url: publicUrl,
      file_name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
      media_type: assetType
    })
    .select("*")
    .single();

  return NextResponse.json({
    url: publicUrl,
    storage_path: `${bucket}/${storagePath}`,
    asset
  });
}
