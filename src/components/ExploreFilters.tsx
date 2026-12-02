"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import type { Category } from "@/types/database";

interface ExploreFiltersProps {
  categories: Category[];
  initialCategory?: string;
  initialMedia?: string;
  initialTool?: string;
  initialSort?: string;
  initialQuery?: string;
  popularTags?: string[];
}

export function ExploreFilters({
  categories,
  initialCategory = "all",
  initialMedia = "all",
  initialTool = "all",
  initialSort = "newest",
  initialQuery = "",
  popularTags = []
}: ExploreFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function pushParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === "all" || (k === "sort" && v === "newest")) {
        params.delete(k);
      } else {
        params.set(k, v);
      }
    });
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : "/explore");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ q: query.trim() });
  }

  const hasActiveFilters =
    Boolean(initialQuery) ||
    initialCategory !== "all" ||
    initialMedia !== "all" ||
    initialTool !== "all" ||
    initialSort !== "newest";

  return (
    <div className="rounded-[20px] border border-[#E8E3DD] bg-white p-4 shadow-[0_6px_22px_rgba(32,32,32,0.03)] sm:p-5">
      <div className="space-y-4">
        {/* Search Row */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#716A63]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prompts by mood, lighting, camera style, or keyword..."
              aria-label="Search prompts"
              className="min-h-[46px] w-full rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] pl-10 pr-16 text-[14px] text-[#202020] placeholder-[#716A63] outline-none transition focus:border-[#C65D25] focus:bg-white"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  pushParams({ q: "" });
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#716A63] hover:bg-[#F1ECE5] hover:text-[#202020]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-[6px] border border-[#E8E3DD] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#716A63] sm:inline-block"
              >
                /
              </span>
            )}
          </div>

          <button
            type="submit"
            className="min-h-[46px] shrink-0 rounded-[10px] bg-[#B24C18] px-6 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(198,93,37,0.2)] transition hover:bg-[#A94B1C] active:scale-[0.98]"
          >
            Search Library
          </button>
        </form>

        {/* Media Type Pills + Tool & Sort Selectors */}
        <div className="flex flex-col gap-3 border-t border-[#E8E3DD]/80 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 pr-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#716A63]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C65D25]" aria-hidden="true" />
              <span>Category:</span>
            </span>
            {[
              { value: "all", label: "All" },
              { value: "photo", label: "Images" },
              { value: "video", label: "Videos" }
            ].map((item) => {
              const active = initialMedia === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => pushParams({ media: item.value })}
                  className={`min-h-[38px] rounded-[8px] border px-3 text-[12.5px] font-semibold transition ${
                    active
                      ? "border-[#202020] bg-[#202020] text-[#FAF8F5]"
                      : "border-[#E8E3DD] bg-[#FAF8F5] text-[#716A63] hover:border-[#202020]/30 hover:text-[#202020]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by AI tool"
              value={initialTool}
              onChange={(e) => pushParams({ tool: e.target.value })}
              className="min-h-[40px] rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] px-3 text-[13px] font-medium text-[#202020] outline-none focus:border-[#C65D25]"
            >
              <option value="all">All AI Tools</option>
              <option value="ChatGPT">ChatGPT</option>
              <option value="Gemini">Gemini</option>
              <option value="Other">Other</option>
            </select>

            <select
              aria-label="Sort prompts"
              value={initialSort}
              onChange={(e) => pushParams({ sort: e.target.value })}
              className="min-h-[40px] rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] px-3 text-[13px] font-medium text-[#202020] outline-none focus:border-[#C65D25]"
            >
              <option value="newest">Sort: Newest</option>
              <option value="most_copied">Sort: Most Copied</option>
              <option value="most_popular">Sort: Most Popular</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  router.push("/explore");
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#E8E3DD] bg-white px-3 text-[12.5px] font-semibold text-[#A94B1C] transition hover:border-[#C65D25] hover:bg-[#FAF8F5]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Chips */}
        <div
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5 pt-1"
          role="tablist"
          aria-label="Filter by category"
        >
          <button
            type="button"
            onClick={() => pushParams({ category: "all" })}
            className={`min-h-[40px] shrink-0 rounded-[10px] border px-3.5 text-[12.5px] font-semibold transition ${
              initialCategory === "all"
                ? "border-[#B24C18] bg-[#B24C18] text-white"
                : "border-[#E8E3DD] bg-[#FAF8F5] text-[#202020] hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => {
            const active = initialCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => pushParams({ category: cat.slug })}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[10px] border px-3.5 text-[12.5px] font-semibold transition ${
                  active
                    ? "border-[#B24C18] bg-[#B24C18] text-white"
                    : "border-[#E8E3DD] bg-[#FAF8F5] text-[#202020] hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
                }`}
              >
                <span>{cat.name}</span>
                {typeof cat.prompt_count === "number" && (
                  <span
                    className={`font-mono text-[10.5px] ${
                      active ? "text-white/80" : "text-[#716A63]"
                    }`}
                  >
                    {cat.prompt_count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Popular Tag Shortcuts */}
        {popularTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#716A63]">
              Styles:
            </span>
            {popularTags.slice(0, 8).map((tag) => {
              const active = initialQuery.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const next = active ? "" : tag;
                    setQuery(next);
                    pushParams({ q: next });
                  }}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition ${
                    active
                      ? "border-[#C65D25] bg-[#C65D25]/10 font-semibold text-[#A94B1C]"
                      : "border-[#E8E3DD] bg-[#FAF8F5] text-[#716A63] hover:border-[#C65D25]/40 hover:text-[#202020]"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
