"use client";

import { useState } from "react";
import { Bookmark, Check, Copy, Share2 } from "lucide-react";
import { useSavedSlugs } from "@/lib/saved-prompts";

interface CopyPromptPanelProps {
  promptId: string;
  slug: string;
  title: string;
  promptContent: string;
  initialCopies?: number;
  canonicalUrl: string;
}

export function CopyPromptPanel({
  promptId,
  slug,
  title,
  promptContent,
  initialCopies = 0,
  canonicalUrl
}: CopyPromptPanelProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [copies, setCopies] = useState(initialCopies);
  const { isSaved, toggle, hydrated } = useSavedSlugs();
  const saved = hydrated && isSaved(slug);

  const wordCount = promptContent.trim().split(/\s+/).filter(Boolean).length;
  const charCount = promptContent.length;

  async function trackEvent(eventType: "copy" | "share") {
    try {
      await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt_id: promptId, event_type: eventType })
      });
    } catch {
      // Analytics never block copy UX
    }
  }

  async function handleCopy() {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(promptContent);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = promptContent;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      setCopies((c) => c + 1);
      void trackEvent("copy");
      setTimeout(() => setCopied(false), 2600);
    }
  }

  async function handleShare() {
    void trackEvent("share");
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Check out this AI prompt on Promptly: ${title}`,
          url: canonicalUrl
        });
        return;
      } catch {
        // Fallback to URL copy
      }
    }
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="space-y-4">
      {/* Primary Action Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className={`flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-[10px] px-6 text-[14.5px] font-bold transition active:scale-[0.98] ${
            copied
              ? "bg-[#2E7D5B] text-white shadow-[0_8px_20px_rgba(46,125,91,0.24)]"
              : "bg-[#B24C18] text-white shadow-[0_10px_24px_rgba(198,93,37,0.26)] hover:bg-[#A94B1C]"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Prompt Copied to Clipboard</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy Complete Prompt</span>
            </>
          )}
        </button>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => toggle(slug)}
            aria-pressed={saved}
            className={`flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-[10px] border px-4 text-[13.5px] font-semibold transition sm:flex-initial ${
              saved
                ? "border-[#C65D25] bg-[#C65D25]/10 text-[#A94B1C]"
                : "border-[#E8E3DD] bg-white text-[#202020] hover:border-[#C65D25]/45"
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
            <span>{saved ? "Saved" : "Save"}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-[10px] border border-[#E8E3DD] bg-white px-4 text-[13.5px] font-semibold text-[#202020] transition hover:border-[#C65D25]/45 sm:flex-initial"
          >
            <Share2 className="h-4 w-4 text-[#716A63]" aria-hidden="true" />
            <span>{shared ? "Link Copied" : "Share"}</span>
          </button>
        </div>
      </div>

      {/* Spec Sheet Full Prompt Container */}
      <div className="overflow-hidden rounded-[16px] border border-[#E8E3DD] bg-white shadow-[0_8px_26px_rgba(32,32,32,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E3DD] bg-[#F1ECE5] px-4 py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#716A63]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#C65D25]" aria-hidden="true" />
            <span className="font-semibold text-[#202020]">
              Prompt Specification
            </span>
          </div>
          <div className="flex items-center gap-3 tabular-nums">
            <span>{wordCount} words</span>
            <span aria-hidden="true">·</span>
            <span>{charCount} chars</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#A94B1C]">{copies} copies</span>
          </div>
        </div>

        <div className="bg-[#FAF8F5]/60 p-4 sm:p-5">
          <pre className="select-all whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.75] text-[#202020] sm:text-[13.5px]">
            {promptContent}
          </pre>
        </div>
      </div>
    </div>
  );
}
