import Link from "next/link";
import { ArrowUpRight, ExternalLink, Mail } from "lucide-react";
import { PromptlyBrandLockup } from "@/components/brand/PromptlyLogo";
import { safeHref } from "@/lib/security";
import type { Category, SiteSettings } from "@/types/database";

interface FooterProps {
  settings: SiteSettings;
  categories?: Category[];
}

export function Footer({ settings, categories = [] }: FooterProps) {
  return (
    <footer className="bg-[#202020] text-[#FAF8F5]">
      <div className="mx-auto max-w-[1360px] px-5 pb-10 pt-14 sm:px-8 lg:px-14 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: OS7 × Promptly Brand Identity */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="OS7 × Promptly — Home"
              className="inline-block"
            >
              <PromptlyBrandLockup variant="dark" showOs7Prefix />
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              A curated AI photography and image-to-video prompt discovery
              platform developed by OS7. Crafted for creators seeking natural
              lighting, realistic detail, and copy-ready direction.
            </p>

            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E9A66B]">
              {settings.tagline}
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E9A66B]">
                  Part of the OS7 Ecosystem
                </p>
                <a
                  href="https://www.os7.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold text-white/80 transition hover:text-[#E9A66B]"
                >
                  <span>os7.in</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                Designed and engineered by OS7 Technology Studio — building
                thoughtful digital products, software, and AI workflows.
              </p>
            </div>
          </div>

          {/* Column 2: Discover */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
              Discover
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/explore" className="text-white/80 transition hover:text-[#E9A66B]">
                  All Prompts
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?media=photo"
                  className="text-white/80 transition hover:text-[#E9A66B]"
                >
                  Images
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?media=video"
                  className="text-white/80 transition hover:text-[#E9A66B]"
                >
                  Videos
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="text-white/80 transition hover:text-[#E9A66B]"
                >
                  All Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/saved"
                  className="text-white/80 transition hover:text-[#E9A66B]"
                >
                  Saved Prompts
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?sort=most_copied"
                  className="inline-flex items-center gap-1 font-semibold text-[#E9A66B] transition hover:text-white"
                >
                  <span>Most Copied</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
              Prompt Categories
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="inline-flex items-center gap-2 text-white/80 transition hover:text-[#E9A66B]"
                  >
                    <span>{cat.name}</span>
                    {typeof cat.prompt_count === "number" && (
                      <span className="font-mono text-[11px] text-white/45">
                        ({cat.prompt_count})
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Publication & Connect */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
              Publication
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/about" className="transition hover:text-[#E9A66B]">
                  About Promptly
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-[#E9A66B]">
                  Request a Prompt / Contact
                </Link>
              </li>
              <li>
                <a
                  href={safeHref(settings.instagram_url, "https://instagram.com")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#E9A66B] transition hover:text-white"
                >
                  <span>Instagram ({settings.instagram_handle})</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              {settings.contact_email && (
                <li>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="inline-flex items-center gap-2 transition hover:text-[#E9A66B]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#E9A66B]" aria-hidden="true" />
                    <span>{settings.contact_email}</span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href="https://www.os7.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-[#E9A66B]"
                >
                  <span>OS7 Technology Studio</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-7 text-xs text-white/60 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© 2026 OS7 × Promptly · promptly.os7.in</span>
            <Link href="/privacy" className="transition hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms of Use
            </Link>
            <Link href="/om-admin/login" className="transition hover:text-[#E9A66B]">
              Admin CMS
            </Link>
          </div>
          <span className="font-mono text-[11px] text-white/50">
            Crafted by OS7 · Building the Digital Future.
          </span>
        </div>
      </div>
    </footer>
  );
}
