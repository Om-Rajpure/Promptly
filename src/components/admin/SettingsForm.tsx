"use client";

import { useState } from "react";
import type { SiteSettings } from "@/types/database";

export function SettingsForm({
  initialSettings
}: {
  initialSettings: SiteSettings;
}) {
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setError("");

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to save settings");
    } else {
      setMsg("Website settings updated.");
    }
    setSaving(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-[860px] space-y-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4F4F4]">
            Website Settings
          </h1>
          <p className="text-xs text-[#A5A5A5]">
            Configure public contact details, Instagram links, and editorial legal copy.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[42px] rounded-[2px] bg-[#C65D25] px-5 text-xs font-semibold text-[#F4F4F4]"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {error && (
        <div className="border border-[#E07A68]/60 bg-[#E07A68]/10 px-4 py-2.5 text-xs text-[#E07A68]">
          {error}
        </div>
      )}
      {msg && (
        <div className="border border-[#3E8E63]/60 bg-[#3E8E63]/15 px-4 py-2.5 text-xs text-[#66C792]">
          {msg}
        </div>
      )}

      <div className="archival-card space-y-4 p-5 text-xs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[#A5A5A5]">Instagram Handle</label>
            <input
              value={form.instagram_handle}
              onChange={(e) =>
                setForm({ ...form, instagram_handle: e.target.value })
              }
              className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-[#F4F4F4]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[#A5A5A5]">Instagram URL</label>
            <input
              value={form.instagram_url}
              onChange={(e) =>
                setForm({ ...form, instagram_url: e.target.value })
              }
              className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-[#F4F4F4]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[#A5A5A5]">
              Public Contact Email (optional)
            </label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) =>
                setForm({ ...form, contact_email: e.target.value })
              }
              className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-[#F4F4F4]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[#A5A5A5]">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="min-h-[40px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-[#F4F4F4]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[#A5A5A5]">About Page Copy</label>
          <textarea
            rows={4}
            value={form.about_content}
            onChange={(e) =>
              setForm({ ...form, about_content: e.target.value })
            }
            className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-3 text-[#F4F4F4]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[#A5A5A5]">Privacy Policy Copy</label>
          <textarea
            rows={4}
            value={form.privacy_content}
            onChange={(e) =>
              setForm({ ...form, privacy_content: e.target.value })
            }
            className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-3 text-[#F4F4F4]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[#A5A5A5]">Terms of Use Copy</label>
          <textarea
            rows={4}
            value={form.terms_content}
            onChange={(e) =>
              setForm({ ...form, terms_content: e.target.value })
            }
            className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-3 text-[#F4F4F4]"
          />
        </div>
      </div>
    </form>
  );
}
