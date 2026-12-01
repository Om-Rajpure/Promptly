import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCategories, getSiteSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Promptly by OS7 for collaborations, feedback, or custom AI photography prompt requests.",
  alternates: { canonical: `${getSiteUrl()}/contact` }
};

export default async function ContactPage() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories()
  ]);

  return (
    <div className="min-h-screen bg-[#202020] text-[#F4F4F4]">
      <Navbar instagramUrl={settings.instagram_url} />
      <main className="mx-auto max-w-[780px] space-y-6 px-4 py-10 sm:px-6">
        <div className="space-y-2">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#C65D25]">
            {settings.brand_lockup} · Contact
          </div>
          <h1 className="font-display text-[28px] font-semibold sm:text-[34px]">
            Get in Touch
          </h1>
          <p className="text-[14.5px] leading-relaxed text-[#A5A5A5]">
            Send feedback, collaboration inquiries, or style requests directly
            through the form below.
          </p>
        </div>

        <ContactForm />

        <div className="archival-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs text-[#A5A5A5]">
          <div>
            {settings.contact_email ? (
              <span>Direct email: {settings.contact_email}</span>
            ) : (
              <span>Creator channels configurable in Admin → Website Settings.</span>
            )}
          </div>
          <a
            href={settings.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#C65D25] hover:underline"
          >
            {settings.instagram_handle} on Instagram ↗
          </a>
        </div>
      </main>
      <Footer settings={settings} categories={categories} />
    </div>
  );
}
