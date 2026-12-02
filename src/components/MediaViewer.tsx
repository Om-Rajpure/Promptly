"use client";

import Image from "next/image";
import { getPromptPreviewImage } from "@/lib/security";
import type { MediaType } from "@/types/database";

interface MediaViewerProps {
  mediaType: MediaType;
  mediaUrl: string;
  thumbnailUrl?: string | null;
  title: string;
  aspectRatio: string;
}

function aspectClass(ratio: string, mediaType: MediaType): string {
  switch (ratio) {
    case "1:1":
      return "aspect-square";
    case "3:4":
      return "aspect-[3/4]";
    case "9:16":
      return "aspect-[9/16] max-h-[600px] mx-auto";
    case "16:9":
      return "aspect-video";
    case "4:5":
    default:
      return mediaType === "video"
        ? "aspect-[9/16] max-h-[600px] mx-auto"
        : "aspect-[4/5]";
  }
}

export function MediaViewer({
  mediaType,
  mediaUrl,
  thumbnailUrl,
  title,
  aspectRatio
}: MediaViewerProps) {
  const ratioCls = aspectClass(aspectRatio, mediaType);
  const displayImage = getPromptPreviewImage({
    media_url: mediaUrl,
    thumbnail_url: thumbnailUrl
  });

  return (
    <div className="overflow-hidden rounded-[20px] border border-[#E8E3DD] bg-white p-3 shadow-[0_14px_34px_rgba(32,32,32,0.06)]">
      <div
        className={`relative w-full overflow-hidden rounded-[14px] border border-[#E8E3DD] bg-[#F1ECE5] ${ratioCls}`}
      >
        <Image
          src={displayImage}
          alt={`${title} — AI ${mediaType === "video" ? "video" : "photo"} prompt preview`}
          fill
          priority
          sizes="(max-width: 768px) 94vw, 480px"
          className="object-cover"
        />
      </div>

      <div className="flex items-center justify-between px-1 pt-3 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#716A63]">
        <span>Aspect Ratio · {aspectRatio}</span>
        <span className="text-[#A94B1C]">
          {mediaType === "video" ? "Image-to-Video" : "AI Photography"}
        </span>
      </div>
    </div>
  );
}
