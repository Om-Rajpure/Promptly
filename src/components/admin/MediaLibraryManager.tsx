"use client";

import { useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import type { MediaAsset } from "@/types/database";

type AssetItem = MediaAsset & { usage_count: number; in_published: boolean };

export function MediaLibraryManager({
  initialAssets
}: {
  initialAssets: AssetItem[];
}) {
  const [assets, setAssets] = useState(initialAssets);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = assets.filter((a) =>
    a.file_name.toLowerCase().includes(search.toLowerCase())
  );

  async function copyUrl(id: string, url: string) {
    await navigator.clipboard.writeText(url).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function deleteAsset(asset: AssetItem) {
    setError("");
    if (asset.in_published) {
      if (
        !confirm(
          `"${asset.file_name}" is currently referenced by a published prompt. Delete anyway?`
        )
      ) {
        return;
      }
    }
    const res = await fetch(
      `/api/admin/media?id=${asset.id}&force=${asset.in_published ? "true" : "false"}`,
      { method: "DELETE" }
    );
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Delete failed");
      return;
    }
    setAssets((prev) => prev.filter((a) => a.id !== asset.id));
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4F4F4]">
            Media Library
          </h1>
          <p className="text-xs text-[#A5A5A5]">
            Uploaded prompt preview images and category thumbnails stored in Supabase Storage.
          </p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search filenames..."
          className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-3 text-xs text-[#F4F4F4] sm:w-64"
        />
      </div>

      {error && (
        <div className="border border-[#E07A68]/60 bg-[#E07A68]/10 px-4 py-2.5 text-xs text-[#E07A68]">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="archival-card p-8 text-center text-xs text-[#A5A5A5]">
          No uploaded media assets recorded yet. Upload preview images via Add New Prompt.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((a) => (
            <div key={a.id} className="archival-card space-y-2 p-2.5 text-xs">
              <div className="photo-mat aspect-[4/5] overflow-hidden">
                {a.media_type === "video" ? (
                  <video
                    src={a.public_url}
                    controls
                    muted
                    className="h-full w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.public_url}
                    alt={a.file_name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="truncate font-medium text-[#F4F4F4]">
                {a.file_name}
              </div>
              <div className="font-mono text-[10.5px] text-[#A5A5A5]">
                {(a.size_bytes / 1024).toFixed(0)} KB · {a.usage_count} ref(s)
              </div>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => copyUrl(a.id, a.public_url)}
                  className="inline-flex items-center gap-1 text-[#C65D25]"
                >
                  <Copy className="h-3 w-3" />
                  {copiedId === a.id ? "Copied" : "Copy URL"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteAsset(a)}
                  className="inline-flex items-center gap-1 text-[#E07A68]"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
