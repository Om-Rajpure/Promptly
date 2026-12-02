import { createSupabaseAdminClient } from "./supabase/server";
import type { Category, MediaAsset, PromptWithCategory, SiteSettings } from "@/types/database";
import { SEED_SITE_SETTINGS } from "./seed-data";

export async function getAdminOverviewStats() {
  const client = createSupabaseAdminClient();
  if (!client) {
    return {
      schemaReady: false,
      schemaErrorCode: "unconfigured",
      schemaErrorMessage: "Supabase service role key is not configured.",
      totalPrompts: 0,
      publishedPrompts: 0,
      draftPrompts: 0,
      photoPrompts: 0,
      videoPrompts: 0,
      totalViews: 0,
      totalCopies: 0,
      totalShares: 0,
      recentPrompts: [] as PromptWithCategory[],
      topCopied: [] as Array<PromptWithCategory & { copies_count: number; views_count: number }>
    };
  }

  const [{ data: prompts, error: promptsError }, { data: analytics }] = await Promise.all([
    client
      .from("prompts")
      .select("*, category:categories(id, name, slug)")
      .order("updated_at", { ascending: false }),
    client
      .from("prompt_analytics")
      .select("prompt_id, event_type")
  ]);

  const schemaReady = !promptsError;
  const schemaErrorCode = promptsError?.code ?? "";
  const schemaErrorMessage = promptsError?.message ?? "";

  const allPrompts = (prompts ?? []) as unknown as PromptWithCategory[];
  const viewMap = new Map<string, number>();
  const copyMap = new Map<string, number>();
  const shareMap = new Map<string, number>();

  (analytics ?? []).forEach((ev) => {
    if (ev.event_type === "view") {
      viewMap.set(ev.prompt_id, (viewMap.get(ev.prompt_id) ?? 0) + 1);
    } else if (ev.event_type === "copy") {
      copyMap.set(ev.prompt_id, (copyMap.get(ev.prompt_id) ?? 0) + 1);
    } else if (ev.event_type === "share") {
      shareMap.set(ev.prompt_id, (shareMap.get(ev.prompt_id) ?? 0) + 1);
    }
  });

  const enriched = allPrompts.map((p) => ({
    ...p,
    views_count: viewMap.get(p.id) ?? 0,
    copies_count: copyMap.get(p.id) ?? 0,
    shares_count: shareMap.get(p.id) ?? 0
  }));

  const topCopied = [...enriched]
    .sort((a, b) => b.copies_count - a.copies_count || b.views_count - a.views_count)
    .slice(0, 6);

  return {
    schemaReady,
    schemaErrorCode,
    schemaErrorMessage,
    totalPrompts: allPrompts.length,
    publishedPrompts: allPrompts.filter((p) => p.status === "published").length,
    draftPrompts: allPrompts.filter((p) => p.status === "draft").length,
    photoPrompts: allPrompts.filter((p) => p.media_type === "photo").length,
    videoPrompts: allPrompts.filter((p) => p.media_type === "video").length,
    totalViews: Array.from(viewMap.values()).reduce((a, b) => a + b, 0),
    totalCopies: Array.from(copyMap.values()).reduce((a, b) => a + b, 0),
    totalShares: Array.from(shareMap.values()).reduce((a, b) => a + b, 0),
    recentPrompts: enriched.slice(0, 6),
    topCopied
  };
}

export async function getAdminAllPrompts(): Promise<PromptWithCategory[]> {
  const client = createSupabaseAdminClient();
  if (!client) return [];

  const [{ data: prompts }, { data: analytics }] = await Promise.all([
    client
      .from("prompts")
      .select("*, category:categories(id, name, slug)")
      .order("updated_at", { ascending: false }),
    client.from("prompt_analytics").select("prompt_id, event_type")
  ]);

  const viewMap = new Map<string, number>();
  const copyMap = new Map<string, number>();
  (analytics ?? []).forEach((ev) => {
    if (ev.event_type === "view") viewMap.set(ev.prompt_id, (viewMap.get(ev.prompt_id) ?? 0) + 1);
    if (ev.event_type === "copy") copyMap.set(ev.prompt_id, (copyMap.get(ev.prompt_id) ?? 0) + 1);
  });

  return ((prompts ?? []) as unknown as PromptWithCategory[]).map((p) => ({
    ...p,
    views_count: viewMap.get(p.id) ?? 0,
    copies_count: copyMap.get(p.id) ?? 0
  }));
}

export async function getAdminPromptById(id: string): Promise<PromptWithCategory | null> {
  const client = createSupabaseAdminClient();
  if (!client) return null;

  const { data } = await client
    .from("prompts")
    .select("*, category:categories(id, name, slug)")
    .eq("id", id)
    .maybeSingle();

  return (data as unknown as PromptWithCategory) ?? null;
}

export async function getAdminCategories(): Promise<Category[]> {
  const client = createSupabaseAdminClient();
  if (!client) return [];

  const [{ data: cats }, { data: prompts }] = await Promise.all([
    client
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    client.from("prompts").select("category_id")
  ]);

  const counts = new Map<string, number>();
  (prompts ?? []).forEach((p) => {
    counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
  });

  return ((cats ?? []) as Category[]).map((c) => ({
    ...c,
    prompt_count: counts.get(c.id) ?? 0
  }));
}

export async function getAdminMediaAssets(): Promise<
  Array<MediaAsset & { usage_count: number; in_published: boolean }>
> {
  const client = createSupabaseAdminClient();
  if (!client) return [];

  const [{ data: assets }, { data: prompts }] = await Promise.all([
    client.from("media_assets").select("*").order("created_at", { ascending: false }),
    client.from("prompts").select("media_url, thumbnail_url, og_image_url, status")
  ]);

  return ((assets ?? []) as MediaAsset[]).map((asset) => {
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
}

export async function getAdminSettings(): Promise<SiteSettings> {
  const client = createSupabaseAdminClient();
  if (!client) return SEED_SITE_SETTINGS;

  const { data } = await client
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return (data as SiteSettings) ?? SEED_SITE_SETTINGS;
}
