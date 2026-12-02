import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Info, Sparkles } from "lucide-react";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";
import { CopyPromptPanel } from "@/components/CopyPromptPanel";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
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
import { safeJsonLd } from "@/lib/security";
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
  const isVideoFile = /\.(mp4|webm)(\?.*)?$/i.test(prompt.media_url);
  const ogImg =
    prompt.og_image_url ||
    prompt.thumbnail_url ||
    (!isVideoFile ? prompt.media_url : undefined);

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
        text: prompt.prompt_content,
        url: canonicalUrl,
        genre: prompt.category.name,
        keywords: prompt.tags.join(", "),
        datePublished: prompt.published_at || prompt.created_at,
        dateModified: prompt.updated_at,
        creator: {
          "@type": "Organization",
          name: "OS7",
          url: "https://www.os7.in"
        }
      }
    ]
  };

  const quickTips =
    prompt.media_type === "video"
      ? [
          "Start with a crisp, well-lit reference image matching this aspect ratio.",
          "Paste the full prompt into Gemini or your image-to-video workspace without deleting motion constraints.",
          "Keep camera movement cues intact to prevent facial or background warping."
        ]
      : [
          "Upload a clear, evenly lit portrait or reference photo first.",
          "Paste the complete prompt below to preserve natural skin texture and facial identity.",
          "Adjust lighting or wardrobe words if you want to tailor the palette."
        ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#202020]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}
      />
      <AnalyticsBeacon promptId={prompt.id} />
      <Navbar instagramUrl={settings.instagram_url} categories={categories} />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8 lg:px-14 lg:py-12">
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="no-scrollbar mb-6 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap font-mono text-[11px] text-[#716A63]"
          >
            <Link href="/" className="py-1 hover:text-[#202020]">
              Home
            </Link>
            <span>/</span>
            <Link href="/explore" className="py-1 hover:text-[#202020]">
              Explore
            </Link>
            <span>/</span>
            <Link
              href={`/categories/${prompt.category.slug}`}
              className="py-1 font-semibold text-[#A94B1C] hover:underline"
            >
              {prompt.category.name}
            </Link>
            <span>/</span>
            <span className="truncate font-semibold text-[#202020]">
              {prompt.title}
            </span>
          </nav>

          {/* Core Asymmetrical Prompt Specimen Layout */}
          <article className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Visual Preview */}
            <div className="lg:sticky lg:top-24 lg:col-span-5">
              <MediaViewer
                mediaType={prompt.media_type}
                mediaUrl={prompt.media_url}
                thumbnailUrl={prompt.thumbnail_url}
                title={prompt.title}
                aspectRatio={prompt.aspect_ratio}
              />
            </div>

            {/* Title, Metadata, Copy Workbench & Usage Guide */}
            <div className="space-y-6 lg:col-span-7">
              <header className="space-y-3 border-b border-[#E8E3DD] pb-5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <Link
                    href={`/categories/${prompt.category.slug}`}
                    className="rounded-[6px] border border-[#C65D25]/35 bg-[#C65D25]/10 px-2.5 py-1 font-semibold uppercase tracking-[0.08em] text-[#A94B1C] hover:bg-[#C65D25]/15"
                  >
                    {prompt.category.name}
                  </Link>
                  <span className="rounded-[6px] bg-[#202020] px-2.5 py-1 font-semibold uppercase text-[#FAF8F5]">
                    {prompt.media_type === "video" ? "AI Video" : "AI Photo"}
                  </span>
                  {prompt.ai_tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-[6px] border border-[#E8E3DD] bg-white px-2.5 py-1 font-medium text-[#716A63]"
                    >
                      {tool}
                    </span>
                  ))}
                  <span className="rounded-[6px] border border-[#E8E3DD] bg-[#F1ECE5] px-2.5 py-1 font-medium text-[#202020]">
                    {prompt.aspect_ratio}
                  </span>
                </div>

                <h1 className="font-hero text-[clamp(1.85rem,3.6vw,2.85rem)] font-black italic leading-[1.1] tracking-[-0.015em] text-[#202020]">
                  {prompt.title}
                </h1>

                <p className="text-[15px] leading-[1.65] text-[#716A63] sm:text-[16.5px]">
                  {prompt.description}
                </p>
              </header>

              {/* Copy CTA + Full Prompt Spec Sheet */}
              <CopyPromptPanel
                promptId={prompt.id}
                slug={prompt.slug}
                title={prompt.title}
                promptContent={prompt.prompt_content}
                initialCopies={prompt.copies_count ?? 0}
                canonicalUrl={canonicalUrl}
              />

              {/* Usage Instructions */}
              <section className="rounded-[16px] border border-[#E8E3DD] bg-white p-5 shadow-[0_4px_16px_rgba(32,32,32,0.03)] sm:p-6">
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A94B1C]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Usage Instructions</span>
                </div>
                <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#202020]">
                  {prompt.instructions ||
                    (prompt.media_type === "video"
                      ? "Upload a reference still frame to your image-to-video AI tool, paste the prompt, and generate. Results vary by model and source frame."
                      : "Upload your photograph to ChatGPT or Gemini, paste the complete prompt, and generate your result.")}
                </p>

                <ul className="mt-4 space-y-2 border-t border-[#E8E3DD] pt-4 text-[13.5px] text-[#716A63]">
                  {quickTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C65D25]"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-start gap-2 rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] p-3 text-xs text-[#716A63]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A94B1C]" aria-hidden="true" />
                  <span>
                    Compatibility note: Generated results depend on the AI model
                    version and the lighting, resolution, and framing of your uploaded
                    reference image.
                  </span>
                </div>
              </section>

              {/* Tags */}
              {prompt.tags.length > 0 && (
                <div className="space-y-2">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#716A63]">
                    Related Style Tags
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {prompt.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/explore?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-[#E8E3DD] bg-white px-3 py-1.5 font-mono text-[11.5px] font-medium text-[#716A63] transition hover:border-[#C65D25]/50 hover:text-[#A94B1C]"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>

          {/* Related Prompts */}
          {related.length > 0 && (
            <section className="mt-16 border-t border-[#E8E3DD] pt-12">
              <div className="mb-6 flex items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A94B1C]">
                    Keep Exploring
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#202020]">
                    Related Prompts
                  </h2>
                </div>
                <Link
                  href="/explore"
                  className="text-sm font-bold text-[#A94B1C] hover:text-[#C65D25]"
                >
                  Explore More →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
        </div>

        <FinalCtaBanner topFillColor="#FAF8F5" />
      </main>

      <Footer settings={settings} categories={categories} />
    </div>
  );
}
