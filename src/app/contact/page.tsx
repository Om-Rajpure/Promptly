import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { getCategories, getSiteSettings } from "@/lib/data";
import { safeHref } from "@/lib/security";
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
            <span className="font-semibold text-[#A94B1C]">Contact</span>
          </nav>

          <header className="space-y-3 border-b border-[#E8E3DD] pb-6">
            <SectionEyebrow label="Requests & Collaborations" />
            <h1 className="font-hero text-[clamp(2rem,4vw,3.15rem)] font-black italic leading-[1.08] tracking-[-0.015em] text-[#202020]">
              Get in <span className="text-[#C65D25]">Touch.</span>
            </h1>
            <p className="max-w-[620px] text-sm leading-relaxed text-[#716A63] sm:text-base">
              Send feedback, collaboration inquiries, or style requests directly to
              the OS7 × Promptly editorial curation team.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ContactForm />
            </div>

            <aside className="space-y-4 lg:col-span-4">
              <div className="editorial-card space-y-3 p-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A94B1C]">
                  Direct Channels
                </p>
                {settings.contact_email ? (
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#202020] hover:text-[#A94B1C]"
                  >
                    <Mail className="h-4 w-4 text-[#C65D25]" aria-hidden="true" />
                    <span>{settings.contact_email}</span>
                  </a>
                ) : (
                  <p className="text-xs leading-relaxed text-[#716A63]">
                    Direct public email is configurable in Admin → Website Settings.
                  </p>
                )}

                <div className="border-t border-[#E8E3DD] pt-3">
                  <a
                    href={safeHref(settings.instagram_url, "https://instagram.com")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#A94B1C] hover:underline"
                  >
                    <span>{settings.instagram_handle} on Instagram</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="editorial-card-warm space-y-2 p-6 text-xs leading-relaxed text-[#716A63]">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#202020]">
                  Prompt Request Tips
                </p>
                <p>
                  Mention your target AI tool (ChatGPT, Gemini, or image-to-video),
                  lighting mood, and aspect ratio so we can craft an accurate prompt
                  for upcoming editions.
                </p>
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
