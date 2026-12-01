import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryStrip } from "@/components/CategoryStrip";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PromptCard } from "@/components/PromptCard";
import {
  getCategories,
  getCategoryBySlug,
  getPublishedPrompts,
  getSiteSettings
} from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: "Category Not Found" };
  }
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/categories/${category.slug}`;
  return {
    title: `${category.name} AI Prompts`,
    description:
      category.description ||
      `Explore curated ${category.name} AI prompts ready to copy for ChatGPT and Gemini.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${category.name} AI Prompts | Promptly`,
      description:
        category.description ||
        `Browse ${category.name} prompts on Promptly by OS7.`,
      url
    }
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [category, categories, promptsRes, settings] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
    getPublishedPrompts({ categorySlug: slug, limit: 36 }),
    getSiteSettings()
  ]);

  if (!category) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Explore",
        item: `${siteUrl}/explore`
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${siteUrl}/categories/${category.slug}`
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#202020] text-[#F4F4F4]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Navbar instagramUrl={settings.instagram_url} />

      <main className="mx-auto max-w-[1200px] space-y-6 px-3 py-6 sm:px-5 lg:px-8 lg:py-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 font-mono text-[11px] text-[#A5A5A5]"
        >
          <Link href="/" className="hover:text-[#F4F4F4]">
            Home
          </Link>
          <span>/</span>
          <Link href="/explore" className="hover:text-[#F4F4F4]">
            Explore
          </Link>
          <span>/</span>
          <span className="text-[#C65D25]">{category.name}</span>
        </nav>

        <header className="space-y-2 border-b border-[#414141] pb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-[24px] font-semibold text-[#F4F4F4] sm:text-[32px]">
              {category.name}
            </h1>
            <span className="font-mono text-xs text-[#A5A5A5]">
              {promptsRes.total} {promptsRes.total === 1 ? "prompt" : "prompts"}
            </span>
          </div>
          {category.description && (
            <p className="max-w-[680px] text-[14px] leading-relaxed text-[#A5A5A5]">
              {category.description}
            </p>
          )}
        </header>

        <CategoryStrip categories={categories} activeSlug={category.slug} />

        {promptsRes.items.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {promptsRes.items.map((prompt, idx) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                plateNumber={`PL. ${String(idx + 1).padStart(2, "0")}`}
                priority={idx < 4}
              />
            ))}
          </div>
        ) : (
          <div className="archival-card space-y-2 p-8 text-center">
            <p className="text-sm text-[#F4F4F4]">
              No prompts published in {category.name} yet.
            </p>
            <Link
              href="/explore"
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#C65D25]"
            >
              Browse all prompts →
            </Link>
          </div>
        )}
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
