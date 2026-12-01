import Image from "next/image";
import Link from "next/link";
import { CategoryStrip } from "@/components/CategoryStrip";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PromptCard } from "@/components/PromptCard";
import {
  getCategories,
  getPlatformStats,
  getPublishedPrompts,
  getSiteSettings
} from "@/lib/data";

export const revalidate = 60;

export default async function HomePage() {
  const [stats, categories, featuredRes, recentRes, settings] =
    await Promise.all([
      getPlatformStats(),
      getCategories(),
      getPublishedPrompts({ featuredOnly: true, limit: 4 }),
      getPublishedPrompts({ sort: "newest", limit: 8 }),
      getSiteSettings()
    ]);

  const featured =
    featuredRes.items.length > 0 ? featuredRes.items : recentRes.items.slice(0, 4);

  // Showcase distinct plates in Recently Added where possible
  const featuredIds = new Set(featured.map((p) => p.id));
  const recentNonDup = recentRes.items.filter((p) => !featuredIds.has(p.id));
  const recentlyAdded =
    recentNonDup.length >= 4
      ? recentNonDup.slice(0, 4)
      : recentRes.items.slice(0, 4);

  const heroPair = featured.slice(0, 2);
  const instagramThumbs = recentRes.items.slice(0, 6);

  return (
    <div className="min-h-screen bg-[#202020] text-[#F4F4F4]">
      <Navbar instagramUrl={settings.instagram_url} />

      <main>
        {/* Section 2: Hero */}
        <section className="border-b border-[#414141]">
          <div className="mx-auto max-w-[1200px] px-3 py-7 sm:px-5 sm:py-10 lg:px-8 lg:py-14">
            <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
              <div className="space-y-4 lg:col-span-7 lg:space-y-5">
                <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#A5A5A5]">
                  <span className="h-[1px] w-3 bg-[#C65D25]" aria-hidden="true" />
                  <span>VOL. 01 · {settings.tagline}</span>
                </div>

                <h1 className="font-display text-[30px] font-semibold leading-[1.06] tracking-tight text-[#F4F4F4] sm:text-[38px] lg:text-[48px]">
                  Your imagination.
                  <br />
                  <span className="font-serif font-normal italic text-[#C65D25]">
                    One prompt away.
                  </span>
                </h1>

                <p className="max-w-[520px] text-[14px] leading-[1.6] text-[#A5A5A5] sm:text-[16px]">
                  Discover creative AI photo and video prompts. Explore ideas,
                  copy your favourite prompts and transform your visual stories.
                </p>

                <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:gap-3">
                  <Link
                    href="/explore"
                    className="flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[#C65D25] px-6 text-[13.5px] font-semibold tracking-wide text-[#F4F4F4] transition-colors hover:bg-[#D86E34] sm:w-auto"
                  >
                    Explore Prompts
                  </Link>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-5 text-[13.5px] font-medium text-[#F4F4F4] transition-colors hover:border-[#5C5C5C] sm:w-auto"
                  >
                    Follow on Instagram
                  </a>
                </div>
              </div>

              {/* Layered Paper Photo Pair */}
              {heroPair.length > 0 && (
                <div className="lg:col-span-5">
                  <div className="grid grid-cols-2 gap-3">
                    {heroPair.map((item, idx) => (
                      <div
                        key={item.id}
                        className={`sheet-stack ${idx === 1 ? "mt-3 sm:mt-4" : ""}`}
                      >
                        <Link
                          href={`/prompts/${item.slug}`}
                          className="archival-card archival-card-interactive block p-1.5"
                        >
                          <div className="photo-mat relative aspect-[4/5] overflow-hidden">
                            <Image
                              src={item.thumbnail_url || item.media_url}
                              alt={item.title}
                              fill
                              priority
                              sizes="(max-width: 768px) 44vw, 230px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex items-center justify-between px-0.5 pt-1.5 font-mono text-[9.5px] text-[#A5A5A5]">
                            <span>PL. 0{idx + 1}</span>
                            <span className="text-[#C65D25]">{item.aspect_ratio}</span>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 3: Honest Dynamic Statistics */}
        <section
          aria-label="Library statistics"
          className="border-b border-[#414141]"
        >
          <div className="mx-auto max-w-[1200px] px-3 py-5 sm:px-5 lg:px-8">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {[
                { value: stats.total_prompts, label: "Total Prompts" },
                { value: stats.photo_prompts, label: "Photo Prompts" },
                { value: stats.video_prompts, label: "Video Prompts" },
                { value: stats.total_copies, label: "Total Copies" }
              ].map((stat) => (
                <div key={stat.label} className="archival-card px-3.5 py-3">
                  <div className="font-mono text-[20px] font-semibold tabular-nums text-[#F4F4F4]">
                    {stat.value}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#A5A5A5]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Featured / Trending Prompts */}
        <section className="mx-auto max-w-[1200px] space-y-4 px-3 py-8 sm:px-5 lg:px-8 lg:py-10">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-[19px] font-semibold text-[#F4F4F4] sm:text-[22px]">
              Featured Prompts
            </h2>
            <Link
              href="/explore"
              className="flex min-h-[44px] items-center text-xs font-medium text-[#C65D25] hover:underline"
            >
              Explore All →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {featured.map((prompt, index) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                plateNumber={`PL. 0${index + 1}`}
                stacked
              />
            ))}
          </div>
        </section>

        {/* Section 5: Explore Categories */}
        <section
          id="categories"
          className="border-y border-[#414141] bg-[#252525]/60 py-7"
        >
          <div className="mx-auto max-w-[1200px] space-y-3 px-3 sm:px-5 lg:px-8">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[#F4F4F4] sm:text-[21px]">
                Explore Categories
              </h2>
              <span className="font-mono text-[10.5px] uppercase text-[#A5A5A5]">
                {categories.length} topics
              </span>
            </div>
            <CategoryStrip categories={categories} baseHref="/explore" />
          </div>
        </section>

        {/* Section 6: Recently Added */}
        <section className="mx-auto max-w-[1200px] space-y-4 px-3 py-8 sm:px-5 lg:px-8 lg:py-10">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-[19px] font-semibold text-[#F4F4F4] sm:text-[22px]">
              Recently Added
            </h2>
            <span className="font-mono text-[10.5px] uppercase text-[#A5A5A5]">
              Latest Plates
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {recentlyAdded.map((prompt, index) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                plateNumber={`PL. 0${index + 5}`}
              />
            ))}
          </div>
        </section>

        {/* Section 7: How It Works */}
        <section
          id="how-it-works"
          className="border-t border-[#414141] py-8 lg:py-10"
        >
          <div className="mx-auto max-w-[1200px] space-y-5 px-3 sm:px-5 lg:px-8">
            <div className="space-y-1">
              <h2 className="font-display text-[19px] font-semibold text-[#F4F4F4] sm:text-[22px]">
                How it works
              </h2>
              <p className="text-[13px] text-[#A5A5A5]">
                Results depend on the AI model and the photograph you upload.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
              {[
                {
                  num: "01",
                  title: "Explore",
                  desc: "Discover a creative photography or AI video style."
                },
                {
                  num: "02",
                  title: "Copy",
                  desc: "Copy the complete prompt in one tap without missing details."
                },
                {
                  num: "03",
                  title: "Upload",
                  desc: "Open your preferred AI tool and upload your photograph when required."
                },
                {
                  num: "04",
                  title: "Create",
                  desc: "Generate your personalised visual result."
                }
              ].map((step) => (
                <div
                  key={step.num}
                  className="archival-card flex items-start gap-3.5 p-4 lg:flex-col lg:gap-2.5"
                >
                  <span className="shrink-0 border border-[#414141] bg-[#202020] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#C65D25]">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#F4F4F4]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-[1.5] text-[#A5A5A5]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 8: Instagram Showcase (lightweight, zero third-party script) */}
        <section className="border-t border-[#414141] py-8 lg:py-10">
          <div className="mx-auto max-w-[1200px] px-3 sm:px-5 lg:px-8">
            <div className="archival-card space-y-4 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#C65D25]">
                    Instagram Showcase
                  </div>
                  <h2 className="font-display text-[18px] font-semibold text-[#F4F4F4]">
                    {settings.instagram_handle}
                  </h2>
                  <p className="text-xs text-[#A5A5A5]">
                    Selected photography and video frames from the Promptly archive.
                  </p>
                </div>
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center rounded-[2px] border border-[#414141] bg-[#202020] px-4 text-xs font-semibold text-[#F4F4F4] transition-colors hover:border-[#C65D25]"
                >
                  Follow on Instagram ↗
                </a>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
                {instagramThumbs.map((item) => (
                  <Link
                    key={item.id}
                    href={`/prompts/${item.slug}`}
                    className="photo-mat relative aspect-[4/5] overflow-hidden"
                  >
                    <Image
                      src={item.thumbnail_url || item.media_url}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 30vw, 175px"
                      className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 9: FAQ */}
        <section className="border-t border-[#414141] py-8 lg:py-10">
          <div className="mx-auto max-w-[1200px] space-y-4 px-3 sm:px-5 lg:px-8">
            <h2 className="font-display text-[19px] font-semibold text-[#F4F4F4] sm:text-[22px]">
              Frequently Asked Questions
            </h2>
            <FaqAccordion />
          </div>
        </section>
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
