import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryStrip } from "@/components/CategoryStrip";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PromptCard } from "@/components/PromptCard";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import {
  getCategories,
  getCategoryBySlug,
  getPublishedPrompts,
  getSiteSettings
} from "@/lib/data";
import { safeJsonLd } from "@/lib/security";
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
        name: "Categories",
        item: `${siteUrl}/categories`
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
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-[1360px] space-y-8 px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] text-[#716A63]"
          >
            <Link href="/" className="hover:text-[#202020]">
              Home
            </Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-[#202020]">
              Categories
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#A94B1C]">{category.name}</span>
          </nav>

          <header className="flex flex-col items-start justify-between gap-4 border-b border-[#E8E3DD] pb-6 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <SectionEyebrow label="Category Archive" />
              <h1 className="font-hero text-[clamp(2rem,4vw,3.15rem)] font-black italic leading-[1.08] tracking-[-0.015em] text-[#202020]">
                {category.name}
              </h1>
              {category.description && (
                <p className="max-w-[660px] text-sm leading-relaxed text-[#716A63] sm:text-base">
                  {category.description}
                </p>
              )}
            </div>
            <div className="rounded-[12px] border border-[#E8E3DD] bg-white px-4 py-2.5 font-mono text-xs font-semibold tabular-nums text-[#202020]">
              {promptsRes.total} {promptsRes.total === 1 ? "prompt" : "prompts"}
            </div>
          </header>

          <CategoryStrip categories={categories} activeSlug={category.slug} />

          {promptsRes.items.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
            <div className="rounded-[20px] border border-[#E8E3DD] bg-white p-10 text-center">
              <p className="text-base font-bold text-[#202020]">
                No prompts published in {category.name} yet.
              </p>
              <Link
                href="/explore"
                className="mt-4 inline-flex min-h-[44px] items-center rounded-[10px] bg-[#B24C18] px-5 text-sm font-semibold text-white hover:bg-[#A94B1C]"
              >
                Browse all prompts →
              </Link>
            </div>
          )}
        </div>

        <FinalCtaBanner topFillColor="#FAF8F5" />
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
