import Link from "next/link";
import type { Category } from "@/types/database";

interface CategoryStripProps {
  categories: Category[];
  activeSlug?: string;
  baseHref?: string;
}

export function CategoryStrip({
  categories,
  activeSlug = "all",
  baseHref = "/explore"
}: CategoryStripProps) {
  return (
    <div
      className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1"
      role="navigation"
      aria-label="Prompt categories"
    >
      <Link
        href={baseHref}
        className={`flex min-h-[44px] shrink-0 items-center rounded-[2px] border px-3.5 text-[12.5px] font-medium transition-colors ${
          activeSlug === "all"
            ? "border-[#C65D25] bg-[#C65D25] text-[#F4F4F4]"
            : "border-[#414141] bg-[#2B2B2B] text-[#A5A5A5] hover:border-[#5C5C5C] hover:text-[#F4F4F4]"
        }`}
      >
        All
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
            className={`flex min-h-[44px] shrink-0 items-center rounded-[2px] border px-3.5 text-[12.5px] font-medium transition-colors ${
              active
                ? "border-[#C65D25] bg-[#C65D25] text-[#F4F4F4]"
                : "border-[#414141] bg-[#2B2B2B] text-[#A5A5A5] hover:border-[#5C5C5C] hover:text-[#F4F4F4]"
            }`}
          >
            {cat.name}
          </Link>
        );
      })}
    </div>
  );
}
