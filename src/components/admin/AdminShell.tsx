"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  PlusSquare,
  Settings
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/prompts", label: "All Prompts", icon: Layers, exact: true },
  {
    href: "/admin/prompts/new",
    label: "Add New Prompt",
    icon: PlusSquare,
    exact: true
  },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: FolderOpen,
    exact: false
  },
  {
    href: "/admin/media",
    label: "Media Library",
    icon: ImageIcon,
    exact: false
  },
  {
    href: "/admin/analytics",
    label: "Analytics",
    icon: BarChart3,
    exact: false
  },
  {
    href: "/admin/settings",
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
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#202020] text-[#F4F4F4]">
      <header className="border-b border-[#414141] bg-[#2B2B2B] px-4 py-3">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold tracking-[0.09em] text-[#C65D25]">
              OS7
            </span>
            <span className="text-xs text-[#A5A5A5]">×</span>
            <span className="font-display text-sm font-semibold text-[#F4F4F4]">
              promptly Admin
            </span>
            {email && (
              <span className="hidden rounded-[2px] border border-[#414141] bg-[#202020] px-2 py-0.5 font-mono text-[10.5px] text-[#A5A5A5] sm:inline-block">
                {email}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/"
              target="_blank"
              className="text-[#C65D25] hover:underline"
            >
              Public Site ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-[#A5A5A5] hover:text-[#F4F4F4]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="border-b border-[#414141] bg-[#252525] md:w-56 md:shrink-0 md:border-b-0 md:border-r">
          <nav
            aria-label="Admin navigation"
            className="no-scrollbar flex gap-1 overflow-x-auto p-2.5 md:flex-col"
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
                  className={`flex min-h-[40px] shrink-0 items-center gap-2.5 rounded-[2px] px-3 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#C65D25] text-[#F4F4F4]"
                      : "text-[#A5A5A5] hover:bg-[#2B2B2B] hover:text-[#F4F4F4]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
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
