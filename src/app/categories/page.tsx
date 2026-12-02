import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Film, Image as ImageIcon } from "lucide-react";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import {
  getCategories,
  getPlatformStats,
  getSiteSettings
} from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Prompt Categories",
  description:
    "Browse Images and Videos major categories alongside curated AI photography and video style sub-categories on Promptly by OS7.",
  alternates: {
    canonical: `${getSiteUrl()}/categories`
  }
};

export default async function CategoriesIndexPage() {
  const [categories, stats, settings] = await Promise.all([
    getCategories(),
    getPlatformStats(),
    getSiteSettings()
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-[1360px] space-y-10 px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] text-[#716A63]"
          >
            <Link href="/" className="hover:text-[#202020]">
              Home
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#A94B1C]">Categories</span>
          </nav>

          <header className="space-y-3 border-b border-[#E8E3DD] pb-6">
            <SectionEyebrow label="Images &amp; Videos" />
            <h1 className="font-hero text-[clamp(2rem,4vw,3.15rem)] font-black italic leading-[1.08] tracking-[-0.015em] text-[#202020]">
              Prompt <span className="text-[#C65D25]">Categories.</span>
            </h1>
            <p className="max-w-[640px] text-sm leading-relaxed text-[#716A63] sm:text-base">
              Start with the two major categories—<strong>Images</strong> and{" "}
              <strong>Videos</strong>—or jump straight into a specific creative
              style below.
            </p>
          </header>

          {/* Major Categories */}
          <section aria-label="Major Categories" className="space-y-4">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A94B1C]">
              Major Categories
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Link
                href="/explore?media=photo"
                className="editorial-card editorial-card-interactive group flex flex-col justify-between gap-4 p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C65D25]/10 text-[#A94B1C]">
                      <ImageIcon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold tracking-tight text-[#202020] group-hover:text-[#A94B1C]">
                        Images
                      </h3>
                      <p className="font-mono text-xs text-[#716A63]">
                        AI Photography &amp; Portraits
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-[#E8E3DD] bg-[#FAF8F5] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#202020]">
                    {stats.photo_prompts} prompts
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#716A63]">
                  Copy-ready photography prompts for ChatGPT and Gemini—covering
                  editorial portraits, fashion, night street scenes, travel, and
                  minimal lifestyle aesthetics.
                </p>
                <div className="flex items-center justify-between border-t border-[#E8E3DD] pt-3 font-mono text-xs font-semibold text-[#A94B1C]">
                  <span>Browse Image Prompts</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </Link>

              <Link
                href="/explore?media=video"
                className="editorial-card editorial-card-interactive group flex flex-col justify-between gap-4 p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#202020] text-[#E9A66B]">
                      <Film className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold tracking-tight text-[#202020] group-hover:text-[#A94B1C]">
                        Videos
                      </h3>
                      <p className="font-mono text-xs text-[#716A63]">
                        Image-to-Video Motion
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-[#E8E3DD] bg-[#FAF8F5] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#202020]">
                    {stats.video_prompts} prompts
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#716A63]">
                  Controlled 9:16 image-to-video animation prompts engineered for
                  subtle camera push-ins, natural facial expressions, rain, and
                  ambient environmental motion.
                </p>
                <div className="flex items-center justify-between border-t border-[#E8E3DD] pt-3 font-mono text-xs font-semibold text-[#A94B1C]">
                  <span>Browse Video Prompts</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </Link>
            </div>
          </section>

          {/* Style Sub-Categories */}
          <section aria-label="Style Categories" className="space-y-4">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#716A63]">
              Style Sub-Categories ({categories.length})
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat, idx) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="editorial-card editorial-card-interactive group flex flex-col overflow-hidden p-3"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-[#E8E3DD] bg-[#F1ECE5]">
                    {cat.thumbnail_url ? (
                      <Image
                        src={cat.thumbnail_url}
                        alt={`${cat.name} category visual preview`}
                        fill
                        sizes="(max-width: 768px) 94vw, 400px"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : null}
                    <span className="absolute left-3 top-3 rounded-[6px] bg-[#202020]/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-3 pt-4">
                    <div>
                      <h3 className="text-lg font-extrabold tracking-tight text-[#202020] group-hover:text-[#A94B1C]">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#716A63]">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-[#E8E3DD] pt-3 font-mono text-xs">
                      <span className="text-[#716A63]">
                        {typeof cat.prompt_count === "number"
                          ? `${cat.prompt_count} ${cat.prompt_count === 1 ? "prompt" : "prompts"}`
                          : "Explore"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#A94B1C]">
                        <span>Browse</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <FinalCtaBanner topFillColor="#FAF8F5" />
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
