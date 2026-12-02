import type { Metadata } from "next";
import Link from "next/link";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SavedPromptsClient } from "@/components/SavedPromptsClient";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import {
  getCategories,
  getPublishedPrompts,
  getSiteSettings
} from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Saved Prompts",
  description:
    "Your locally saved AI photography and video prompts on Promptly by OS7.",
  alternates: {
    canonical: `${getSiteUrl()}/saved`
  }
};

export default async function SavedPromptsPage() {
  const [categories, promptsRes, settings] = await Promise.all([
    getCategories(),
    getPublishedPrompts({ limit: 100 }),
    getSiteSettings()
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-[1360px] space-y-8 px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] text-[#716A63]"
          >
            <Link href="/" className="hover:text-[#202020]">
              Home
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#A94B1C]">Saved</span>
          </nav>

          <header className="space-y-2 border-b border-[#E8E3DD] pb-6">
            <SectionEyebrow label="Personal Collection" />
            <h1 className="font-hero text-[clamp(2rem,4vw,3rem)] font-black italic leading-[1.08] tracking-[-0.015em] text-[#202020]">
              Saved <span className="text-[#C65D25]">Prompts.</span>
            </h1>
            <p className="max-w-[600px] text-sm leading-relaxed text-[#716A63] sm:text-base">
              Quickly revisit prompts you&apos;ve bookmarked—stored privately in
              your browser without requiring an account.
            </p>
          </header>

          <SavedPromptsClient allPrompts={promptsRes.items} />
        </div>

        <FinalCtaBanner topFillColor="#FAF8F5" />
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
