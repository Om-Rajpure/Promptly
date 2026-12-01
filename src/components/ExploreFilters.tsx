"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, X } from "lucide-react";
import type { Category } from "@/types/database";

interface ExploreFiltersProps {
  categories: Category[];
  initialCategory?: string;
  initialMedia?: string;
  initialTool?: string;
  initialSort?: string;
  initialQuery?: string;
}

export function ExploreFilters({
  categories,
  initialCategory = "all",
  initialMedia = "all",
  initialTool = "all",
  initialSort = "newest",
  initialQuery = ""
}: ExploreFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);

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

  return (
    <div className="space-y-3">
      <form onSubmit={handleSearchSubmit} className="relative flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A5A5A5]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts, lighting, keywords..."
            aria-label="Search prompts"
            className="min-h-[44px] w-full rounded-[2px] border border-[#414141] bg-[#2B2B2B] pl-9 pr-9 text-[13.5px] text-[#F4F4F4] placeholder-[#A5A5A5] outline-none focus:border-[#C65D25]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                pushParams({ q: "" });
              }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[#A5A5A5] hover:text-[#F4F4F4]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="min-h-[44px] shrink-0 rounded-[2px] bg-[#C65D25] px-4 text-[13px] font-semibold text-[#F4F4F4] hover:bg-[#D86E34]"
        >
          Search
        </button>
      </form>

      <div className="grid grid-cols-3 gap-2 sm:max-w-[540px]">
        <select
          aria-label="Filter by media type"
          value={initialMedia}
          onChange={(e) => pushParams({ media: e.target.value })}
          className="min-h-[44px] rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-2.5 text-[12.5px] text-[#F4F4F4] outline-none focus:border-[#C65D25]"
        >
          <option value="all">All Media</option>
          <option value="photo">Photo</option>
          <option value="video">Video</option>
        </select>

        <select
          aria-label="Filter by AI tool"
          value={initialTool}
          onChange={(e) => pushParams({ tool: e.target.value })}
          className="min-h-[44px] rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-2.5 text-[12.5px] text-[#F4F4F4] outline-none focus:border-[#C65D25]"
        >
          <option value="all">All Tools</option>
          <option value="ChatGPT">ChatGPT</option>
          <option value="Gemini">Gemini</option>
          <option value="Other">Other</option>
        </select>

        <select
          aria-label="Sort prompts"
          value={initialSort}
          onChange={(e) => pushParams({ sort: e.target.value })}
          className="min-h-[44px] rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-2.5 text-[12.5px] text-[#F4F4F4] outline-none focus:border-[#C65D25]"
        >
          <option value="newest">Newest</option>
          <option value="most_copied">Most Copied</option>
          <option value="most_popular">Most Popular</option>
        </select>
      </div>

      {/* Horizontally Scrollable Category Chips */}
      <div
        className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1"
        role="tablist"
        aria-label="Filter by category"
      >
        <button
          type="button"
          onClick={() => pushParams({ category: "all" })}
          className={`min-h-[44px] shrink-0 rounded-[2px] border px-3.5 text-[12.5px] font-medium transition-colors ${
            initialCategory === "all"
              ? "border-[#C65D25] bg-[#C65D25] text-[#F4F4F4]"
              : "border-[#414141] bg-[#2B2B2B] text-[#A5A5A5] hover:text-[#F4F4F4]"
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
              className={`min-h-[44px] shrink-0 rounded-[2px] border px-3.5 text-[12.5px] font-medium transition-colors ${
                active
                  ? "border-[#C65D25] bg-[#C65D25] text-[#F4F4F4]"
                  : "border-[#414141] bg-[#2B2B2B] text-[#A5A5A5] hover:text-[#F4F4F4]"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
