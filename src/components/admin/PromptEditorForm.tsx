"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, X } from "lucide-react";
import { slugify } from "@/lib/validation";
import type { Category, MediaType, PromptStatus, PromptWithCategory } from "@/types/database";

const AI_TOOL_OPTIONS = ["ChatGPT", "Gemini", "Multiple", "Other"] as const;
const ASPECT_OPTIONS = ["1:1", "4:5", "3:4", "9:16", "16:9", "Other"] as const;

interface PromptEditorFormProps {
  categories: Category[];
  initialPrompt?: PromptWithCategory;
}

export function PromptEditorForm({
  categories: initialCategories,
  initialPrompt
}: PromptEditorFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialPrompt);

  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [title, setTitle] = useState(initialPrompt?.title ?? "");
  const [slug, setSlug] = useState(initialPrompt?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditing);
  const [mediaType, setMediaType] = useState<MediaType>(
    initialPrompt?.media_type ?? "photo"
  );
  const [mediaUrl, setMediaUrl] = useState(initialPrompt?.media_url ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialPrompt?.thumbnail_url ?? ""
  );
  const [promptContent, setPromptContent] = useState(
    initialPrompt?.prompt_content ?? ""
  );
  const [description, setDescription] = useState(
    initialPrompt?.description ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialPrompt?.category_id ?? initialCategories[0]?.id ?? ""
  );
  const [aiTools, setAiTools] = useState<string[]>(
    initialPrompt?.ai_tools ?? ["ChatGPT"]
  );
  const [aspectRatio, setAspectRatio] = useState<string>(
    initialPrompt?.aspect_ratio ?? "4:5"
  );
  const [instructions, setInstructions] = useState(
    initialPrompt?.instructions ?? ""
  );
  const [tagsInput, setTagsInput] = useState(
    initialPrompt?.tags.join(", ") ?? ""
  );
  const [isFeatured, setIsFeatured] = useState(
    initialPrompt?.is_featured ?? false
  );
  const [seoTitle, setSeoTitle] = useState(initialPrompt?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialPrompt?.seo_description ?? ""
  );
  const [canonicalUrl, setCanonicalUrl] = useState(
    initialPrompt?.canonical_url ?? ""
  );
  const [ogImageUrl, setOgImageUrl] = useState(
    initialPrompt?.og_image_url ?? ""
  );
  const [scheduledAt, setScheduledAt] = useState(
    initialPrompt?.published_at
      ? initialPrompt.published_at.slice(0, 16)
      : ""
  );

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadingKind, setUploadingKind] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Quick inline category creation
  const [newCatName, setNewCatName] = useState("");
  const [showNewCat, setShowNewCat] = useState(false);

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  }

  function autoFillSeo() {
    if (!seoTitle && title) {
      setSeoTitle(`${title} — AI ${mediaType === "video" ? "Video" : "Photography"} Prompt | Promptly`);
    }
    if (!seoDescription && description) {
      setSeoDescription(description);
    }
    if (!ogImageUrl) {
      setOgImageUrl(thumbnailUrl || mediaUrl);
    }
  }

  function toggleTool(tool: string) {
    setAiTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  }

  async function uploadFile(file: File, kind: "photo" | "video" | "poster") {
    setError("");
    setUploadingKind(kind);
    setUploadProgress(15);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", kind);

    try {
      const progressTimer = setInterval(() => {
        setUploadProgress((p) => (p !== null && p < 85 ? p + 12 : p));
      }, 200);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData
      });
      clearInterval(progressTimer);

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Upload failed");
        setUploadProgress(null);
        setUploadingKind(null);
        return;
      }

      setUploadProgress(100);
      if (kind === "poster") {
        setThumbnailUrl(json.url);
        if (!ogImageUrl) setOgImageUrl(json.url);
      } else {
        setMediaUrl(json.url);
        if (kind === "photo") {
          setThumbnailUrl(json.url);
          if (!ogImageUrl) setOgImageUrl(json.url);
        }
      }

      setTimeout(() => {
        setUploadProgress(null);
        setUploadingKind(null);
      }, 500);
    } catch {
      setError("Network error during upload.");
      setUploadProgress(null);
      setUploadingKind(null);
    }
  }

  async function handleCreateInlineCategory() {
    const clean = newCatName.trim();
    if (!clean) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: clean,
        slug: slugify(clean),
        display_order: categories.length + 1
      })
    });
    const json = await res.json();
    if (res.ok && json.category) {
      setCategories((prev) => [...prev, json.category]);
      setCategoryId(json.category.id);
      setNewCatName("");
      setShowNewCat(false);
    } else {
      setError(json.error || "Failed to create category");
    }
  }

  async function submitPrompt(targetStatus: PromptStatus) {
    setError("");
    setSuccess("");
    setSaving(true);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const payload = {
      title,
      slug: slug || slugify(title),
      description,
      prompt_content: promptContent,
      media_type: mediaType,
      media_url: mediaUrl,
      thumbnail_url: thumbnailUrl || (mediaType === "photo" ? mediaUrl : null),
      category_id: categoryId,
      ai_tools: aiTools.length > 0 ? aiTools : ["ChatGPT"],
      aspect_ratio: aspectRatio,
      instructions: instructions || null,
      tags,
      status: targetStatus,
      is_featured: isFeatured,
      seo_title: seoTitle || null,
      seo_description: seoDescription || null,
      og_image_url: ogImageUrl || thumbnailUrl || null,
      canonical_url: canonicalUrl || null,
      published_at:
        targetStatus === "scheduled" && scheduledAt
          ? new Date(scheduledAt).toISOString()
          : targetStatus === "published"
            ? initialPrompt?.published_at || new Date().toISOString()
            : null
    };

    try {
      const endpoint = isEditing
        ? `/api/admin/prompts/${initialPrompt!.id}`
        : "/api/admin/prompts";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Could not save prompt.");
        setSaving(false);
        return;
      }

      setSuccess(
        targetStatus === "published"
          ? "Prompt published!"
          : targetStatus === "scheduled"
            ? "Prompt scheduled!"
            : "Draft saved."
      );
      setSaving(false);
      if (!isEditing && json.prompt?.id) {
        router.push(`/om-admin/prompts/${json.prompt.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error while saving prompt.");
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1220px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4F4F4]">
            {isEditing ? "Edit Prompt" : "Add New Prompt"}
          </h1>
          <p className="text-xs text-[#A5A5A5]">
            Configure media, prompt text, instructions, and SEO metadata.
          </p>
        </div>

        {/* Field 13: Publishing Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {isEditing && initialPrompt?.status === "published" && (
            <Link
              href={`/prompts/${slug}`}
              target="_blank"
              className="flex min-h-[40px] items-center rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-3 text-xs text-[#F4F4F4] hover:border-[#C65D25]"
            >
              Preview ↗
            </Link>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => submitPrompt("draft")}
            className="min-h-[40px] rounded-[2px] border border-[#414141] bg-[#2B2B2B] px-3.5 text-xs font-medium text-[#F4F4F4] hover:border-[#5C5C5C] disabled:opacity-50"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => submitPrompt("published")}
            className="min-h-[40px] rounded-[2px] bg-[#C65D25] px-4 text-xs font-semibold text-[#F4F4F4] hover:bg-[#D86E34] disabled:opacity-50"
          >
            {saving ? "Saving..." : isEditing ? "Update & Publish" : "Publish Now"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-[2px] border border-[#E07A68]/60 bg-[#E07A68]/10 px-4 py-3 text-xs text-[#E07A68]">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-[2px] border border-[#3E8E63]/60 bg-[#3E8E63]/15 px-4 py-3 text-xs text-[#66C792]">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Core Content */}
        <div className="space-y-5 lg:col-span-7">
          <div className="archival-card space-y-4 p-4 sm:p-5">
            {/* Field 1 & 2 */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-[#A5A5A5]">
                  1. Prompt Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Cinematic Night Portrait"
                  className="min-h-[42px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-sm text-[#F4F4F4] outline-none focus:border-[#C65D25]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#A5A5A5]">
                  2. URL Slug *
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="cinematic-night-portrait"
                  className="min-h-[42px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 font-mono text-xs text-[#F4F4F4] outline-none focus:border-[#C65D25]"
                />
              </div>
            </div>

            {/* Field 3, 7, 9 */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs text-[#A5A5A5]">
                  3. Media Type
                </label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as MediaType)}
                  style={{ colorScheme: "dark" }}
                  className="min-h-[42px] w-full rounded-[6px] border border-[#414141] bg-[#202020] px-3 text-xs text-[#F4F4F4] outline-none focus:border-[#C65D25]"
                >
                  <option value="photo" className="bg-[#202020] text-[#F4F4F4]">
                    Photo
                  </option>
                  <option value="video" className="bg-[#202020] text-[#F4F4F4]">
                    Video
                  </option>
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs text-[#A5A5A5]">7. Category</label>
                  <button
                    type="button"
                    onClick={() => setShowNewCat((v) => !v)}
                    className="text-[11px] text-[#C65D25] hover:underline"
                  >
                    + New
                  </button>
                </div>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  style={{ colorScheme: "dark" }}
                  className="min-h-[42px] w-full rounded-[6px] border border-[#414141] bg-[#202020] px-3 text-xs text-[#F4F4F4] outline-none focus:border-[#C65D25]"
                >
                  {categories.length === 0 ? (
                    <option value="" className="bg-[#202020] text-[#A5A5A5]">
                      No categories loaded (check DB grants / seed)
                    </option>
                  ) : (
                    categories.map((c) => (
                      <option
                        key={c.id}
                        value={c.id}
                        className="bg-[#202020] text-[#F4F4F4]"
                      >
                        {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-[#A5A5A5]">
                  9. Aspect Ratio
                </label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  style={{ colorScheme: "dark" }}
                  className="min-h-[42px] w-full rounded-[6px] border border-[#414141] bg-[#202020] px-3 text-xs text-[#F4F4F4] outline-none focus:border-[#C65D25]"
                >
                  {ASPECT_OPTIONS.map((a) => (
                    <option
                      key={a}
                      value={a}
                      className="bg-[#202020] text-[#F4F4F4]"
                    >
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {showNewCat && (
              <div className="flex gap-2 rounded-[2px] border border-[#414141] bg-[#202020] p-2.5">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name"
                  className="flex-1 bg-transparent px-2 text-xs text-[#F4F4F4] outline-none"
                />
                <button
                  type="button"
                  onClick={handleCreateInlineCategory}
                  className="rounded-[2px] bg-[#C65D25] px-3 py-1.5 text-xs font-semibold text-[#F4F4F4]"
                >
                  Create
                </button>
              </div>
            )}

            {/* Field 8: AI Platforms */}
            <div>
              <span className="mb-1.5 block text-xs text-[#A5A5A5]">
                8. Supported AI Tools
              </span>
              <div className="flex flex-wrap gap-2">
                {AI_TOOL_OPTIONS.map((tool) => {
                  const active = aiTools.includes(tool);
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => toggleTool(tool)}
                      className={`min-h-[36px] rounded-[2px] border px-3 text-xs font-medium ${
                        active
                          ? "border-[#C65D25] bg-[#C65D25]/20 text-[#F4F4F4]"
                          : "border-[#414141] bg-[#202020] text-[#A5A5A5]"
                      }`}
                    >
                      {tool}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 6: Description */}
            <div>
              <label className="mb-1.5 block text-xs text-[#A5A5A5]">
                6. Short Description *
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief editorial summary shown on cards and prompt pages..."
                className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-3 text-sm text-[#F4F4F4] outline-none focus:border-[#C65D25]"
              />
            </div>

            {/* Field 5: Full Prompt Content */}
            <div>
              <label className="mb-1.5 block text-xs text-[#A5A5A5]">
                5. Full Prompt Content * (preserves line breaks & punctuation)
              </label>
              <textarea
                rows={8}
                value={promptContent}
                onChange={(e) => setPromptContent(e.target.value)}
                placeholder="Paste the complete AI prompt..."
                className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-3 font-mono text-xs leading-relaxed text-[#F4F4F4] outline-none focus:border-[#C65D25]"
              />
            </div>

            {/* Field 10 & 11 */}
            <div>
              <label className="mb-1.5 block text-xs text-[#A5A5A5]">
                10. Usage Instructions (optional)
              </label>
              <textarea
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g., Upload your photograph to ChatGPT, paste the prompt and generate."
                className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-3 text-xs text-[#F4F4F4] outline-none focus:border-[#C65D25]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-[#A5A5A5]">
                  11. Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="night, portrait, streetlights"
                  className="min-h-[42px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-xs text-[#F4F4F4] outline-none focus:border-[#C65D25]"
                />
              </div>

              <div className="flex items-end pb-1">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#F4F4F4]">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#C65D25]"
                  />
                  <span>Feature on Homepage</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Media Upload, Scheduling & SEO */}
        <div className="space-y-5 lg:col-span-5">
          {/* Field 4: Media Uploader */}
          <div className="archival-card space-y-3 p-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C65D25]">
              4. Upload {mediaType === "video" ? "Video & Poster" : "Photo"}
            </div>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) void uploadFile(file, mediaType);
              }}
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[2px] border border-dashed border-[#414141] bg-[#202020] p-5 text-center hover:border-[#C65D25]"
            >
              <Upload className="h-5 w-5 text-[#C65D25]" />
              <div className="text-xs font-medium text-[#F4F4F4]">
                Drag & drop or click to upload {mediaType}
              </div>
              <div className="text-[11px] text-[#A5A5A5]">
                {mediaType === "video"
                  ? "MP4 or WebM (max 50MB)"
                  : "JPG, PNG, WebP, or AVIF (max 10MB)"}
              </div>
              <input
                type="file"
                accept={
                  mediaType === "video"
                    ? "video/mp4,video/webm"
                    : "image/jpeg,image/png,image/webp,image/avif"
                }
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadFile(f, mediaType);
                }}
                className="hidden"
              />
            </label>

            {uploadProgress !== null && (
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-[#A5A5A5]">
                  <span>Uploading {uploadingKind}...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 overflow-hidden bg-[#202020]">
                  <div
                    className="h-full bg-[#C65D25] transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#A5A5A5]">
                <span>Media URL *</span>
                {mediaUrl && (
                  <button
                    type="button"
                    onClick={() => setMediaUrl("")}
                    className="flex items-center gap-1 text-[#E07A68]"
                  >
                    <X className="h-3 w-3" /> Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="/demo/... or Supabase Storage URL"
                className="min-h-[38px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-2.5 font-mono text-[11px] text-[#F4F4F4]"
              />
            </div>

            {mediaUrl && (
              <div className="overflow-hidden border border-[#414141] bg-[#181818]">
                {mediaType === "video" ? (
                  <video
                    src={mediaUrl}
                    poster={thumbnailUrl || undefined}
                    controls
                    muted
                    className="max-h-56 w-full object-contain"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaUrl}
                    alt="Preview"
                    className="max-h-56 w-full object-contain"
                  />
                )}
              </div>
            )}

            {mediaType === "video" && (
              <div className="space-y-2 border-t border-[#414141] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#F4F4F4]">
                    Video Poster Image
                  </span>
                  <label className="cursor-pointer text-[11px] text-[#C65D25] hover:underline">
                    Upload Poster
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadFile(f, "poster");
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="Poster image URL"
                  className="min-h-[38px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-2.5 font-mono text-[11px] text-[#F4F4F4]"
                />
              </div>
            )}
          </div>

          {/* Schedule Publication */}
          <div className="archival-card space-y-2.5 p-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A5A5A5]">
              Schedule Publication (Optional)
            </div>
            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="min-h-[40px] flex-1 rounded-[2px] border border-[#414141] bg-[#202020] px-2.5 text-xs text-[#F4F4F4]"
              />
              <button
                type="button"
                disabled={saving || !scheduledAt}
                onClick={() => submitPrompt("scheduled")}
                className="min-h-[40px] rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-xs font-medium text-[#F4F4F4] hover:border-[#C65D25] disabled:opacity-40"
              >
                Schedule
              </button>
            </div>
          </div>

          {/* Field 12: SEO Metadata */}
          <div className="archival-card space-y-3 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C65D25]">
                12. SEO & Open Graph
              </span>
              <button
                type="button"
                onClick={autoFillSeo}
                className="text-[11px] text-[#A5A5A5] hover:text-[#F4F4F4]"
              >
                Auto-suggest
              </button>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[#A5A5A5]">
                SEO Title
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder={`${title || "Prompt Title"} | Promptly`}
                className="min-h-[38px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-2.5 text-xs text-[#F4F4F4]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[#A5A5A5]">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder={description || "Search snippet description..."}
                className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-2.5 text-xs text-[#F4F4F4]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[#A5A5A5]">
                Canonical URL (optional)
              </label>
              <input
                type="text"
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                placeholder={`https://promptly.os7.in/prompts/${slug || "..."}`}
                className="min-h-[38px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-2.5 font-mono text-[11px] text-[#A5A5A5]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[#A5A5A5]">
                Social Preview Image (OG)
              </label>
              <input
                type="text"
                value={ogImageUrl}
                onChange={(e) => setOgImageUrl(e.target.value)}
                placeholder="Defaults to preview thumbnail"
                className="min-h-[38px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-2.5 font-mono text-[11px] text-[#A5A5A5]"
              />
            </div>

            <div className="space-y-1 border border-[#414141] bg-[#202020] p-3">
              <div className="font-mono text-[9.5px] uppercase text-[#A5A5A5]">
                Search Preview
              </div>
              <div className="truncate text-xs font-medium text-[#D86E34]">
                {seoTitle || title || "Untitled Prompt"}
              </div>
              <div className="truncate font-mono text-[10px] text-[#66C792]">
                promptly.os7.in/prompts/{slug || "slug"}
              </div>
              <div className="line-clamp-2 text-[11px] text-[#A5A5A5]">
                {seoDescription ||
                  description ||
                  "Prompt description will appear here."}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
