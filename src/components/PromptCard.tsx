"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check, Copy, Play } from "lucide-react";
import { useSavedSlugs } from "@/lib/saved-prompts";
import type { PromptWithCategory } from "@/types/database";

interface PromptCardProps {
  prompt: PromptWithCategory;
  plateNumber?: string;
  priority?: boolean;
  tone?: "light" | "dark";
}

export function PromptCard({
  prompt,
  plateNumber,
  priority = false,
  tone = "light"
}: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const { isSaved, toggle, hydrated } = useSavedSlugs();
  const saved = hydrated && isSaved(prompt.slug);

  const previewImage =
    prompt.media_type === "video"
      ? prompt.thumbnail_url ||
        prompt.og_image_url ||
        "/demo/cinematic-portrait-motion-poster.jpg"
      : prompt.thumbnail_url || prompt.media_url;

  const shortCategory = prompt.category.name.replace(" Photography", "");
  const primaryTool = prompt.ai_tools[0] || "ChatGPT";
  const isDark = tone === "dark";

  async function handleQuickCopy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt.prompt_content);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = prompt.prompt_content;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt_id: prompt.id, event_type: "copy" })
      }).catch(() => {});
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleBookmark(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggle(prompt.slug);
  }

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[16px] border transition duration-200 hover:-translate-y-1 ${
        isDark
          ? "border-white/15 bg-[#2A2927] text-[#FAF8F5] shadow-[0_14px_32px_rgba(0,0,0,0.35)] hover:border-[#E9A66B]/45"
          : "border-[#E8E3DD] bg-white text-[#202020] shadow-[0_4px_16px_rgba(32,32,32,0.03)] hover:border-[#C65D25]/40 hover:shadow-[0_18px_38px_rgba(32,32,32,0.08)]"
      }`}
    >
      {/* Visual Preview Frame */}
      <div className="relative p-2.5 pb-0">
        <Link
          href={`/prompts/${prompt.slug}`}
          className={`relative block aspect-[4/5] w-full overflow-hidden rounded-[12px] border ${
            isDark
              ? "border-white/10 bg-[#202020]"
              : "border-[#E8E3DD] bg-[#F1ECE5]"
          }`}
        >
          <Image
            src={previewImage}
            alt={`${prompt.title} — ${prompt.category.name} AI prompt preview`}
            fill
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 310px"
            priority={priority}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {/* Subtle bottom gradient for clean badge legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#202020]/55 via-[#202020]/15 to-transparent"
          />

          {/* Top-left media badge */}
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-[6px] bg-[#202020]/85 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FAF8F5] backdrop-blur-[2px]">
            {prompt.media_type === "video" ? (
              <>
                <Play className="h-2.5 w-2.5 fill-[#E9A66B] text-[#E9A66B]" aria-hidden="true" />
                <span>Video</span>
              </>
            ) : (
              <span>Photo</span>
            )}
          </span>

          {/* Bottom-left featured / plate tag */}
          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
            {prompt.is_featured && (
              <span className="rounded-[6px] bg-[#C65D25] px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-white">
                Featured
              </span>
            )}
            {plateNumber && (
              <span className="rounded-[6px] bg-[#202020]/75 px-1.5 py-0.5 font-mono text-[9.5px] text-[#FAF8F5]/90 backdrop-blur-[2px]">
                {plateNumber}
              </span>
            )}
          </div>

          <span className="absolute bottom-2.5 right-2.5 rounded-[6px] bg-[#202020]/75 px-1.5 py-0.5 font-mono text-[9.5px] text-[#FAF8F5]/90 backdrop-blur-[2px]">
            {prompt.aspect_ratio}
          </span>
        </Link>

        {/* Top-right save button (kept outside Link for valid accessible HTML) */}
        <button
          type="button"
          onClick={handleBookmark}
          aria-label={saved ? `Remove ${prompt.title} from saved prompts` : `Save ${prompt.title}`}
          aria-pressed={saved}
          title={saved ? "Saved" : "Save prompt"}
          className={`absolute right-5 top-5 z-10 flex h-8 w-8 items-center justify-center rounded-[8px] border transition ${
            saved
              ? "border-[#C65D25] bg-[#C65D25] text-white shadow-sm"
              : "border-white/25 bg-[#202020]/70 text-[#FAF8F5] backdrop-blur-[2px] hover:bg-[#202020]"
          }`}
        >
          <Bookmark
            className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
            <Link
              href={`/categories/${prompt.category.slug}`}
              className={`truncate font-semibold uppercase tracking-[0.08em] transition ${
                isDark
                  ? "text-[#E9A66B] hover:text-white"
                  : "text-[#A94B1C] hover:text-[#C65D25]"
              }`}
            >
              {shortCategory}
            </Link>
            <span
              className={`shrink-0 rounded-[5px] border px-1.5 py-0.5 text-[10px] ${
                isDark
                  ? "border-white/15 bg-white/[0.04] text-[#FAF8F5]/75"
                  : "border-[#E8E3DD] bg-[#FAF8F5] text-[#716A63]"
              }`}
            >
              {primaryTool}
            </span>
          </div>

          <h3 className="text-[15.5px] font-bold leading-[1.3] tracking-[-0.015em] sm:text-[16px]">
            <Link
              href={`/prompts/${prompt.slug}`}
              className={`line-clamp-2 transition-colors ${
                isDark
                  ? "text-[#FAF8F5] group-hover:text-[#E9A66B]"
                  : "text-[#202020] group-hover:text-[#A94B1C]"
              }`}
            >
              {prompt.title}
            </Link>
          </h3>

          <p
            className={`line-clamp-2 text-[12.5px] leading-[1.55] ${
              isDark ? "text-[#FAF8F5]/70" : "text-[#716A63]"
            }`}
          >
            {prompt.description}
          </p>
        </div>

        {/* Action Bar: One-Tap Copy + Inspect */}
        <div
          className={`flex items-center justify-between gap-2 border-t pt-3 ${
            isDark ? "border-white/10" : "border-[#E8E3DD]"
          }`}
        >
          <button
            type="button"
            onClick={handleQuickCopy}
            aria-live="polite"
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-semibold transition active:scale-[0.98] ${
              copied
                ? "bg-[#2E7D5B] text-white"
                : isDark
                  ? "border border-white/15 bg-white/[0.06] text-[#FAF8F5] hover:border-[#C65D25] hover:bg-[#B24C18]"
                  : "bg-[#F1ECE5] text-[#202020] hover:bg-[#B24C18] hover:text-white"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          <Link
            href={`/prompts/${prompt.slug}`}
            className={`inline-flex min-h-[36px] items-center gap-1 text-[12px] font-bold transition ${
              isDark
                ? "text-[#E9A66B] hover:text-white"
                : "text-[#A94B1C] hover:text-[#202020]"
            }`}
          >
            <span>Inspect</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
