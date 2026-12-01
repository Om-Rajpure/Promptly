"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/validation";
import type { Category } from "@/types/database";

export function CategoriesManager({
  initialCategories
}: {
  initialCategories: Category[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(
    initialCategories.length + 1
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  function startEdit(c: Category) {
    setEditingId(c.id);
    setName(c.name);
    setSlug(c.slug);
    setDescription(c.description ?? "");
    setDisplayOrder(c.display_order);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setDisplayOrder(categories.length + 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const payload = {
      name,
      slug: slug || slugify(name),
      description: description || null,
      display_order: Number(displayOrder) || 0
    };

    const url = editingId
      ? `/api/admin/categories/${editingId}`
      : "/api/admin/categories";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to save category");
      return;
    }

    if (editingId) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editingId ? { ...c, ...json.category } : c))
      );
    } else {
      setCategories((prev) => [...prev, { ...json.category, prompt_count: 0 }]);
    }
    resetForm();
    router.refresh();
  }

  async function handleDelete(c: Category) {
    setError("");
    if (!confirm(`Delete category "${c.name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${c.id}`, {
      method: "DELETE"
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Unable to delete category");
      return;
    }
    setCategories((prev) => prev.filter((item) => item.id !== c.id));
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#F4F4F4]">
          Categories
        </h1>
        <p className="text-xs text-[#A5A5A5]">
          Organize navigation order, descriptions, and URLs. Categories with active prompts cannot be deleted until reassigned.
        </p>
      </div>

      {error && (
        <div className="border border-[#E07A68]/60 bg-[#E07A68]/10 px-4 py-2.5 text-xs text-[#E07A68]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="archival-card space-y-3 p-4 lg:col-span-4"
        >
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C65D25]">
            {editingId ? "Edit Category" : "Create Category"}
          </h2>
          <div>
            <label className="mb-1 block text-xs text-[#A5A5A5]">Name</label>
            <input
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-xs text-[#F4F4F4]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A5A5A5]">Slug</label>
            <input
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 font-mono text-xs text-[#A5A5A5]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A5A5A5]">
              Display Order
            </label>
            <input
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 font-mono text-xs text-[#F4F4F4]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A5A5A5]">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-2.5 text-xs text-[#F4F4F4]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="min-h-[40px] flex-1 rounded-[2px] bg-[#C65D25] text-xs font-semibold text-[#F4F4F4]"
            >
              {editingId ? "Update Category" : "Add Category"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[40px] rounded-[2px] border border-[#414141] px-3 text-xs text-[#A5A5A5]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="archival-card divide-y divide-[#414141] lg:col-span-8">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[#A5A5A5]">
                    #{c.display_order}
                  </span>
                  <span className="font-medium text-[#F4F4F4]">{c.name}</span>
                  <span className="font-mono text-[11px] text-[#A5A5A5]">
                    ({c.prompt_count ?? 0} prompts)
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[#A5A5A5]">
                  /categories/{c.slug}
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="text-[#C65D25] hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c)}
                  className="text-[#E07A68] hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
