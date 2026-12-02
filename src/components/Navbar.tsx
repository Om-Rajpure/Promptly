"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  Film,
  Image as ImageIcon,
  Lock,
  Menu,
  Search,
  Sparkles,
  TrendingUp,
  X
} from "lucide-react";
import { PromptlyBrandLockup } from "@/components/brand/PromptlyLogo";
import { useSavedSlugs } from "@/lib/saved-prompts";
import { safeHref } from "@/lib/security";
import type { Category } from "@/types/database";

interface NavbarProps {
  instagramUrl?: string;
  categories?: Category[];
}

export function Navbar({
  instagramUrl = "https://instagram.com",
  categories = []
}: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { count: savedCount, hydrated } = useSavedSlugs();

  // Close menus on route navigation
  useEffect(() => {
    setCategoriesOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCategoriesOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setCategoriesOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  function openCategoriesMenu() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setCategoriesOpen(true);
  }

  function scheduleCloseCategoriesMenu() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setCategoriesOpen(false);
    }, 140);
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[10px] focus:bg-[#B24C18] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <header
        className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
          scrolled
            ? "border-b border-[#E8E3DD] bg-[#FAF8F5]/95 shadow-[0_1px_12px_rgba(32,32,32,0.04)] backdrop-blur-sm"
            : "border-b border-[#E8E3DD]/70 bg-[#FAF8F5]"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-14">
          <Link
            href="/"
            aria-label="OS7 × Promptly — Home"
            className="shrink-0 rounded-[10px] py-1"
          >
            <PromptlyBrandLockup variant="light" showOs7Prefix />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            <Link
              href="/"
              aria-current={isActive("/") ? "page" : undefined}
              className={`relative inline-flex h-[38px] items-center text-[15px] font-semibold transition-colors ${
                isActive("/")
                  ? "text-[#202020]"
                  : "text-[#716A63] hover:text-[#202020]"
              }`}
            >
              <span>Home</span>
              {isActive("/") && (
                <span
                  className="absolute bottom-1 left-0 right-0 h-[2px] rounded-full bg-[#C65D25]"
                  aria-hidden="true"
                />
              )}
            </Link>

            <Link
              href="/explore"
              aria-current={isActive("/explore") ? "page" : undefined}
              className={`relative inline-flex h-[38px] items-center text-[15px] font-semibold transition-colors ${
                isActive("/explore")
                  ? "text-[#202020]"
                  : "text-[#716A63] hover:text-[#202020]"
              }`}
            >
              <span>Explore</span>
              {isActive("/explore") && (
                <span
                  className="absolute bottom-1 left-0 right-0 h-[2px] rounded-full bg-[#C65D25]"
                  aria-hidden="true"
                />
              )}
            </Link>

            {/* Categories Mega-Dropdown */}
            <div
              ref={dropdownRef}
              className="relative flex h-[38px] items-center"
              onMouseEnter={openCategoriesMenu}
              onMouseLeave={scheduleCloseCategoriesMenu}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setCategoriesOpen(false);
                }
              }}
            >
              <button
                type="button"
                aria-expanded={categoriesOpen}
                aria-haspopup="true"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                className={`group inline-flex h-[38px] items-center gap-1.5 text-[15px] font-semibold transition-colors ${
                  isActive("/categories")
                    ? "text-[#202020]"
                    : "text-[#716A63] hover:text-[#202020]"
                }`}
              >
                <span className="relative inline-flex h-full items-center">
                  <span>Categories</span>
                  {isActive("/categories") && (
                    <span
                      className="absolute bottom-1 left-0 right-0 h-[2px] rounded-full bg-[#C65D25]"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#716A63] transition-transform duration-200 group-hover:text-[#C65D25] ${
                    categoriesOpen ? "rotate-180 text-[#C65D25]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {categoriesOpen && (
                <div
                  role="region"
                  aria-label="Prompt Categories Menu"
                  className="absolute left-1/2 top-full z-50 w-[680px] -translate-x-1/2 pt-2.5"
                >
                  <div className="rounded-2xl border border-[#E8E3DD] bg-white p-5 shadow-[0_24px_48px_rgba(32,32,32,0.12)]">
                    {/* Major Categories: Images & Videos */}
                    <div className="mb-4 grid grid-cols-2 gap-3 border-b border-[#E8E3DD] pb-4">
                      <Link
                        href="/explore?media=photo"
                        onClick={() => setCategoriesOpen(false)}
                        className="group flex items-center gap-3 rounded-xl border border-[#E8E3DD] bg-[#FAF8F5] p-3 transition hover:border-[#C65D25]/50 hover:bg-white"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C65D25]/10 text-[#A94B1C]">
                          <ImageIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#202020] group-hover:text-[#A94B1C]">
                            Images
                          </p>
                          <p className="truncate text-xs text-[#716A63]">
                            AI photography &amp; portrait prompts
                          </p>
                        </div>
                      </Link>

                      <Link
                        href="/explore?media=video"
                        onClick={() => setCategoriesOpen(false)}
                        className="group flex items-center gap-3 rounded-xl border border-[#E8E3DD] bg-[#FAF8F5] p-3 transition hover:border-[#C65D25]/50 hover:bg-white"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#202020] text-[#E9A66B]">
                          <Film className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#202020] group-hover:text-[#A94B1C]">
                            Videos
                          </p>
                          <p className="truncate text-xs text-[#716A63]">
                            Image-to-video motion prompts
                          </p>
                        </div>
                      </Link>
                    </div>

                    <div className="mb-2.5 flex items-center justify-between">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A94B1C]">
                        Style Categories
                      </p>
                      <Link
                        href="/categories"
                        onClick={() => setCategoriesOpen(false)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E8E3DD] bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold text-[#A94B1C] transition-colors hover:border-[#C65D25]/45 hover:text-[#C65D25]"
                      >
                        <span>All Categories</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>

                    {categories.length > 0 ? (
                      <div className="grid grid-cols-3 gap-2">
                        {categories.map((cat) => {
                          const catActive = pathname === `/categories/${cat.slug}`;
                          return (
                            <Link
                              key={cat.id}
                              href={`/categories/${cat.slug}`}
                              onClick={() => setCategoriesOpen(false)}
                              aria-current={catActive ? "page" : undefined}
                              className={`group flex flex-col justify-between rounded-xl border p-2.5 transition ${
                                catActive
                                  ? "border-[#C65D25]/50 bg-[#FAF8F5]"
                                  : "border-transparent hover:border-[#E8E3DD] hover:bg-[#FAF8F5]"
                              }`}
                            >
                              <span
                                className={`text-[13.5px] font-semibold ${
                                  catActive
                                    ? "text-[#A94B1C]"
                                    : "text-[#202020] group-hover:text-[#A94B1C]"
                                }`}
                              >
                                {cat.name}
                              </span>
                              <span className="mt-1 font-mono text-[10.5px] text-[#716A63]">
                                {typeof cat.prompt_count === "number"
                                  ? `${cat.prompt_count} ${cat.prompt_count === 1 ? "prompt" : "prompts"}`
                                  : "Explore →"}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="py-3 text-center text-xs text-[#716A63]">
                        <Link
                          href="/categories"
                          onClick={() => setCategoriesOpen(false)}
                          className="font-semibold text-[#A94B1C] hover:underline"
                        >
                          Open Categories Directory →
                        </Link>
                      </div>
                    )}

                    {/* Quick Discovery Links */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E3DD] pt-3">
                      <Link
                        href="/explore?sort=most_copied"
                        onClick={() => setCategoriesOpen(false)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E3DD] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold text-[#202020] transition hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
                      >
                        <TrendingUp className="h-3.5 w-3.5 text-[#C65D25]" aria-hidden="true" />
                        <span>Most Copied</span>
                      </Link>
                      <Link
                        href="/explore"
                        onClick={() => setCategoriesOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A94B1C] hover:underline"
                      >
                        <span>Explore Full Library</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              aria-current={isActive("/about") ? "page" : undefined}
              className={`relative inline-flex h-[38px] items-center text-[15px] font-semibold transition-colors ${
                isActive("/about")
                  ? "text-[#202020]"
                  : "text-[#716A63] hover:text-[#202020]"
              }`}
            >
              <span>About</span>
              {isActive("/about") && (
                <span
                  className="absolute bottom-1 left-0 right-0 h-[2px] rounded-full bg-[#C65D25]"
                  aria-hidden="true"
                />
              )}
            </Link>

            <Link
              href="/contact"
              aria-current={isActive("/contact") ? "page" : undefined}
              className={`relative inline-flex h-[38px] items-center text-[15px] font-semibold transition-colors ${
                isActive("/contact")
                  ? "text-[#202020]"
                  : "text-[#716A63] hover:text-[#202020]"
              }`}
            >
              <span>Contact</span>
              {isActive("/contact") && (
                <span
                  className="absolute bottom-1 left-0 right-0 h-[2px] rounded-full bg-[#C65D25]"
                  aria-hidden="true"
                />
              )}
            </Link>
          </nav>

          {/* Right Actions + Mobile Triggers */}
          <div className="flex items-center gap-2">
            <Link
              href="/saved"
              aria-label={`Saved prompts (${hydrated ? savedCount : 0})`}
              aria-current={isActive("/saved") ? "page" : undefined}
              className={`hidden h-10 items-center gap-1.5 rounded-[10px] border px-3 text-[13px] font-semibold transition sm:inline-flex ${
                isActive("/saved")
                  ? "border-[#C65D25] bg-[#C65D25]/10 text-[#A94B1C]"
                  : "border-[#E8E3DD] bg-white text-[#202020] hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Saved</span>
              {hydrated && savedCount > 0 && (
                <span className="rounded-full bg-[#C65D25] px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-white tabular-nums">
                  {savedCount}
                </span>
              )}
            </Link>

            <Link
              href="/explore"
              className="hidden items-center gap-1.5 rounded-[10px] bg-[#B24C18] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(198,93,37,0.22)] transition duration-150 hover:bg-[#A94B1C] active:scale-[0.98] md:inline-flex"
            >
              <span>Browse Prompts</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/om-admin/login"
              aria-label="Administrator sign in"
              title="Admin CMS"
              className="hidden h-10 w-10 items-center justify-center rounded-[10px] border border-[#E8E3DD] bg-white text-[#716A63] transition hover:border-[#C65D25]/40 hover:text-[#A94B1C] lg:inline-flex"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {/* Mobile Controls */}
            <Link
              href="/saved"
              aria-label={`Saved prompts (${hydrated ? savedCount : 0})`}
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border bg-white transition sm:hidden ${
                isActive("/saved")
                  ? "border-[#C65D25] text-[#A94B1C]"
                  : "border-[#E8E3DD] text-[#202020]"
              }`}
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              {hydrated && savedCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C65D25] px-1 font-mono text-[9px] font-bold text-white tabular-nums">
                  {savedCount}
                </span>
              )}
            </Link>

            <Link
              href="/explore"
              aria-label="Search prompts"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E8E3DD] bg-white text-[#202020] transition hover:border-[#C65D25]/40 lg:hidden"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E8E3DD] bg-white text-[#202020] transition hover:border-[#C65D25]/40 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-[#FAF8F5] px-5 py-4 lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[#E8E3DD] pb-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-label="OS7 × Promptly — Home"
            >
              <PromptlyBrandLockup variant="light" size="sm" showOs7Prefix />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#E8E3DD] bg-white text-[#202020]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile navigation links" className="mt-5 flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-current={isActive("/") ? "page" : undefined}
              className={`border-b border-[#E8E3DD]/70 py-3.5 text-lg font-semibold ${
                isActive("/") ? "text-[#A94B1C]" : "text-[#202020]"
              }`}
            >
              Home
            </Link>
            <Link
              href="/explore"
              onClick={() => setMobileOpen(false)}
              aria-current={isActive("/explore") ? "page" : undefined}
              className={`border-b border-[#E8E3DD]/70 py-3.5 text-lg font-semibold ${
                isActive("/explore") ? "text-[#A94B1C]" : "text-[#202020]"
              }`}
            >
              Explore Prompts
            </Link>

            <div className="border-b border-[#E8E3DD]/70 py-2">
              <button
                type="button"
                aria-expanded={mobileCatsOpen}
                onClick={() => setMobileCatsOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between py-2 text-left text-lg font-semibold ${
                  isActive("/categories") ? "text-[#A94B1C]" : "text-[#202020]"
                }`}
              >
                <span>Categories</span>
                <ChevronDown
                  className={`h-5 w-5 text-[#716A63] transition-transform ${
                    mobileCatsOpen ? "rotate-180 text-[#C65D25]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileCatsOpen && (
                <div className="mb-2 mt-1 flex flex-col gap-1 pl-2">
                  <Link
                    href="/categories"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-[#A94B1C] hover:bg-white"
                  >
                    All Categories →
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/categories/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white ${
                        pathname === `/categories/${cat.slug}`
                          ? "bg-white text-[#A94B1C]"
                          : "text-[#202020]"
                      }`}
                    >
                      <span>{cat.name}</span>
                      {typeof cat.prompt_count === "number" && (
                        <span className="font-mono text-xs text-[#716A63]">
                          {cat.prompt_count}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/saved"
              onClick={() => setMobileOpen(false)}
              aria-current={isActive("/saved") ? "page" : undefined}
              className={`flex items-center justify-between border-b border-[#E8E3DD]/70 py-3.5 text-lg font-semibold ${
                isActive("/saved") ? "text-[#A94B1C]" : "text-[#202020]"
              }`}
            >
              <span>Saved Prompts</span>
              {hydrated && savedCount > 0 && (
                <span className="rounded-full bg-[#C65D25] px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                  {savedCount}
                </span>
              )}
            </Link>

            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              aria-current={isActive("/about") ? "page" : undefined}
              className={`border-b border-[#E8E3DD]/70 py-3.5 text-lg font-semibold ${
                isActive("/about") ? "text-[#A94B1C]" : "text-[#202020]"
              }`}
            >
              About
            </Link>

            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              aria-current={isActive("/contact") ? "page" : undefined}
              className={`border-b border-[#E8E3DD]/70 py-3.5 text-lg font-semibold ${
                isActive("/contact") ? "text-[#A94B1C]" : "text-[#202020]"
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Quick Formats (Major Categories) */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Link
              href="/explore?media=photo"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-[10px] border border-[#E8E3DD] bg-white px-3 py-2.5 text-xs font-semibold text-[#202020]"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[#C65D25]" aria-hidden="true" />
              <span>Images</span>
            </Link>
            <Link
              href="/explore?media=video"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-[10px] border border-[#E8E3DD] bg-white px-3 py-2.5 text-xs font-semibold text-[#202020]"
            >
              <Film className="h-3.5 w-3.5 text-[#C65D25]" aria-hidden="true" />
              <span>Videos</span>
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            <Link
              href="/explore"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#B24C18] px-5 py-3.5 text-base font-semibold text-white shadow-sm"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Browse Prompt Library</span>
            </Link>
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-[#E8E3DD] pt-5 text-xs text-[#716A63]">
            <a
              href={safeHref(instagramUrl, "https://instagram.com")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#A94B1C]"
            >
              Instagram ↗
            </a>
            <Link
              href="/om-admin/login"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 text-[#716A63] hover:text-[#202020]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin CMS</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
