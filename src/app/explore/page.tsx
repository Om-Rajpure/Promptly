import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExploreFilters } from "@/components/ExploreFilters";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PromptCard } from "@/components/PromptCard";
import {
  getCategories,
  getPublishedPrompts,
  getSiteSettings
} from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";
import type { MediaType } from "@/types/database";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Explore AI Photo & Video Prompts",
  description:
    "Search and filter curated AI photography and video prompts by category, media type, and AI tool (ChatGPT, Gemini).",
  alternates: {
    canonical: `${getSiteUrl()}/explore`
  }
};

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    media?: string;
    tool?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const limit = 12;
  const offset = (page - 1) * limit;

  const mediaParam: MediaType | "all" =
    sp.media === "photo" || sp.media === "video" ? sp.media : "all";
  const sortParam =
    sp.sort === "most_copied" || sp.sort === "most_popular"
      ? sp.sort
      : "newest";

  const [categories, promptsRes, settings] = await Promise.all([
    getCategories(),
    getPublishedPrompts({
      search: sp.q,
      categorySlug: sp.category || "all",
      mediaType: mediaParam,
      aiTool: sp.tool || "all",
      sort: sortParam,
      limit,
      offset
    }),
    getSiteSettings()
  ]);

  const totalPages = Math.max(1, Math.ceil(promptsRes.total / limit));

  return (
    <div className="min-h-screen bg-[#202020] text-[#F4F4F4]">
      <Navbar instagramUrl={settings.instagram_url} />

      <main className="mx-auto max-w-[1200px] space-y-6 px-3 py-6 sm:px-5 lg:px-8 lg:py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#C65D25]">
              /explore · Archive
            </div>
            <h1 className="font-display text-[24px] font-semibold text-[#F4F4F4] sm:text-[30px]">
              Explore Prompts
            </h1>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#A5A5A5]">
            {promptsRes.total} {promptsRes.total === 1 ? "plate" : "plates"}
          </span>
        </div>

        <Suspense
          fallback={
            <div className="h-28 animate-pulse rounded-[2px] border border-[#414141] bg-[#2B2B2B]" />
          }
        >
          <ExploreFilters
            categories={categories}
            initialCategory={sp.category || "all"}
            initialMedia={mediaParam}
            initialTool={sp.tool || "all"}
            initialSort={sortParam}
            initialQuery={sp.q || ""}
          />
        </Suspense>

        {promptsRes.items.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {promptsRes.items.map((prompt, idx) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                plateNumber={`PL. ${String(offset + idx + 1).padStart(2, "0")}`}
                priority={idx < 4}
              />
            ))}
          </div>
        ) : (
          <div className="archival-card space-y-2 p-8 text-center">
            <p className="text-sm text-[#F4F4F4]">
              No published prompts matched your current filters.
            </p>
            <Link
              href="/explore"
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#C65D25] hover:underline"
            >
              Reset all filters →
            </Link>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              const params = new URLSearchParams();
              if (sp.q) params.set("q", sp.q);
              if (sp.category) params.set("category", sp.category);
              if (sp.media) params.set("media", sp.media);
              if (sp.tool) params.set("tool", sp.tool);
              if (sp.sort) params.set("sort", sp.sort);
              if (p > 1) params.set("page", String(p));
              const href = params.toString()
                ? `/explore?${params.toString()}`
                : "/explore";
              return (
                <Link
                  key={p}
                  href={href}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border font-mono text-xs ${
                    p === page
                      ? "border-[#C65D25] bg-[#C65D25] text-[#F4F4F4]"
                      : "border-[#414141] bg-[#2B2B2B] text-[#A5A5A5] hover:text-[#F4F4F4]"
                  }`}
                >
                  {p}
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
