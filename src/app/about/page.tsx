import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCategories, getSiteSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Promptly",
  description:
    "Learn about Promptly (OS7 × promptly), an independent AI photography and video prompt publication.",
  alternates: { canonical: `${getSiteUrl()}/about` }
};

export default async function AboutPage() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories()
  ]);

  return (
    <div className="min-h-screen bg-[#202020] text-[#F4F4F4]">
      <Navbar instagramUrl={settings.instagram_url} />
      <main className="mx-auto max-w-[820px] space-y-6 px-4 py-10 sm:px-6">
        <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#C65D25]">
          {settings.brand_lockup} · About
        </div>
        <h1 className="font-display text-[28px] font-semibold leading-tight sm:text-[36px]">
          About Promptly
        </h1>
        <div className="archival-card space-y-4 p-5 sm:p-7">
          <p className="whitespace-pre-line text-[15px] leading-[1.7] text-[#A5A5A5]">
            {settings.about_content}
          </p>
          <div className="border-t border-[#414141] pt-4 text-[13.5px] text-[#A5A5A5]">
            Looking for a specific visual style?{" "}
            <Link href="/explore" className="text-[#C65D25] hover:underline">
              Explore the full library
            </Link>{" "}
            or{" "}
            <Link href="/contact" className="text-[#C65D25] hover:underline">
              send a prompt request
            </Link>
            .
          </div>
        </div>
      </main>
      <Footer settings={settings} categories={categories} />
    </div>
  );
}
