"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

const QUICK_SEARCH_TERMS = [
  "Cinematic",
  "Golden Hour",
  "Streetwear",
  "Night",
  "Travel",
  "Video"
];

export function HeroSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : "/explore");
  }

  return (
    <div className="space-y-3">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-[14px] border border-[#E8E3DD] bg-white p-1.5 shadow-[0_10px_28px_rgba(32,32,32,0.06)] sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#716A63]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts (e.g., golden hour, cinematic portrait, 9:16 video)..."
            aria-label="Search AI prompts"
            className="min-h-[46px] w-full rounded-[10px] bg-transparent pl-10 pr-3 text-[14px] text-[#202020] placeholder-[#716A63] outline-none"
          />
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#B24C18] px-5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(198,93,37,0.22)] transition hover:bg-[#A94B1C] active:scale-[0.98]"
        >
          <span>Search Prompts</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#716A63]">
          Popular:
        </span>
        {QUICK_SEARCH_TERMS.map((term) => (
          <Link
            key={term}
            href={`/explore?q=${encodeURIComponent(term)}`}
            className="rounded-full border border-[#E8E3DD] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#716A63] transition hover:border-[#C65D25]/50 hover:text-[#A94B1C]"
          >
            {term}
          </Link>
        ))}
      </div>
    </div>
  );
}
