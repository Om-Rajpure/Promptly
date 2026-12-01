"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

interface CopyPromptPanelProps {
  promptId: string;
  title: string;
  promptContent: string;
  initialCopies?: number;
  canonicalUrl: string;
}

export function CopyPromptPanel({
  promptId,
  title,
  promptContent,
  initialCopies = 0,
  canonicalUrl
}: CopyPromptPanelProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [copies, setCopies] = useState(initialCopies);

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
      setTimeout(() => setCopied(false), 2400);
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
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className={`flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[2px] px-5 text-[14px] font-semibold transition-colors ${
            copied
              ? "bg-[#3E8E63] text-[#F4F4F4]"
              : "bg-[#C65D25] text-[#F4F4F4] hover:bg-[#D86E34]"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              <span>Prompt Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Copy Prompt</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-4 text-[13px] font-medium text-[#F4F4F4] transition-colors hover:border-[#5C5C5C]"
        >
          <Share2 className="h-4 w-4 text-[#A5A5A5]" />
          <span>{shared ? "Link Copied" : "Share"}</span>
        </button>
      </div>

      {/* Spec Sheet Full Prompt Container */}
      <div className="archival-card has-fold overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#414141] px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#A5A5A5]">
          <span>Spec Sheet // Full Prompt</span>
          <span className="tabular-nums">{copies} copies</span>
        </div>
        <pre className="select-all whitespace-pre-wrap break-words p-4 font-mono text-[13px] leading-[1.7] text-[#F4F4F4] sm:text-[13.5px]">
          {promptContent}
        </pre>
      </div>
    </div>
  );
}
