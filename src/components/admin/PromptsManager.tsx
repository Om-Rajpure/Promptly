"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Edit, Search, Trash2 } from "lucide-react";
import { getPromptPreviewImage } from "@/lib/security";
import type { Category, PromptStatus, PromptWithCategory } from "@/types/database";

interface PromptsManagerProps {
  initialPrompts: PromptWithCategory[];
  categories: Category[];
}

export function PromptsManager({
  initialPrompts,
  categories
}: PromptsManagerProps) {
  const router = useRouter();
  const [prompts, setPrompts] = useState(initialPrompts);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [mediaFilter, setMediaFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = prompts.filter((p) => {
    if (catFilter !== "all" && p.category_id !== catFilter) return false;
    if (mediaFilter !== "all" && p.media_type !== mediaFilter) return false;
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function updateStatus(id: string, status: PromptStatus) {
    setBusyId(id);
    setError("");
    const res = await fetch(`/api/admin/prompts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      setPrompts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status } : p))
      );
      router.refresh();
    } else {
      const j = await res.json();
      setError(j.error || "Status update failed");
    }
    setBusyId(null);
  }

  async function duplicatePrompt(p: PromptWithCategory) {
    setBusyId(p.id);
    setError("");
    const copySlug = `${p.slug}-copy-${Date.now().toString().slice(-4)}`;
    const res = await fetch("/api/admin/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `${p.title} (Copy)`,
        slug: copySlug,
        description: p.description,
        prompt_content: p.prompt_content,
        media_type: p.media_type,
        media_url: p.media_url,
        thumbnail_url: p.thumbnail_url,
        category_id: p.category_id,
        ai_tools: p.ai_tools,
        aspect_ratio: p.aspect_ratio,
        instructions: p.instructions,
        tags: p.tags,
        status: "draft",
        is_featured: false
      })
    });
    if (res.ok) {
      router.refresh();
      window.location.reload();
    } else {
      const j = await res.json();
      setError(j.error || "Duplicate failed");
    }
    setBusyId(null);
  }

  async function deletePrompt(p: PromptWithCategory) {
    if (!confirm(`Delete "${p.title}" permanently?`)) return;
    setBusyId(p.id);
    const res = await fetch(`/api/admin/prompts/${p.id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      setPrompts((prev) => prev.filter((item) => item.id !== p.id));
      router.refresh();
    } else {
      const j = await res.json();
      setError(j.error || "Delete failed");
    }
    setBusyId(null);
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4F4F4]">
            All Prompts
          </h1>
          <p className="text-xs text-[#A5A5A5]">
            {filtered.length} of {prompts.length} prompt(s) shown
          </p>
        </div>
        <Link
          href="/om-admin/prompts/new"
          className="flex min-h-[42px] items-center rounded-[2px] bg-[#C65D25] px-4 text-xs font-semibold text-[#F4F4F4] hover:bg-[#D86E34]"
        >
          + Add New Prompt
        </Link>
      </div>

      {error && (
        <div className="border border-[#E07A68]/60 bg-[#E07A68]/10 px-4 py-2.5 text-xs text-[#E07A68]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A5A5A5]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or slug..."
            className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#2B2B2B] pl-8 pr-3 text-xs text-[#F4F4F4] outline-none focus:border-[#C65D25]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          style={{ colorScheme: "dark" }}
          className="min-h-[40px] rounded-[6px] border border-[#414141] bg-[#2B2B2B] px-3 text-xs text-[#F4F4F4]"
        >
          <option value="all" className="bg-[#202020] text-[#F4F4F4]">
            All Categories
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id} className="bg-[#202020] text-[#F4F4F4]">
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by generation type"
          value={mediaFilter}
          onChange={(e) => setMediaFilter(e.target.value)}
          style={{ colorScheme: "dark" }}
          className="min-h-[40px] rounded-[6px] border border-[#414141] bg-[#2B2B2B] px-3 text-xs text-[#F4F4F4]"
        >
          <option value="all" className="bg-[#202020] text-[#F4F4F4]">
            All Generation Types
          </option>
          <option value="photo" className="bg-[#202020] text-[#F4F4F4]">
            Image Generation
          </option>
          <option value="video" className="bg-[#202020] text-[#F4F4F4]">
            Video Generation
          </option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ colorScheme: "dark" }}
          className="min-h-[40px] rounded-[6px] border border-[#414141] bg-[#2B2B2B] px-3 text-xs text-[#F4F4F4]"
        >
          <option value="all" className="bg-[#202020] text-[#F4F4F4]">
            All Statuses
          </option>
          <option value="published" className="bg-[#202020] text-[#F4F4F4]">
            Published
          </option>
          <option value="draft" className="bg-[#202020] text-[#F4F4F4]">
            Draft
          </option>
          <option value="scheduled" className="bg-[#202020] text-[#F4F4F4]">
            Scheduled
          </option>
          <option value="archived" className="bg-[#202020] text-[#F4F4F4]">
            Archived
          </option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="archival-card flex items-center gap-3.5 p-3"
          >
            <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-[#414141] bg-[#181818]">
              <Image
                src={getPromptPreviewImage(p)}
                alt={p.title}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase">
                <span className="text-[#C65D25]">{p.category.name}</span>
                <span className="text-[#A5A5A5]">· {p.media_type}</span>
                <span className="rounded-[2px] border border-[#414141] bg-[#202020] px-1.5 py-0.5 text-[#F4F4F4]">
                  {p.status}
                </span>
              </div>

              <div className="truncate text-sm font-medium text-[#F4F4F4]">
                {p.title}
              </div>

              <div className="font-mono text-[11px] text-[#A5A5A5]">
                {p.views_count ?? 0} views · {p.copies_count ?? 0} copies
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                <Link
                  href={`/om-admin/prompts/${p.id}`}
                  className="inline-flex items-center gap-1 text-[#F4F4F4] hover:text-[#C65D25]"
                >
                  <Edit className="h-3 w-3" /> Edit
                </Link>
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => duplicatePrompt(p)}
                  className="inline-flex items-center gap-1 text-[#A5A5A5] hover:text-[#F4F4F4]"
                >
                  <Copy className="h-3 w-3" /> Duplicate
                </button>
                {p.status === "published" ? (
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => updateStatus(p.id, "draft")}
                    className="text-[#A5A5A5] hover:text-[#F4F4F4]"
                  >
                    Unpublish
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => updateStatus(p.id, "published")}
                    className="text-[#66C792] hover:underline"
                  >
                    Publish
                  </button>
                )}
                {p.status !== "archived" ? (
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => updateStatus(p.id, "archived")}
                    className="text-[#A5A5A5] hover:text-[#F4F4F4]"
                  >
                    Archive
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => updateStatus(p.id, "draft")}
                    className="text-[#C65D25]"
                  >
                    Restore
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => deletePrompt(p)}
                  className="inline-flex items-center gap-1 text-[#E07A68] hover:underline"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
