import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { getCategories, getSiteSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Promptly",
  description:
    "Learn about Promptly (OS7 × Promptly), an independent AI photography and video prompt publication.",
  alternates: { canonical: `${getSiteUrl()}/about` }
};

export default async function AboutPage() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories()
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-[1040px] space-y-8 px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] text-[#716A63]"
          >
            <Link href="/" className="hover:text-[#202020]">
              Home
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#A94B1C]">About</span>
          </nav>

          <header className="space-y-3 border-b border-[#E8E3DD] pb-6">
            <SectionEyebrow label="Publication & Studio" />
            <h1 className="font-hero text-[clamp(2rem,4vw,3.15rem)] font-black italic leading-[1.08] tracking-[-0.015em] text-[#202020]">
              About <span className="text-[#C65D25]">Promptly.</span>
            </h1>
            <p className="max-w-[640px] text-sm leading-relaxed text-[#716A63] sm:text-base">
              Built by OS7 Technology Studio as an editorial reference library for
              consistent, realistic AI photography and image-to-video creation.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <article className="editorial-card space-y-5 p-6 sm:p-8 lg:col-span-8">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A94B1C]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Editorial Mission</span>
              </div>

              <p className="whitespace-pre-line text-[15.5px] leading-[1.75] text-[#202020]">
                {settings.about_content}
              </p>

              <ul className="space-y-2.5 border-t border-[#E8E3DD] pt-5 text-sm text-[#716A63]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C65D25]" aria-hidden="true" />
                  <span>Every prompt is paired with an authentic visual preview and clear aspect ratio specs.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C65D25]" aria-hidden="true" />
                  <span>Zero account walls or sign-ups required—browse, bookmark locally, and copy in one tap.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C65D25]" aria-hidden="true" />
                  <span>Designed for ChatGPT, Gemini, and modern image-to-video creative workflows.</span>
                </li>
              </ul>

              <div className="flex flex-wrap items-center gap-3 border-t border-[#E8E3DD] pt-5">
                <Link
                  href="/explore"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#B24C18] px-5 text-sm font-semibold text-white transition hover:bg-[#A94B1C]"
                >
                  <span>Explore Prompt Library</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] px-5 text-sm font-semibold text-[#202020] transition hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
                >
                  <span>Request a Prompt</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>

            <aside className="space-y-4 lg:col-span-4">
              <div className="editorial-card-warm space-y-3 p-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A94B1C]">
                  Developed by OS7
                </p>
                <h2 className="text-lg font-extrabold text-[#202020]">
                  OS7 Technology Studio
                </h2>
                <p className="text-sm leading-relaxed text-[#716A63]">
                  Building thoughtful digital products, creative tools, and AI
                  workflows.
                </p>
                <a
                  href="https://www.os7.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#A94B1C] hover:underline"
                >
                  <span>Visit os7.in</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="editorial-card space-y-3 p-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#716A63]">
                  Quick Links
                </p>
                <ul className="space-y-2 text-sm font-semibold">
                  <li>
                    <Link href="/categories" className="text-[#202020] hover:text-[#A94B1C]">
                      Browse All Categories →
                    </Link>
                  </li>
                  <li>
                    <Link href="/saved" className="text-[#202020] hover:text-[#A94B1C]">
                      Your Saved Prompts →
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className="text-[#716A63] hover:text-[#202020]">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="text-[#716A63] hover:text-[#202020]">
                      Terms of Use
                    </Link>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>

        <FinalCtaBanner topFillColor="#FAF8F5" />
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
