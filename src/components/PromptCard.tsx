import Image from "next/image";
import Link from "next/link";
import type { PromptWithCategory } from "@/types/database";

interface PromptCardProps {
  prompt: PromptWithCategory;
  plateNumber?: string;
  stacked?: boolean;
  priority?: boolean;
}

export function PromptCard({
  prompt,
  plateNumber,
  stacked = false,
  priority = false
}: PromptCardProps) {
  const previewImage =
    prompt.media_type === "video"
      ? prompt.thumbnail_url || prompt.og_image_url || "/demo/cinematic-portrait-motion-poster.jpg"
      : prompt.thumbnail_url || prompt.media_url;

  const shortCategory = prompt.category.name.replace(" Photography", "");

  return (
    <div className={stacked ? "sheet-stack" : ""}>
      <Link
        href={`/prompts/${prompt.slug}`}
        className="archival-card archival-card-interactive has-fold group flex h-full flex-col overflow-hidden"
      >
        {/* Matte Passe-Partout Photo Mount */}
        <div className="p-1.5 pb-0 sm:p-2 sm:pb-0">
          <div className="photo-mat relative aspect-[4/5] w-full overflow-hidden">
            <Image
              src={previewImage}
              alt={`${prompt.title} — ${prompt.category.name} AI prompt preview`}
              fill
              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 270px"
              priority={priority}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="crop-mark left-1.5 top-1.5 border-l border-t" />
            <span className="crop-mark bottom-1.5 right-1.5 border-b border-r" />

            <span className="absolute left-1.5 top-1.5 flex items-center gap-1 border border-[#414141] bg-[#202020]/90 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-[#F4F4F4]">
              {prompt.media_type === "video" && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#C65D25]" />
              )}
              {prompt.media_type === "video" ? "VIDEO" : "PHOTO"}
            </span>

            {prompt.is_featured && (
              <span className="absolute right-1.5 top-1.5 bg-[#C65D25]/95 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.07em] text-[#F4F4F4]">
                Featured
              </span>
            )}
          </div>
        </div>

        {/* Printed Index Caption */}
        <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 sm:p-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-1 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#A5A5A5]">
              <span className="truncate">{shortCategory}</span>
              {plateNumber && (
                <span className="shrink-0 text-[#A5A5A5]/75">{plateNumber}</span>
              )}
            </div>
            <h3 className="font-display line-clamp-2 text-[13px] font-medium leading-[1.3] text-[#F4F4F4] sm:text-[14.5px]">
              {prompt.title}
            </h3>
          </div>

          <div className="flex items-center justify-between border-t border-[#414141]/80 pt-1.5 text-[11px] font-medium text-[#C65D25]">
            <span>View Prompt</span>
            <span aria-hidden="true">→</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
