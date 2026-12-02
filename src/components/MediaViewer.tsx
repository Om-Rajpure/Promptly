"use client";

import { useState } from "react";
import Image from "next/image";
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
  const [videoFailed, setVideoFailed] = useState(false);
  const ratioCls = aspectClass(aspectRatio, mediaType);
  const poster =
    thumbnailUrl || "/demo/cinematic-portrait-motion-poster.jpg";

  return (
    <div className="overflow-hidden rounded-[20px] border border-[#E8E3DD] bg-white p-3 shadow-[0_14px_34px_rgba(32,32,32,0.06)]">
      <div
        className={`relative w-full overflow-hidden rounded-[14px] border border-[#E8E3DD] bg-[#F1ECE5] ${ratioCls}`}
      >
        {mediaType === "video" && !videoFailed ? (
          <video
            controls
            playsInline
            muted
            loop
            preload="metadata"
            poster={poster}
            onError={() => setVideoFailed(true)}
            className="h-full w-full bg-[#202020] object-cover"
            aria-label={`${title} AI video preview`}
          >
            <source src={mediaUrl} />
            Your browser does not support embedded video playback.
          </video>
        ) : (
          <Image
            src={mediaType === "video" ? poster : mediaUrl}
            alt={`${title} — AI ${mediaType} prompt preview`}
            fill
            priority
            sizes="(max-width: 768px) 94vw, 480px"
            className="object-cover"
          />
        )}

        {mediaType === "video" && videoFailed && (
          <div className="absolute inset-x-3 bottom-3 rounded-[10px] border border-[#E8E3DD] bg-[#202020]/90 px-3 py-2 text-xs text-[#FAF8F5]">
            Video stream unavailable on this browser; showing high-resolution poster frame.
          </div>
        )}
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
