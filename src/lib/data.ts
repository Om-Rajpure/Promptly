import { sanitizePostgrestSearch } from "./security";
import { isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";
import {
  SEED_CATEGORIES,
  SEED_PROMPTS,
  SEED_SITE_SETTINGS,
  SEED_STATS
} from "./seed-data";
import type {
  Category,
  MediaType,
  PlatformStats,
  PromptWithCategory,
  SiteSettings
} from "@/types/database";

export interface PromptFilterParams {
  categorySlug?: string;
  mediaType?: MediaType | "all";
  aiTool?: string;
  search?: string;
  sort?: "newest" | "most_copied" | "most_popular";
  limit?: number;
  offset?: number;
  featuredOnly?: boolean;
}

export interface PromptCollection {
  id: string;
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  categorySlugs: string[];
  mediaType?: MediaType;
}

export const CURATED_COLLECTIONS: PromptCollection[] = [
  {
    id: "editorial-portraits",
    slug: "editorial-portraits",
    title: "Editorial & Golden Hour Portraits",
    eyebrow: "Collection 01",
    description:
      "Natural skin texture, directional sunlight, and studio-grade portrait compositions designed for high facial-identity preservation.",
    categorySlugs: ["portrait-photography", "cinematic-photography", "couple-photography"]
  },
  {
    id: "urban-street-fashion",
    slug: "urban-street-fashion",
    title: "Urban Streetwear & Night Cinema",
    eyebrow: "Collection 02",
    description:
      "Contemporary street fashion, wet asphalt reflections, and architectural framing with disciplined film contrast.",
    categorySlugs: ["fashion", "street-photography", "aesthetic-edits"]
  },
  {
    id: "ai-video-motion",
    slug: "ai-video-motion",
    title: "Image-to-Video Motion Studies",
    eyebrow: "Collection 03",
    description:
      "9:16 subtle camera push-ins, natural blinking, rain atmosphere, and breeze motion engineered to avoid anatomical warping.",
    categorySlugs: ["ai-video"],
    mediaType: "video"
  },
  {
    id: "travel-lifestyle",
    slug: "travel-lifestyle",
    title: "Travel & Minimal Living",
    eyebrow: "Collection 04",
    description:
      "Warm modern interiors, architectural destinations, and sunlit editorial scenes crafted for effortless everyday storytelling.",
    categorySlugs: ["travel", "lifestyle"]
  }
];

function nowIso(): string {
  return new Date().toISOString();
}

function getSeedCategoriesWithCounts(): Category[] {
  return SEED_CATEGORIES.map((c) => ({
    ...c,
    prompt_count: SEED_PROMPTS.filter((p) => p.category.slug === c.slug).length
  }));
}

function filterSeedPrompts(params: PromptFilterParams): {
  items: PromptWithCategory[];
  total: number;
} {
  const {
    categorySlug,
    mediaType = "all",
    aiTool,
    search,
    sort = "newest",
    limit = 24,
    offset = 0,
    featuredOnly = false
  } = params;

  let list = [...SEED_PROMPTS];
  if (featuredOnly) list = list.filter((p) => p.is_featured);
  if (categorySlug && categorySlug !== "all") {
    list = list.filter((p) => p.category.slug === categorySlug);
  }
  if (mediaType !== "all") {
    list = list.filter((p) => p.media_type === mediaType);
  }
  if (aiTool && aiTool !== "all") {
    const needle = aiTool.toLowerCase();
    list = list.filter((p) =>
      p.ai_tools.some((t) => t.toLowerCase().includes(needle))
    );
  }
  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.prompt_content.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  if (sort === "most_copied") {
    list.sort((a, b) => (b.copies_count ?? 0) - (a.copies_count ?? 0));
  } else if (sort === "most_popular") {
    list.sort(
      (a, b) =>
        (b.views_count ?? 0) +
        (b.copies_count ?? 0) * 3 -
        ((a.views_count ?? 0) + (a.copies_count ?? 0) * 3)
    );
  } else {
    list.sort((a, b) =>
      (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at)
    );
  }

  const total = list.length;
  return { items: list.slice(offset, offset + limit), total };
}

export async function getPlatformStats(): Promise<PlatformStats> {
  if (!isSupabaseConfigured()) {
    return SEED_STATS;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return SEED_STATS;

  const { data, error } = await supabase.rpc("get_platform_stats");
  if (error || !data || !Array.isArray(data) || data.length === 0) {
    return SEED_STATS;
  }

  const row = data[0];
  return {
    total_prompts: Number(row.total_prompts ?? 0),
    photo_prompts: Number(row.photo_prompts ?? 0),
    video_prompts: Number(row.video_prompts ?? 0),
    total_copies: Number(row.total_copies ?? 0),
    total_views: Number(row.total_views ?? 0),
    is_database_connected: true
  };
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    return getSeedCategoriesWithCounts();
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return getSeedCategoriesWithCounts();

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error || !data) {
    return getSeedCategoriesWithCounts();
  }

  const categories = data as Category[];

  // Enrich with published prompt counts per category
  const { data: promptRows } = await supabase
    .from("prompts")
    .select("category_id")
    .eq("status", "published")
    .or(`published_at.is.null,published_at.lte.${nowIso()}`);

  if (Array.isArray(promptRows)) {
    const countMap = new Map<string, number>();
    for (const r of promptRows) {
      countMap.set(r.category_id, (countMap.get(r.category_id) ?? 0) + 1);
    }
    return categories.map((c) => ({
      ...c,
      prompt_count: countMap.get(c.id) ?? 0
    }));
  }

  return categories;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (!isSupabaseConfigured()) {
    return SEED_CATEGORIES.find((c) => c.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return SEED_CATEGORIES.find((c) => c.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    return SEED_CATEGORIES.find((c) => c.slug === slug) ?? null;
  }
  if (!data) return null;
  return data as Category;
}

export async function getPublishedPrompts(
  params: PromptFilterParams = {}
): Promise<{ items: PromptWithCategory[]; total: number }> {
  const {
    categorySlug,
    mediaType = "all",
    aiTool,
    search,
    sort = "newest",
    limit: rawLimit = 24,
    offset: rawOffset = 0,
    featuredOnly = false
  } = params;

  const limit = Math.min(100, Math.max(1, Math.floor(rawLimit)));
  const offset = Math.max(0, Math.floor(rawOffset));

  if (!isSupabaseConfigured()) {
    return filterSeedPrompts({ ...params, limit, offset });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return filterSeedPrompts({ ...params, limit, offset });

  let categoryId: string | undefined;
  if (categorySlug && categorySlug !== "all") {
    const cat = await getCategoryBySlug(categorySlug);
    if (!cat) return { items: [], total: 0 };
    categoryId = cat.id;
  }

  let query = supabase
    .from("prompts")
    .select("*, category:categories(id, name, slug)", { count: "exact" })
    .eq("status", "published")
    .or(`published_at.is.null,published_at.lte.${nowIso()}`);

  if (featuredOnly) query = query.eq("is_featured", true);
  if (categoryId) query = query.eq("category_id", categoryId);
  if (mediaType !== "all") query = query.eq("media_type", mediaType);
  if (aiTool && aiTool !== "all") query = query.contains("ai_tools", [aiTool]);
  if (search?.trim()) {
    const safe = sanitizePostgrestSearch(search);
    if (safe) {
      const escaped = safe.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      const tagToken = safe.toLowerCase().replace(/[^a-z0-9\- ]/g, "").trim();
      if (tagToken) {
        query = query.or(
          `title.ilike."%${escaped}%",description.ilike."%${escaped}%",tags.cs.{"${tagToken}"}`
        );
      } else {
        query = query.or(
          `title.ilike."%${escaped}%",description.ilike."%${escaped}%"`
        );
      }
    }
  }

  query = query
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (sort === "newest") {
    query = query.range(offset, offset + limit - 1);
  } else {
    // Cap candidate window for engagement-sorted queries to avoid unbounded N+1 lookups
    query = query.limit(100);
  }

  const { data, count, error } = await query;
  if (error || !data) {
    return filterSeedPrompts(params);
  }

  let items = data as unknown as PromptWithCategory[];

  // Attach genuine analytics counts for sorting or display
  if (items.length > 0 && (sort === "most_copied" || sort === "most_popular")) {
    const enriched = await Promise.all(
      items.map(async (item) => {
        const counts = await getPromptEventCounts(item.id);
        return { ...item, ...counts };
      })
    );
    if (sort === "most_copied") {
      enriched.sort((a, b) => (b.copies_count ?? 0) - (a.copies_count ?? 0));
    } else {
      enriched.sort(
        (a, b) =>
          (b.views_count ?? 0) +
          (b.copies_count ?? 0) * 3 -
          ((a.views_count ?? 0) + (a.copies_count ?? 0) * 3)
      );
    }
    items = enriched.slice(offset, offset + limit);
  }

  return { items, total: count ?? items.length };
}

export async function getPromptEventCounts(promptId: string) {
  if (!isSupabaseConfigured()) {
    return { views_count: 0, copies_count: 0, shares_count: 0 };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { views_count: 0, copies_count: 0, shares_count: 0 };

  const { data } = await supabase.rpc("get_prompt_event_counts", {
    target_prompt_id: promptId
  });
  const row = Array.isArray(data) && data.length > 0 ? data[0] : null;
  return {
    views_count: Number(row?.views_count ?? 0),
    copies_count: Number(row?.copies_count ?? 0),
    shares_count: Number(row?.shares_count ?? 0)
  };
}

export async function getPromptBySlug(
  slug: string
): Promise<PromptWithCategory | null> {
  if (!isSupabaseConfigured()) {
    return SEED_PROMPTS.find((p) => p.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return SEED_PROMPTS.find((p) => p.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("prompts")
    .select("*, category:categories(id, name, slug)")
    .eq("slug", slug)
    .eq("status", "published")
    .or(`published_at.is.null,published_at.lte.${nowIso()}`)
    .maybeSingle();

  if (error) {
    return SEED_PROMPTS.find((p) => p.slug === slug) ?? null;
  }
  if (!data) return null;
  const counts = await getPromptEventCounts(data.id);
  return {
    ...(data as unknown as PromptWithCategory),
    ...counts
  };
}

export async function getRelatedPrompts(
  currentId: string,
  categoryId: string,
  limit = 4
): Promise<PromptWithCategory[]> {
  if (!isSupabaseConfigured()) {
    const sameCat = SEED_PROMPTS.filter(
      (p) => p.id !== currentId && p.category_id === categoryId
    );
    const others = SEED_PROMPTS.filter(
      (p) => p.id !== currentId && p.category_id !== categoryId
    );
    return [...sameCat, ...others].slice(0, limit);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("prompts")
    .select("*, category:categories(id, name, slug)")
    .eq("status", "published")
    .neq("id", currentId)
    .or(`published_at.is.null,published_at.lte.${nowIso()}`)
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit * 2);

  if (error || !data) {
    const sameCat = SEED_PROMPTS.filter(
      (p) => p.id !== currentId && p.category_id === categoryId
    );
    const others = SEED_PROMPTS.filter(
      (p) => p.id !== currentId && p.category_id !== categoryId
    );
    return [...sameCat, ...others].slice(0, limit);
  }
  const typed = data as unknown as PromptWithCategory[];
  const sameCat = typed.filter((p) => p.category_id === categoryId);
  const rest = typed.filter((p) => p.category_id !== categoryId);
  return [...sameCat, ...rest].slice(0, limit);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return SEED_SITE_SETTINGS;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return SEED_SITE_SETTINGS;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) return SEED_SITE_SETTINGS;
  return data as SiteSettings;
}

export async function getAllPublishedSlugs(): Promise<
  Array<{ slug: string; updated_at: string }>
> {
  if (!isSupabaseConfigured()) {
    return SEED_PROMPTS.map((p) => ({
      slug: p.slug,
      updated_at: p.updated_at
    }));
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return SEED_PROMPTS.map((p) => ({
      slug: p.slug,
      updated_at: p.updated_at
    }));
  }

  const { data, error } = await supabase
    .from("prompts")
    .select("slug, updated_at")
    .eq("status", "published")
    .or(`published_at.is.null,published_at.lte.${nowIso()}`);

  if (error || !data) {
    return SEED_PROMPTS.map((p) => ({
      slug: p.slug,
      updated_at: p.updated_at
    }));
  }

  return data as Array<{ slug: string; updated_at: string }>;
}

export async function getPopularTags(limit = 12): Promise<string[]> {
  const { items } = await getPublishedPrompts({ limit: 48 });
  const freq = new Map<string, number>();
  for (const item of items) {
    for (const tag of item.tags ?? []) {
      const clean = tag.trim().toLowerCase();
      if (clean) freq.set(clean, (freq.get(clean) ?? 0) + 1);
    }
  }
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => tag);
}
