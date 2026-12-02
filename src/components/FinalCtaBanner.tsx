import Link from "next/link";
import { ArrowUpRight, MessageSquare } from "lucide-react";
import { TornPaperEdge } from "@/components/ui/TornPaperEdge";

interface FinalCtaBannerProps {
  headline?: string;
  description?: string;
  topFillColor?: string;
}

export function FinalCtaBanner({
  headline = "Looking for a specific visual style?",
  description = "Browse the full prompt library or send a style request to the OS7 × Promptly editorial curation team.",
  topFillColor = "#FAF8F5"
}: FinalCtaBannerProps) {
  return (
    <section
      aria-label="Explore or request prompts"
      className="relative overflow-hidden bg-[#B24C18] text-white"
    >
      <TornPaperEdge
        position="top"
        fillColor={topFillColor}
        className="relative z-20 -mt-px"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(233,166,107,0.28),transparent_55%)]"
      />

      {/* Subtle architectural corner marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-6 top-16 z-10 hidden h-5 w-5 border-l border-t border-white/35 sm:block lg:left-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 right-6 z-10 hidden h-5 w-5 border-b border-r border-white/35 sm:block lg:right-10"
      />

      <div className="relative z-10 mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-8 px-5 pb-14 pt-8 sm:px-8 lg:flex-row lg:items-center lg:px-14 lg:pb-20 lg:pt-12">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
            OS7 × Promptly
          </p>
          <h2 className="mt-2 text-[clamp(1.75rem,3.4vw,2.65rem)] font-extrabold leading-[1.1] tracking-[-0.025em] text-white">
            {headline}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-white/90 sm:text-[17px]">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3.5">
          <Link
            href="/explore"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-[10px] bg-white px-6 py-3 text-sm font-bold text-[#202020] shadow-[0_10px_28px_rgba(32,32,32,0.18)] transition hover:bg-[#FAF8F5] active:scale-[0.98]"
          >
            <span>Explore Full Archive</span>
            <ArrowUpRight className="h-4 w-4 text-[#A94B1C]" aria-hidden="true" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-[10px] border border-white/45 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-[2px] transition hover:bg-white/20 active:scale-[0.98]"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Request a Prompt</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
