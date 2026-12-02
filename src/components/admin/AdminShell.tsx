"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  PlusSquare,
  Settings
} from "lucide-react";
import { PromptlyBrandLockup } from "@/components/brand/PromptlyLogo";

const NAV_ITEMS = [
  { href: "/om-admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/om-admin/prompts", label: "All Prompts", icon: Layers, exact: true },
  {
    href: "/om-admin/prompts/new",
    label: "Add New Prompt",
    icon: PlusSquare,
    exact: true
  },
  {
    href: "/om-admin/categories",
    label: "Categories",
    icon: FolderOpen,
    exact: false
  },
  {
    href: "/om-admin/media",
    label: "Media Library",
    icon: ImageIcon,
    exact: false
  },
  {
    href: "/om-admin/analytics",
    label: "Analytics",
    icon: BarChart3,
    exact: false
  },
  {
    href: "/om-admin/settings",
    label: "Website Settings",
    icon: Settings,
    exact: false
  }
];

export function AdminShell({
  email,
  children
}: {
  email?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/om-admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#202020] text-[#F4F4F4]">
      <header className="sticky top-0 z-40 border-b border-[#414141] bg-[#2B2B2B]/95 px-4 py-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/om-admin" aria-label="OS7 × Promptly Admin Overview">
              <PromptlyBrandLockup variant="dark" showOs7Prefix size="sm" />
            </Link>
            <span className="rounded-[6px] border border-[#C65D25]/40 bg-[#C65D25]/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E9A66B]">
              Admin
            </span>
            {email && (
              <span className="hidden rounded-[6px] border border-[#414141] bg-[#202020] px-2.5 py-1 font-mono text-[10.5px] text-[#A5A5A5] md:inline-block">
                {email}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <Link
              href="/explore"
              target="_blank"
              className="hidden min-h-[36px] items-center gap-1 rounded-[8px] border border-[#414141] bg-[#202020] px-3 font-medium text-[#F4F4F4] transition hover:border-[#C65D25]/50 hover:text-[#E9A66B] sm:inline-flex"
            >
              <span>Library</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] border border-[#414141] bg-[#202020] px-3 font-medium text-[#E9A66B] transition hover:border-[#C65D25]"
            >
              <span>Public Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[#414141] bg-[#202020] px-3 text-[#A5A5A5] transition hover:border-[#E07A68]/50 hover:text-[#F4F4F4]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="border-b border-[#414141] bg-[#252525] md:w-60 md:shrink-0 md:border-b-0 md:border-r">
          <nav
            aria-label="Admin navigation"
            className="no-scrollbar flex gap-1.5 overflow-x-auto p-2.5 md:sticky md:top-[61px] md:flex-col"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[40px] shrink-0 items-center gap-2.5 rounded-[8px] px-3 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#C65D25] text-white shadow-[0_6px_16px_rgba(198,93,37,0.22)]"
                      : "text-[#A5A5A5] hover:bg-[#2B2B2B] hover:text-[#F4F4F4]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
