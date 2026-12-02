import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { getCategories, getSiteSettings } from "@/lib/data";

export default async function NotFoundPage() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories()
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-5 py-16 sm:px-8"
      >
        <div className="editorial-card max-w-[560px] space-y-5 p-8 text-center sm:p-10">
          <div className="flex justify-center">
            <SectionEyebrow label="404 · Page Not Found" />
          </div>
          <h1 className="font-hero text-[clamp(2rem,4vw,2.75rem)] font-black italic leading-[1.08] text-[#202020]">
            That prompt frame isn&apos;t <span className="text-[#C65D25]">here.</span>
          </h1>
          <p className="text-sm leading-relaxed text-[#716A63] sm:text-base">
            The link may have moved or been archived. Jump back to the prompt
            library or browse curated categories below.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/explore"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-[10px] bg-[#B24C18] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(198,93,37,0.22)] transition hover:bg-[#A94B1C]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Explore Prompts</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] px-5 text-sm font-semibold text-[#202020] transition hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
            >
              <span>All Categories</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
