"use client";

import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import { PromptCard } from "@/components/PromptCard";
import { useSavedSlugs } from "@/lib/saved-prompts";
import type { PromptWithCategory } from "@/types/database";

export function SavedPromptsClient({
  allPrompts
}: {
  allPrompts: PromptWithCategory[];
}) {
  const { slugs, hydrated, clearAll } = useSavedSlugs();

  if (!hydrated) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-[380px] animate-pulse rounded-[16px] border border-[#E8E3DD] bg-white"
          />
        ))}
      </div>
    );
  }

  const savedPrompts = slugs
    .map((slug) => allPrompts.find((p) => p.slug === slug))
    .filter((p): p is PromptWithCategory => Boolean(p));

  if (savedPrompts.length === 0) {
    return (
      <div className="rounded-[20px] border border-[#E8E3DD] bg-white p-10 text-center shadow-[0_4px_16px_rgba(32,32,32,0.03)] sm:p-14">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8E3DD] bg-[#FAF8F5] text-[#C65D25]">
          <Bookmark className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-extrabold text-[#202020]">
          No saved prompts yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#716A63]">
          Tap the bookmark icon on any prompt card or detail page to collect your
          favourite references here in your browser.
        </p>
        <Link
          href="/explore"
          className="mt-6 inline-flex min-h-[46px] items-center rounded-[10px] bg-[#B24C18] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(198,93,37,0.22)] transition hover:bg-[#A94B1C]"
        >
          Browse Prompt Library →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs font-semibold text-[#716A63]">
          {savedPrompts.length} {savedPrompts.length === 1 ? "prompt" : "prompts"} saved locally
        </span>
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-[#E8E3DD] bg-white px-3.5 text-xs font-semibold text-[#716A63] transition hover:border-[#C65D25] hover:text-[#A94B1C]"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear All</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {savedPrompts.map((prompt, idx) => (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
            plateNumber={`SAV. 0${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
