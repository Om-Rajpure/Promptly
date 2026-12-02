import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Film,
  Image as ImageIcon,
  Layers,
  Sparkles,
  Upload,
  Wand2
} from "lucide-react";
import { CategoryStrip } from "@/components/CategoryStrip";
import { FaqAccordion } from "@/components/FaqAccordion";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Footer } from "@/components/Footer";
import { HeroSearchForm } from "@/components/HeroSearchForm";
import { Navbar } from "@/components/Navbar";
import { PromptCard } from "@/components/PromptCard";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { TornPaperEdge } from "@/components/ui/TornPaperEdge";
import {
  CURATED_COLLECTIONS,
  getCategories,
  getPlatformStats,
  getPublishedPrompts,
  getSiteSettings
} from "@/lib/data";

export const revalidate = 60;

export default async function HomePage() {
  const [stats, categories, featuredRes, recentRes, popularRes, settings] =
    await Promise.all([
      getPlatformStats(),
      getCategories(),
      getPublishedPrompts({ featuredOnly: true, limit: 4 }),
      getPublishedPrompts({ sort: "newest", limit: 8 }),
      getPublishedPrompts({ sort: "most_copied", limit: 4 }),
      getSiteSettings()
    ]);

  const featured =
    featuredRes.items.length > 0 ? featuredRes.items : recentRes.items.slice(0, 4);

  const featuredIds = new Set(featured.map((p) => p.id));
  const recentNonDup = recentRes.items.filter((p) => !featuredIds.has(p.id));
  const recentlyAdded =
    recentNonDup.length >= 4
      ? recentNonDup.slice(0, 4)
      : recentRes.items.slice(0, 4);

  const popularPrompts =
    popularRes.items.length > 0 ? popularRes.items.slice(0, 4) : featured;

  const heroLead = featured[0] ?? recentRes.items[0];
  const heroSecondary = featured[1] ?? recentRes.items[1];
  const showcaseThumbs = recentRes.items.slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main id="main-content" className="flex-1">
        {/* 1. Editorial Hero */}
        <section
          aria-label="Promptly Introduction"
          className="os7-paper-grain relative overflow-hidden border-b border-[#E8E3DD] pb-12 pt-8 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-14"
        >
          {/* Subtle Architectural Ivory Fold Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <svg
              viewBox="0 0 1440 720"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="promptly-fold-a" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FAF8F5" stopOpacity="0" />
                  <stop offset="55%" stopColor="#F1ECE5" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#EAE1D3" stopOpacity="0.92" />
                </linearGradient>
                <linearGradient id="promptly-amber" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E9A66B" stopOpacity="0" />
                  <stop offset="100%" stopColor="#C65D25" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              <path
                d="M1440,0 L820,0 L590,230 L470,400 L720,620 L1440,680 Z"
                fill="url(#promptly-fold-a)"
              />
              <path
                d="M1440,140 L1020,210 L810,390 L1050,535 L1440,580 Z"
                fill="url(#promptly-amber)"
              />
            </svg>
          </div>

          <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Narrative + Search */}
              <div className="space-y-6 lg:col-span-7">
                <SectionEyebrow label={`OS7 × Promptly · ${settings.tagline}`} />

                <h1 className="font-hero text-[clamp(2.45rem,5vw,4.35rem)] font-black italic leading-[1.06] tracking-[-0.015em] text-[#202020]">
                  Curated visual prompts,{" "}
                  <span className="text-[#C65D25]">ready to create.</span>
                </h1>

                <p className="max-w-[540px] text-[15.5px] leading-[1.65] text-[#716A63] sm:text-[17px]">
                  Discover tested AI photography and image-to-video prompts
                  crafted for ChatGPT and Gemini. Search aesthetics, inspect real
                  visual references, and copy complete specifications in one tap.
                </p>

                {/* Prominent Hero Search + Popular Chips */}
                <div className="max-w-[600px]">
                  <HeroSearchForm />
                </div>

                {/* Primary Actions */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    href="/explore"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[10px] bg-[#B24C18] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(198,93,37,0.26)] transition hover:bg-[#A94B1C] active:scale-[0.98]"
                  >
                    <span>Explore All Prompts</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/categories"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[10px] border border-[#E8E3DD] bg-white px-5 py-3 text-sm font-semibold text-[#202020] transition hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
                  >
                    <span>Browse Categories</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                {/* Honest Library Key Facts */}
                <dl className="grid max-w-[560px] grid-cols-2 gap-4 border-t border-[#E8E3DD] pt-6 sm:grid-cols-4">
                  <div className="flex flex-col">
                    <dt className="mt-1 text-xs text-[#716A63]">Published Prompts</dt>
                    <dd className="order-first font-mono text-2xl font-bold tabular-nums text-[#202020]">
                      {stats.total_prompts}
                    </dd>
                  </div>
                  <div className="flex flex-col border-l border-[#E8E3DD] pl-4">
                    <dt className="mt-1 text-xs text-[#716A63]">Photo Styles</dt>
                    <dd className="order-first font-mono text-2xl font-bold tabular-nums text-[#202020]">
                      {stats.photo_prompts}
                    </dd>
                  </div>
                  <div className="flex flex-col border-[#E8E3DD] sm:border-l sm:pl-4">
                    <dt className="mt-1 text-xs text-[#716A63]">AI Video</dt>
                    <dd className="order-first font-mono text-2xl font-bold tabular-nums text-[#202020]">
                      {stats.video_prompts}
                    </dd>
                  </div>
                  <div className="flex flex-col border-l border-[#E8E3DD] pl-4">
                    <dt className="mt-1 text-xs text-[#716A63]">Categories</dt>
                    <dd className="order-first font-mono text-2xl font-bold tabular-nums text-[#C65D25]">
                      {categories.length}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right Art-Directed Specimen Composition */}
              {heroLead && (
                <div className="lg:col-span-5">
                  <div className="relative mx-auto max-w-[460px] lg:max-w-none">
                    <div className="grid grid-cols-12 items-end gap-3.5">
                      {/* Primary Specimen Card */}
                      <Link
                        href={`/prompts/${heroLead.slug}`}
                        className="editorial-card editorial-card-interactive group col-span-7 overflow-hidden p-2.5"
                      >
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[12px] border border-[#E8E3DD] bg-[#F1ECE5]">
                          <Image
                            src={heroLead.thumbnail_url || heroLead.media_url}
                            alt={`${heroLead.title} — Featured prompt visual`}
                            fill
                            priority
                            sizes="(max-width: 1024px) 52vw, 280px"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <span className="absolute left-2.5 top-2.5 rounded-[6px] bg-[#202020]/85 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                            {heroLead.media_type}
                          </span>
                        </div>
                        <div className="space-y-1 px-1 pb-1 pt-2.5">
                          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#A94B1C]">
                            <span className="truncate">{heroLead.category.name}</span>
                            <span>{heroLead.aspect_ratio}</span>
                          </div>
                          <p className="line-clamp-1 text-sm font-bold text-[#202020] group-hover:text-[#A94B1C]">
                            {heroLead.title}
                          </p>
                        </div>
                      </Link>

                      {/* Secondary Specimen + Spec Snippet */}
                      <div className="col-span-5 space-y-3.5 pb-4">
                        {heroSecondary && (
                          <Link
                            href={`/prompts/${heroSecondary.slug}`}
                            className="editorial-card editorial-card-interactive group block overflow-hidden p-2"
                          >
                            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px] border border-[#E8E3DD] bg-[#F1ECE5]">
                              <Image
                                src={
                                  heroSecondary.thumbnail_url ||
                                  heroSecondary.media_url
                                }
                                alt={`${heroSecondary.title} — Prompt preview`}
                                fill
                                priority
                                sizes="(max-width: 1024px) 38vw, 190px"
                                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </div>
                            <div className="px-1 pt-2">
                              <p className="line-clamp-1 text-xs font-bold text-[#202020] group-hover:text-[#A94B1C]">
                                {heroSecondary.title}
                              </p>
                              <p className="font-mono text-[10px] text-[#716A63]">
                                {heroSecondary.ai_tools[0] || "ChatGPT"}
                              </p>
                            </div>
                          </Link>
                        )}

                        <div className="rounded-[16px] border border-[#E8E3DD] bg-[#202020] p-3.5 text-[#FAF8F5] shadow-[0_12px_28px_rgba(32,32,32,0.16)]">
                          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#E9A66B]">
                            <span>&lt;/&gt; Prompt Ready</span>
                            <span>1-Tap Copy</span>
                          </div>
                          <p className="mt-1.5 line-clamp-2 font-mono text-[11px] leading-relaxed text-white/80">
                            &ldquo;{heroLead.prompt_content.slice(0, 78)}...&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 2. Major Categories (Images & Videos) + Style Strip */}
        <section
          id="categories"
          aria-label="Major categories"
          className="border-b border-[#E8E3DD] bg-[#F1ECE5]/70 py-8"
        >
          <div className="mx-auto max-w-[1360px] space-y-5 px-5 sm:px-8 lg:px-14">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A94B1C]">
                  Major Categories
                </span>
                <span className="font-mono text-[11px] text-[#716A63]">
                  (Images · Videos)
                </span>
              </div>
              <Link
                href="/categories"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#A94B1C] hover:text-[#C65D25]"
              >
                <span>View All Categories</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link
                href="/explore?media=photo"
                className="editorial-card editorial-card-interactive group flex items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C65D25]/10 text-[#A94B1C]">
                    <ImageIcon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-[#202020] group-hover:text-[#A94B1C]">
                      Images
                    </h2>
                    <p className="text-xs leading-relaxed text-[#716A63]">
                      Portraits, fashion, street editorial, travel &amp; lifestyle photography
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block font-mono text-lg font-bold tabular-nums text-[#202020]">
                    {stats.photo_prompts}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#A94B1C]">
                    <span>Browse</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>

              <Link
                href="/explore?media=video"
                className="editorial-card editorial-card-interactive group flex items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#202020] text-[#E9A66B]">
                    <Film className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-[#202020] group-hover:text-[#A94B1C]">
                      Videos
                    </h2>
                    <p className="text-xs leading-relaxed text-[#716A63]">
                      Image-to-video motion prompts crafted for natural 9:16 clips
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block font-mono text-lg font-bold tabular-nums text-[#202020]">
                    {stats.video_prompts}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#A94B1C]">
                    <span>Browse</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>

            <div className="space-y-2 border-t border-[#E8E3DD] pt-4">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#716A63]">
                Style Sub-Categories ({categories.length})
              </span>
              <CategoryStrip categories={categories} baseHref="/explore" />
            </div>
          </div>
        </section>

        {/* 3. Featured Prompts */}
        <section className="bg-[#FAF8F5] py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1360px] space-y-8 px-5 sm:px-8 lg:px-14">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <SectionEyebrow label="Editor&apos;s Selection" />
                <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.45rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#202020]">
                  Featured prompts with proven visual consistency.
                </h2>
              </div>
              <Link
                href="/explore"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-[#A94B1C] transition hover:text-[#C65D25]"
              >
                <span>Explore Full Library</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((prompt, index) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  plateNumber={`PL. 0${index + 1}`}
                  priority={index < 2}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4. Dark Charcoal Band: Curated Collections + Popular Prompts */}
        <section
          id="collections"
          aria-labelledby="collections-heading"
          className="os7-charcoal-grain relative overflow-hidden text-[#FAF8F5]"
        >
          <TornPaperEdge
            position="top"
            fillColor="#FAF8F5"
            className="relative z-10 -mt-px"
          />

          <div className="mx-auto max-w-[1360px] space-y-12 px-5 py-12 sm:px-8 lg:px-14 lg:py-16">
            {/* Collections Header */}
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <SectionEyebrow label="Curated Collections" tone="dark" />
                <h2
                  id="collections-heading"
                  className="mt-3 text-[clamp(1.75rem,3.2vw,2.55rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-white"
                >
                  Focused themes for portraits, street editorial, and AI motion.
                </h2>
              </div>
              <Link
                href="/explore?sort=most_copied"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#C65D25] hover:bg-[#B24C18]"
              >
                <span>Most Copied Prompts</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* 4 Curated Collection Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CURATED_COLLECTIONS.map((col) => {
                const href = col.mediaType
                  ? `/explore?media=${col.mediaType}`
                  : `/categories/${col.categorySlugs[0]}`;
                const matchingCategories = categories.filter((c) =>
                  col.categorySlugs.includes(c.slug)
                );
                const countSum = matchingCategories.reduce(
                  (acc, c) => acc + (c.prompt_count ?? 0),
                  0
                );

                return (
                  <Link
                    key={col.id}
                    href={href}
                    className="group flex flex-col justify-between rounded-[16px] border border-white/15 bg-[#2A2927] p-5 transition duration-200 hover:-translate-y-1 hover:border-[#E9A66B]/50"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#E9A66B]">
                        <span>{col.eyebrow}</span>
                        <Layers className="h-4 w-4 text-[#E9A66B]" aria-hidden="true" />
                      </div>
                      <h3 className="mt-3 text-lg font-bold leading-snug text-white group-hover:text-[#E9A66B]">
                        {col.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-white/70">
                        {col.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px]">
                      <span className="text-white/60">
                        {countSum} {countSum === 1 ? "prompt" : "prompts"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#E9A66B]">
                        <span>Open</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Popular / Most Copied Prompts inside Dark Band */}
            <div className="space-y-6 border-t border-white/10 pt-10">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E9A66B]">
                    Community Favourites
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
                    Popular Prompts
                  </h3>
                </div>
                <Link
                  href="/explore?sort=most_popular"
                  className="text-xs font-semibold text-[#E9A66B] hover:underline"
                >
                  View Leaderboard →
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {popularPrompts.map((prompt, index) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    plateNumber={`POP. 0${index + 1}`}
                    tone="dark"
                  />
                ))}
              </div>
            </div>
          </div>

          <TornPaperEdge
            position="bottom"
            fillColor="#FAF8F5"
            className="relative z-10 -mb-px"
          />
        </section>

        {/* 5. Recently Added Prompts */}
        <section className="bg-[#FAF8F5] py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1360px] space-y-8 px-5 sm:px-8 lg:px-14">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <SectionEyebrow label="Latest Additions" />
                <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.45rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#202020]">
                  Recently added to the library.
                </h2>
              </div>
              <Link
                href="/explore?sort=newest"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#A94B1C] transition hover:text-[#C65D25]"
              >
                <span>See All New Prompts</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recentlyAdded.map((prompt, index) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  plateNumber={`NEW. 0${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 6. How It Works (OS7 4-Step Editorial Process) */}
        <section
          id="how-it-works"
          aria-labelledby="how-heading"
          className="border-y border-[#E8E3DD] bg-[#F1ECE5]/60 py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-4">
                <SectionEyebrow label="Workflow" />
                <h2
                  id="how-heading"
                  className="mt-3 text-[clamp(1.75rem,3vw,2.35rem)] font-extrabold leading-[1.14] tracking-[-0.025em] text-[#202020]"
                >
                  From visual inspiration to generated result in four steps.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#716A63]">
                  Every prompt includes clear tool compatibility and instructions.
                  Results depend on your chosen AI model and uploaded photograph.
                </p>
              </div>

              <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
                {[
                  {
                    step: "01",
                    title: "Discover",
                    desc: "Search or filter curated photography and AI video styles.",
                    icon: Sparkles
                  },
                  {
                    step: "02",
                    title: "Copy",
                    desc: "Copy the complete prompt specification in one tap.",
                    icon: Copy
                  },
                  {
                    step: "03",
                    title: "Upload",
                    desc: "Open ChatGPT or Gemini and attach your reference image.",
                    icon: Upload
                  },
                  {
                    step: "04",
                    title: "Create",
                    desc: "Paste the prompt and generate your personalized visual.",
                    icon: Wand2,
                    isFinal: true
                  }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.step}
                      className="rounded-[16px] border border-[#E8E3DD] bg-white p-5 shadow-[0_4px_16px_rgba(32,32,32,0.03)] transition hover:-translate-y-0.5"
                    >
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                          item.isFinal
                            ? "bg-[#B24C18] text-white shadow-[0_10px_22px_rgba(198,93,37,0.28)]"
                            : "border border-[#E9A66B]/40 bg-[#F6E8D9] text-[#A94B1C]"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A94B1C]">
                        Step {item.step}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[#202020]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#716A63]">
                        {item.desc}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* 7. Instagram Archive & Frequently Asked Questions */}
        <section className="bg-[#FAF8F5] py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1360px] space-y-14 px-5 sm:px-8 lg:px-14">
            {/* Visual Strip */}
            <div className="rounded-[20px] border border-[#E8E3DD] bg-white p-5 shadow-[0_6px_24px_rgba(32,32,32,0.04)] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <SectionEyebrow label="Visual Feed" />
                  <h2 className="mt-2 text-xl font-extrabold text-[#202020] sm:text-2xl">
                    Follow {settings.instagram_handle} for daily prompt drops
                  </h2>
                  <p className="text-sm text-[#716A63]">
                    Preview frames directly from the Promptly archive—tap any tile
                    to open its prompt.
                  </p>
                </div>
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] px-4 py-2.5 text-sm font-semibold text-[#202020] transition hover:border-[#C65D25] hover:text-[#A94B1C]"
                >
                  <span>Follow on Instagram</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3.5">
                {showcaseThumbs.map((item) => (
                  <Link
                    key={item.id}
                    href={`/prompts/${item.slug}`}
                    className="group relative aspect-[4/5] overflow-hidden rounded-[12px] border border-[#E8E3DD] bg-[#F1ECE5]"
                  >
                    <Image
                      src={item.thumbnail_url || item.media_url}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 30vw, 200px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </Link>
                ))}
              </div>
            </div>

            {/* FAQs */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-4">
                <SectionEyebrow label="Common Questions" />
                <h2 className="text-[clamp(1.65rem,2.8vw,2.2rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#202020]">
                  Everything you need to get clean results.
                </h2>
                <ul className="space-y-2 pt-2 text-sm text-[#716A63]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C65D25]" aria-hidden="true" />
                    <span>Zero sign-up required to copy prompts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C65D25]" aria-hidden="true" />
                    <span>Tested for ChatGPT &amp; Gemini</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C65D25]" aria-hidden="true" />
                    <span>Save favourites locally anytime</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-8">
                <FaqAccordion />
              </div>
            </div>
          </div>
        </section>

        <FinalCtaBanner topFillColor="#FAF8F5" />
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
