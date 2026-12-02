import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validation";

const ALLOWED_BUCKETS = new Set([
  "prompt-media",
  "prompt-posters",
  "category-thumbs"
]);

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Storage service unavailable" }, { status: 503 });
  }

  const [{ data: assets }, { data: prompts }] = await Promise.all([
    client
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false }),
    client
      .from("prompts")
      .select("media_url, thumbnail_url, og_image_url, status")
  ]);

  const enriched = (assets ?? []).map((asset) => {
    const refs = (prompts ?? []).filter(
      (p) =>
        p.media_url === asset.public_url ||
        p.thumbnail_url === asset.public_url ||
        p.og_image_url === asset.public_url
    );
    return {
      ...asset,
      usage_count: refs.length,
      in_published: refs.some((r) => r.status === "published")
    };
  });

  return NextResponse.json(
    { assets: enriched },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawId = request.nextUrl.searchParams.get("id");
  const parsedId = uuidSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid asset id" }, { status: 400 });
  }

  const force = request.nextUrl.searchParams.get("force") === "true";

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Storage service unavailable" }, { status: 503 });
  }

  const { data: asset } = await client
    .from("media_assets")
    .select("*")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const escapedUrl = asset.public_url.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const { data: refs } = await client
    .from("prompts")
    .select("id, status")
    .or(
      `media_url.eq."${escapedUrl}",thumbnail_url.eq."${escapedUrl}",og_image_url.eq."${escapedUrl}"`
    );

  const publishedRefs = (refs ?? []).filter((r) => r.status === "published");
  if (publishedRefs.length > 0 && !force) {
    return NextResponse.json(
      {
        error: `Media is currently used by ${publishedRefs.length} published prompt(s). Replace references or confirm force removal.`
      },
      { status: 409 }
    );
  }

  const [bucket, ...rest] = asset.storage_path.split("/");
  const path = rest.join("/");
  if (
    bucket &&
    ALLOWED_BUCKETS.has(bucket) &&
    path &&
    !path.includes("..") &&
    !path.startsWith("/")
  ) {
    await client.storage.from(bucket).remove([path]);
  }

  await client.from("media_assets").delete().eq("id", parsedId.data);
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
