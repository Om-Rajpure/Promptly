import Link from "next/link";
import type { Category } from "@/types/database";

interface CategoryStripProps {
  categories: Category[];
  activeSlug?: string;
  baseHref?: string;
  allHref?: string;
}

export function CategoryStrip({
  categories,
  activeSlug = "all",
  baseHref = "/explore",
  allHref
}: CategoryStripProps) {
  const resolvedAllHref =
    allHref ?? (activeSlug !== "all" ? "/categories" : baseHref);

  return (
    <div
      className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1"
      role="navigation"
      aria-label="Prompt categories"
    >
      <Link
        href={resolvedAllHref}
        aria-current={activeSlug === "all" ? "page" : undefined}
        className={`inline-flex min-h-[42px] shrink-0 items-center rounded-[10px] border px-4 text-[13px] font-semibold transition ${
          activeSlug === "all"
            ? "border-[#B24C18] bg-[#B24C18] text-white shadow-[0_6px_14px_rgba(198,93,37,0.2)]"
            : "border-[#E8E3DD] bg-white text-[#202020] hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
        }`}
      >
        All Topics
      </Link>
      {categories.map((cat) => {
        const active = activeSlug === cat.slug;
        const href =
          baseHref === "/explore"
            ? `/categories/${cat.slug}`
            : `${baseHref}?category=${cat.slug}`;
        return (
          <Link
            key={cat.id}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-[10px] border px-3.5 text-[13px] font-semibold transition ${
              active
                ? "border-[#B24C18] bg-[#B24C18] text-white shadow-[0_6px_14px_rgba(198,93,37,0.2)]"
                : "border-[#E8E3DD] bg-white text-[#202020] hover:border-[#C65D25]/45 hover:text-[#A94B1C]"
            }`}
          >
            <span>{cat.name}</span>
            {typeof cat.prompt_count === "number" && (
              <span
                className={`font-mono text-[10.5px] ${
                  active ? "text-white/80" : "text-[#716A63]"
                }`}
              >
                {cat.prompt_count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
