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
      return "aspect-[9/16] max-h-[580px] mx-auto";
    case "16:9":
      return "aspect-video";
    case "4:5":
    default:
      return mediaType === "video"
        ? "aspect-[9/16] max-h-[580px] mx-auto"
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
    <div className="archival-card p-2 sm:p-2.5">
      <div className={`photo-mat relative w-full overflow-hidden ${ratioCls}`}>
        <span className="crop-mark left-2 top-2 border-l border-t" />
        <span className="crop-mark right-2 top-2 border-r border-t" />
        <span className="crop-mark bottom-2 left-2 border-b border-l" />
        <span className="crop-mark bottom-2 right-2 border-b border-r" />

        {mediaType === "video" && !videoFailed ? (
          <video
            controls
            playsInline
            muted
            loop
            preload="metadata"
            poster={poster}
            onError={() => setVideoFailed(true)}
            className="h-full w-full bg-[#141414] object-cover"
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
            sizes="(max-width: 768px) 94vw, 460px"
            className="object-cover"
          />
        )}

        {mediaType === "video" && videoFailed && (
          <div className="absolute inset-x-3 bottom-3 border border-[#414141] bg-[#202020]/90 px-3 py-2 text-xs text-[#A5A5A5]">
            Video stream unavailable on this browser; showing high-resolution poster frame.
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-0.5 pt-2 font-mono text-[10.5px] uppercase tracking-[0.07em] text-[#A5A5A5]">
        <span>Aspect · {aspectRatio}</span>
        <span>{mediaType === "video" ? "AI Video" : "AI Photo"}</span>
      </div>
    </div>
  );
}
