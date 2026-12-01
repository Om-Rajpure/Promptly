import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Service role missing" }, { status: 503 });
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

  return NextResponse.json({ assets: enriched });
}

export async function DELETE(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  const force = request.nextUrl.searchParams.get("force") === "true";
  if (!id) {
    return NextResponse.json({ error: "Missing asset id" }, { status: 400 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Service role missing" }, { status: 503 });
  }

  const { data: asset } = await client
    .from("media_assets")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const { data: refs } = await client
    .from("prompts")
    .select("id, status")
    .or(
      `media_url.eq.${asset.public_url},thumbnail_url.eq.${asset.public_url},og_image_url.eq.${asset.public_url}`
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
  if (bucket && path) {
    await client.storage.from(bucket).remove([path]);
  }

  await client.from("media_assets").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
