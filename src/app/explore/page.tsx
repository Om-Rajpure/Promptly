import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExploreFilters } from "@/components/ExploreFilters";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PromptCard } from "@/components/PromptCard";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import {
  getCategories,
  getPopularTags,
  getPublishedPrompts,
  getSiteSettings
} from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";
import type { MediaType } from "@/types/database";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Explore AI Photo & Video Prompts",
  description:
    "Search and filter curated AI photography and video prompts by category, media type, style tags, and AI tool (ChatGPT, Gemini).",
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
  const parsedPage = Math.floor(Number(sp.page ?? "1") || 1);
  const page = Math.min(500, Math.max(1, parsedPage));
  const safeQuery = (sp.q ?? "").slice(0, 100);
  const limit = 12;
  const offset = (page - 1) * limit;

  const mediaParam: MediaType | "all" =
    sp.media === "photo" || sp.media === "image"
      ? "photo"
      : sp.media === "video"
        ? "video"
        : "all";
  const sortParam =
    sp.sort === "most_copied" || sp.sort === "most_popular"
      ? sp.sort
      : "newest";

  const [categories, promptsRes, settings, popularTags] = await Promise.all([
    getCategories(),
    getPublishedPrompts({
      search: safeQuery,
      categorySlug: sp.category || "all",
      mediaType: mediaParam,
      aiTool: sp.tool || "all",
      sort: sortParam,
      limit,
      offset
    }),
    getSiteSettings(),
    getPopularTags(10)
  ]);

  const totalPages = Math.max(1, Math.ceil(promptsRes.total / limit));
  const activeCategoryObj = sp.category
    ? categories.find((c) => c.slug === sp.category)
    : undefined;

  function buildPageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (sp.q) params.set("q", sp.q);
    if (sp.category) params.set("category", sp.category);
    if (sp.media) params.set("media", sp.media);
    if (sp.tool) params.set("tool", sp.tool);
    if (sp.sort) params.set("sort", sp.sort);
    if (targetPage > 1) params.set("page", String(targetPage));
    return params.toString() ? `/explore?${params.toString()}` : "/explore";
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-[1360px] space-y-8 px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] text-[#716A63]"
          >
            <Link href="/" className="hover:text-[#202020]">
              Home
            </Link>
            <span>/</span>
            {activeCategoryObj ? (
              <>
                <Link href="/explore" className="hover:text-[#202020]">
                  Explore
                </Link>
                <span>/</span>
                <span className="font-semibold text-[#A94B1C]">
                  {activeCategoryObj.name}
                </span>
              </>
            ) : (
              <span className="font-semibold text-[#A94B1C]">Explore</span>
            )}
          </nav>

          <header className="flex flex-col items-start justify-between gap-4 border-b border-[#E8E3DD] pb-6 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <SectionEyebrow label="Prompt Library" />
              <h1 className="font-hero text-[clamp(2rem,4vw,3.15rem)] font-black italic leading-[1.08] tracking-[-0.015em] text-[#202020]">
                Explore <span className="text-[#C65D25]">Prompts.</span>
              </h1>
              <p className="max-w-[600px] text-sm leading-relaxed text-[#716A63] sm:text-base">
                Filter by category, photography or AI video format, and compatible
                models—then copy any prompt directly from the grid.
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E8E3DD] bg-white px-4 py-2.5 font-mono text-xs font-semibold tabular-nums text-[#202020] shadow-sm">
              {promptsRes.total} {promptsRes.total === 1 ? "prompt" : "prompts"} found
            </div>
          </header>

          <Suspense
            fallback={
              <div className="h-36 animate-pulse rounded-[20px] border border-[#E8E3DD] bg-white" />
            }
          >
            <ExploreFilters
              categories={categories}
              initialCategory={sp.category || "all"}
              initialMedia={mediaParam}
              initialTool={sp.tool || "all"}
              initialSort={sortParam}
              initialQuery={sp.q || ""}
              popularTags={popularTags}
            />
          </Suspense>

          {promptsRes.items.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
            <div className="rounded-[20px] border border-[#E8E3DD] bg-white p-10 text-center shadow-[0_4px_16px_rgba(32,32,32,0.03)]">
              <p className="text-base font-bold text-[#202020]">
                No published prompts matched your current filters.
              </p>
              <p className="mt-1.5 text-sm text-[#716A63]">
                Try broadening your search terms or clearing active category and format filters.
              </p>
              <Link
                href="/explore"
                className="mt-5 inline-flex min-h-[44px] items-center rounded-[10px] bg-[#B24C18] px-5 text-sm font-semibold text-white transition hover:bg-[#A94B1C]"
              >
                Reset all filters →
              </Link>
            </div>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Prompt pagination"
              className="flex flex-wrap items-center justify-center gap-2 pt-4"
            >
              {page > 1 ? (
                <Link
                  href={buildPageHref(page - 1)}
                  rel="prev"
                  className="flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#E8E3DD] bg-white px-4 font-mono text-xs font-semibold text-[#202020] transition hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
                >
                  ← Prev
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#E8E3DD]/70 bg-[#FAF8F5] px-4 font-mono text-xs font-semibold text-[#716A63]/50"
                >
                  ← Prev
                </span>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={buildPageHref(p)}
                  aria-current={p === page ? "page" : undefined}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border font-mono text-xs font-semibold transition ${
                    p === page
                      ? "border-[#B24C18] bg-[#B24C18] text-white"
                      : "border-[#E8E3DD] bg-white text-[#716A63] hover:border-[#C65D25]/45 hover:text-[#202020]"
                  }`}
                >
                  {p}
                </Link>
              ))}

              {page < totalPages ? (
                <Link
                  href={buildPageHref(page + 1)}
                  rel="next"
                  className="flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#E8E3DD] bg-white px-4 font-mono text-xs font-semibold text-[#202020] transition hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
                >
                  Next →
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#E8E3DD]/70 bg-[#FAF8F5] px-4 font-mono text-xs font-semibold text-[#716A63]/50"
                >
                  Next →
                </span>
              )}
            </nav>
          )}
        </div>

        <FinalCtaBanner topFillColor="#FAF8F5" />
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
