"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Lock, Menu, Search, X } from "lucide-react";

interface NavbarProps {
  instagramUrl?: string;
}

export function Navbar({ instagramUrl = "https://instagram.com" }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinkClass = (active: boolean) =>
    `transition-colors ${
      active ? "text-[#F4F4F4] font-medium" : "text-[#A5A5A5] hover:text-[#F4F4F4]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#414141] bg-[#202020]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-8">
        <Link
          href="/"
          className="flex min-h-[44px] shrink-0 items-center gap-1.5 text-left"
          aria-label="OS7 × promptly Home"
        >
          <span className="text-[11px] font-bold tracking-[0.09em] text-[#C65D25]">
            OS7
          </span>
          <span className="text-xs text-[#A5A5A5]">×</span>
          <span className="font-display text-[16px] font-semibold tracking-tight text-[#F4F4F4]">
            promptly
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-6 text-[13px] md:flex"
          aria-label="Main navigation"
        >
          <Link href="/" className={navLinkClass(pathname === "/")}>
            Home
          </Link>
          <Link
            href="/explore"
            className={navLinkClass(pathname.startsWith("/explore"))}
          >
            Explore
          </Link>
          <Link
            href="/#categories"
            className={navLinkClass(pathname.startsWith("/categories"))}
          >
            Categories
          </Link>
          <Link href="/#how-it-works" className={navLinkClass(false)}>
            How it works
          </Link>
          <Link href="/about" className={navLinkClass(pathname === "/about")}>
            About
          </Link>

          <span className="h-4 w-px bg-[#414141]" aria-hidden="true" />

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow on Instagram"
            className="flex h-9 w-9 items-center justify-center rounded-[2px] text-[#A5A5A5] transition-colors hover:text-[#F4F4F4]"
          >
            <Instagram className="h-4 w-4" />
          </a>

          {/* Unobtrusive administrative access control */}
          <Link
            href="/admin/login"
            aria-label="Administrator sign in"
            title="Admin access"
            className="flex h-8 w-8 items-center justify-center rounded-[2px] text-[#A5A5A5]/60 transition-colors hover:bg-[#2B2B2B] hover:text-[#C65D25]"
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>
        </nav>

        {/* Mobile Compact Utility Controls */}
        <div className="flex items-center gap-0.5 md:hidden">
          <Link
            href="/explore"
            aria-label="Search and explore prompts"
            className="flex h-11 w-11 items-center justify-center rounded-[2px] text-[#A5A5A5] hover:text-[#F4F4F4]"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <Link
            href="/admin/login"
            aria-label="Administrator sign in"
            className="flex h-11 w-11 items-center justify-center rounded-[2px] text-[#A5A5A5]/60 hover:text-[#C65D25]"
          >
            <Lock className="h-[15px] w-[15px]" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="flex h-11 w-11 items-center justify-center rounded-[2px] text-[#F4F4F4]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#414141] bg-[#2B2B2B] px-4 py-2 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#414141]/60 text-sm">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center text-[#F4F4F4]"
            >
              Home
            </Link>
            <Link
              href="/explore"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center text-[#F4F4F4]"
            >
              Explore
            </Link>
            <Link
              href="/#categories"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center text-[#A5A5A5]"
            >
              Categories
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center text-[#A5A5A5]"
            >
              How it works
            </Link>
            <Link
              href="/about"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center text-[#A5A5A5]"
            >
              About
            </Link>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between text-[#C65D25]"
            >
              <span>Instagram</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
