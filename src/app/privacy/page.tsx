import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCategories, getSiteSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Promptly (OS7 × promptly).",
  alternates: { canonical: `${getSiteUrl()}/privacy` }
};

export default async function PrivacyPage() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories()
  ]);

  return (
    <div className="min-h-screen bg-[#202020] text-[#F4F4F4]">
      <Navbar instagramUrl={settings.instagram_url} />
      <main className="mx-auto max-w-[820px] space-y-6 px-4 py-10 sm:px-6">
        <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#C65D25]">
          Legal · Privacy Policy
        </div>
        <h1 className="font-display text-[28px] font-semibold sm:text-[34px]">
          Privacy Policy
        </h1>
        <div className="archival-card space-y-4 p-5 sm:p-7">
          <p className="whitespace-pre-line text-[14.5px] leading-[1.7] text-[#A5A5A5]">
            {settings.privacy_content}
          </p>
        </div>
      </main>
      <Footer settings={settings} categories={categories} />
    </div>
  );
}
