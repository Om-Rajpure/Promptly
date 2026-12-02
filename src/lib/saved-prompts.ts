"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "promptly_saved_slugs_v1";
const EVENT_NAME = "promptly-saved-changed";

export function readSavedSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function writeSavedSlugs(slugs: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const unique = Array.from(new Set(slugs));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: unique }));
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleSavedSlug(slug: string): boolean {
  const current = readSavedSlugs();
  const exists = current.includes(slug);
  const next = exists
    ? current.filter((s) => s !== slug)
    : [slug, ...current];
  writeSavedSlugs(next);
  return !exists;
}

export function useSavedSlugs() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSlugs(readSavedSlugs());
    setHydrated(true);

    const onSync = () => setSlugs(readSavedSlugs());
    window.addEventListener(EVENT_NAME, onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener(EVENT_NAME, onSync);
      window.removeEventListener("storage", onSync);
    };
  }, []);

  return {
    slugs,
    hydrated,
    count: slugs.length,
    isSaved: (slug: string) => slugs.includes(slug),
    toggle: (slug: string) => toggleSavedSlug(slug),
    clearAll: () => writeSavedSlugs([])
  };
}
