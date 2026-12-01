import Link from "next/link";
import type { Category, SiteSettings } from "@/types/database";

interface FooterProps {
  settings: SiteSettings;
  categories?: Category[];
}

export function Footer({ settings, categories = [] }: FooterProps) {
  return (
    <footer className="mt-12 border-t border-[#414141] bg-[#202020] py-10">
      <div className="mx-auto max-w-[1200px] space-y-8 px-4 sm:px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-2.5 md:col-span-5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold tracking-[0.09em] text-[#C65D25]">
                OS7
              </span>
              <span className="text-xs text-[#A5A5A5]">×</span>
              <span className="font-display text-base font-semibold text-[#F4F4F4]">
                promptly
              </span>
            </div>
            <p className="max-w-[340px] text-[13px] leading-relaxed text-[#A5A5A5]">
              {settings.tagline}. An independent AI photography and video prompt
              publication by OS7.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-[13px] sm:grid-cols-3 md:col-span-7">
            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#A5A5A5]">
                Explore
              </div>
              <ul className="space-y-1.5 text-[#A5A5A5]">
                <li>
                  <Link href="/explore" className="hover:text-[#F4F4F4]">
                    All Prompts
                  </Link>
                </li>
                <li>
                  <Link
                    href="/explore?media=photo"
                    className="hover:text-[#F4F4F4]"
                  >
                    Photo Prompts
                  </Link>
                </li>
                <li>
                  <Link
                    href="/explore?media=video"
                    className="hover:text-[#F4F4F4]"
                  >
                    AI Video Prompts
                  </Link>
                </li>
                <li>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#C65D25] hover:underline"
                  >
                    Instagram ↗
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#A5A5A5]">
                Categories
              </div>
              <ul className="space-y-1.5 text-[#A5A5A5]">
                {categories.slice(0, 5).map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/categories/${cat.slug}`}
                      className="hover:text-[#F4F4F4]"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#A5A5A5]">
                Publication
              </div>
              <ul className="space-y-1.5 text-[#A5A5A5]">
                <li>
                  <Link href="/about" className="hover:text-[#F4F4F4]">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#F4F4F4]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-[#F4F4F4]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#F4F4F4]">
                    Terms of Use
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#414141]/70 pt-5 font-mono text-[11px] text-[#A5A5A5]">
          <span>© 2026 {settings.brand_lockup} · promptly.os7.in</span>
          <span>All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
