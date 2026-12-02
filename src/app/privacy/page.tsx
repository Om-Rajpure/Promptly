import type { Metadata } from "next";
import Link from "next/link";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { getCategories, getSiteSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Promptly (OS7 × Promptly).",
  alternates: { canonical: `${getSiteUrl()}/privacy` }
};

export default async function PrivacyPage() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories()
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-[900px] space-y-8 px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] text-[#716A63]"
          >
            <Link href="/" className="hover:text-[#202020]">
              Home
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#A94B1C]">Privacy Policy</span>
          </nav>

          <header className="space-y-3 border-b border-[#E8E3DD] pb-6">
            <SectionEyebrow label="Legal" />
            <h1 className="font-hero text-[clamp(2rem,4vw,3rem)] font-black italic leading-[1.08] tracking-[-0.015em] text-[#202020]">
              Privacy <span className="text-[#C65D25]">Policy.</span>
            </h1>
          </header>

          <article className="editorial-card space-y-5 p-6 sm:p-8">
            <p className="whitespace-pre-line text-[15px] leading-[1.75] text-[#202020]">
              {settings.privacy_content}
            </p>
            <div className="flex flex-wrap items-center gap-4 border-t border-[#E8E3DD] pt-4 text-xs font-semibold text-[#716A63]">
              <Link href="/terms" className="text-[#A94B1C] hover:underline">
                Read Terms of Use →
              </Link>
              <Link href="/contact" className="hover:text-[#202020]">
                Contact Us
              </Link>
            </div>
          </article>
        </div>

        <FinalCtaBanner topFillColor="#FAF8F5" />
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
