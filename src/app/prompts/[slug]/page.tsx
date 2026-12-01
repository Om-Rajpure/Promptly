import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";
import { CopyPromptPanel } from "@/components/CopyPromptPanel";
import { Footer } from "@/components/Footer";
import { MediaViewer } from "@/components/MediaViewer";
import { Navbar } from "@/components/Navbar";
import { PromptCard } from "@/components/PromptCard";
import {
  getCategories,
  getPromptBySlug,
  getRelatedPrompts,
  getSiteSettings
} from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 60;

interface PromptDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params
}: PromptDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const prompt = await getPromptBySlug(slug);
  if (!prompt) {
    return { title: "Prompt Not Found" };
  }

  const siteUrl = getSiteUrl();
  const canonical = prompt.canonical_url || `${siteUrl}/prompts/${prompt.slug}`;
  const ogImg =
    prompt.og_image_url ||
    prompt.thumbnail_url ||
    (prompt.media_type === "photo" ? prompt.media_url : undefined);

  const title = prompt.seo_title || prompt.title;
  const description = prompt.seo_description || prompt.description;

  return {
    title,
    description,
    keywords: prompt.tags,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title,
      description,
      images: ogImg ? [{ url: ogImg, alt: prompt.title }] : undefined
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImg ? [ogImg] : undefined
    }
  };
}

export default async function PromptDetailPage({ params }: PromptDetailProps) {
  const { slug } = await params;
  const prompt = await getPromptBySlug(slug);
  if (!prompt) {
    notFound();
  }

  const [related, categories, settings] = await Promise.all([
    getRelatedPrompts(prompt.id, prompt.category_id, 4),
    getCategories(),
    getSiteSettings()
  ]);

  const siteUrl = getSiteUrl();
  const canonicalUrl =
    prompt.canonical_url || `${siteUrl}/prompts/${prompt.slug}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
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
            name: prompt.category.name,
            item: `${siteUrl}/categories/${prompt.category.slug}`
          },
          {
            "@type": "ListItem",
            position: 4,
            name: prompt.title,
            item: canonicalUrl
          }
        ]
      },
      {
        "@type": "CreativeWork",
        name: prompt.title,
        description: prompt.description,
        url: canonicalUrl,
        genre: prompt.category.name,
        keywords: prompt.tags.join(", "),
        datePublished: prompt.published_at || prompt.created_at,
        dateModified: prompt.updated_at,
        creator: {
          "@type": "Organization",
          name: "OS7"
        }
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#202020] text-[#F4F4F4]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <AnalyticsBeacon promptId={prompt.id} />
      <Navbar instagramUrl={settings.instagram_url} />

      <main className="mx-auto max-w-[1160px] px-3 py-4 sm:px-5 lg:px-8 lg:py-7">
        {/* 1. Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap font-mono text-[11px] text-[#A5A5A5]"
        >
          <Link href="/" className="py-1.5 hover:text-[#F4F4F4]">
            Home
          </Link>
          <span>/</span>
          <Link href="/explore" className="py-1.5 hover:text-[#F4F4F4]">
            Explore
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${prompt.category.slug}`}
            className="py-1.5 text-[#C65D25] hover:underline"
          >
            {prompt.category.name}
          </Link>
          <span>/</span>
          <span className="truncate text-[#F4F4F4]">{prompt.title}</span>
        </nav>

        {/* Core Prompt Layout */}
        <article className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-10">
          {/* 2. Large Preview Image or Video */}
          <div className="lg:sticky lg:top-20 lg:col-span-5">
            <MediaViewer
              mediaType={prompt.media_type}
              mediaUrl={prompt.media_url}
              thumbnailUrl={prompt.thumbnail_url}
              title={prompt.title}
              aspectRatio={prompt.aspect_ratio}
            />
          </div>

          {/* 3-10. Title, Metadata, Copy Prompt, Spec Sheet & Instructions */}
          <div className="space-y-5 lg:col-span-7">
            <header className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
                <Link
                  href={`/categories/${prompt.category.slug}`}
                  className="border border-[#C65D25]/45 bg-[#C65D25]/15 px-2 py-0.5 uppercase tracking-[0.06em] text-[#C65D25]"
                >
                  {prompt.category.name}
                </Link>
                <span className="border border-[#414141] bg-[#2B2B2B] px-2 py-0.5 uppercase text-[#F4F4F4]">
                  {prompt.media_type === "video" ? "Video" : "Photo"}
                </span>
                {prompt.ai_tools.map((tool) => (
                  <span
                    key={tool}
                    className="border border-[#414141] bg-[#2B2B2B] px-2 py-0.5 text-[#A5A5A5]"
                  >
                    {tool}
                  </span>
                ))}
              </div>

              <h1 className="font-display text-[24px] font-semibold leading-[1.15] text-[#F4F4F4] sm:text-[32px]">
                {prompt.title}
              </h1>

              <p className="text-[14px] leading-[1.6] text-[#A5A5A5] sm:text-[15px]">
                {prompt.description}
              </p>
            </header>

            {/* 8 & 9. Copy Prompt CTA + Full Prompt Spec Sheet */}
            <CopyPromptPanel
              promptId={prompt.id}
              title={prompt.title}
              promptContent={prompt.prompt_content}
              initialCopies={prompt.copies_count ?? 0}
              canonicalUrl={canonicalUrl}
            />

            {/* 10. Usage Instructions */}
            <section className="archival-card space-y-2 p-4 sm:p-5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C65D25]">
                Usage Instructions
              </h2>
              <p className="text-[13.5px] leading-[1.65] text-[#A5A5A5]">
                {prompt.instructions ||
                  (prompt.media_type === "video"
                    ? "Upload a reference still frame to your image-to-video AI tool, paste the prompt, and generate. Results vary by model and source frame."
                    : "Upload your photograph to ChatGPT or Gemini, paste the complete prompt, and generate your result.")}
              </p>
              <p className="border-t border-[#414141]/70 pt-2 text-[12px] text-[#A5A5A5]/80">
                Compatibility note: Prompt outputs depend on the AI model version
                and the lighting/composition of your uploaded image.
              </p>
            </section>

            {/* Tags */}
            {prompt.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {prompt.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-2.5 py-1 font-mono text-[11px] text-[#A5A5A5] hover:border-[#C65D25] hover:text-[#F4F4F4]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </article>

        {/* 11. Related Prompts */}
        {related.length > 0 && (
          <section className="mt-12 border-t border-[#414141] pt-8">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-display text-[19px] font-semibold text-[#F4F4F4] sm:text-[22px]">
                Related Prompts
              </h2>
              <Link
                href="/explore"
                className="text-xs font-medium text-[#C65D25] hover:underline"
              >
                Explore More →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {related.map((item, idx) => (
                <PromptCard
                  key={item.id}
                  prompt={item}
                  plateNumber={`REL. 0${idx + 1}`}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
