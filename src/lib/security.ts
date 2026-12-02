import type { NextRequest } from "next/server";
import { getSiteUrl } from "./supabase/config";

interface RateBucketEntry {
  count: number;
  resetAt: number;
}

const rateLimitStores = new Map<string, Map<string, RateBucketEntry>>();
const MAX_KEYS_PER_BUCKET = 2000;

/**
 * Bounded sliding-window rate limiter with automatic pruning of expired entries.
 */
export function checkSlidingRateLimit(
  bucketName: string,
  key: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  let store = rateLimitStores.get(bucketName);
  if (!store) {
    store = new Map<string, RateBucketEntry>();
    rateLimitStores.set(bucketName, store);
  }

  // Prune expired entries when store grows to prevent unbounded memory growth
  if (store.size >= MAX_KEYS_PER_BUCKET) {
    for (const [k, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(k);
      }
    }
    // If still at cap, evict oldest entry
    if (store.size >= MAX_KEYS_PER_BUCKET) {
      const oldestKey = store.keys().next().value;
      if (oldestKey !== undefined) {
        store.delete(oldestKey);
      }
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
    };
  }

  existing.count += 1;
  store.set(key, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clearSlidingRateLimit(bucketName: string, key: string): void {
  rateLimitStores.get(bucketName)?.delete(key);
}

/**
 * Extracts the most reliable client IP available from platform/proxy headers.
 * Prefers Vercel's non-spoofable headers before falling back to x-forwarded-for.
 */
export function getTrustedClientIp(request: NextRequest): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }

  return "local";
}

/**
 * Validates that state-changing requests originate from the application's own origin.
 * Blocks cross-site browser CSRF requests via Sec-Fetch-Site, Origin, and Referer checks.
 */
export function verifySameOrigin(request: NextRequest): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return false;
  }

  const allowedOrigins = new Set<string>([request.nextUrl.origin]);
  try {
    allowedOrigins.add(new URL(getSiteUrl()).origin);
  } catch {
    // Ignore malformed configured site URL
  }

  const origin = request.headers.get("origin");
  if (origin) {
    return allowedOrigins.has(origin);
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return allowedOrigins.has(refOrigin);
    } catch {
      return false;
    }
  }

  return true;
}

/**
 * Checks raw Content-Length to reject oversized JSON payloads early.
 */
export function isPayloadTooLarge(
  request: NextRequest,
  maxBytes: number
): boolean {
  const raw = request.headers.get("content-length");
  if (!raw) return false;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > maxBytes;
}

/**
 * Serializes JSON-LD safely for embedding inside <script type="application/ld+json">.
 * Escapes `<`, `>`, `&`, and Unicode line separators to prevent </script> XSS breakouts.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Strips PostgREST filter DSL metacharacters so user search input cannot inject
 * extra `.or()` clauses or break logic-tree parsing.
 */
export function sanitizePostgrestSearch(input: string, maxLen = 100): string {
  return input
    .trim()
    .slice(0, maxLen)
    .replace(/[%_\\,(){}"':;]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Validates that a link href uses only safe http(s) or relative path schemes.
 */
export function safeHref(raw: string | null | undefined, fallback = "#"): string {
  const val = raw?.trim();
  if (!val) return fallback;
  if (val.startsWith("/") && !val.startsWith("//")) return val;
  try {
    const parsed = new URL(val);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

/**
 * Validates that media_url / thumbnail_url / og_image_url is a relative path
 * (e.g. `/demo/...`) or an `https://` URL (blocking `javascript:`, `data:`, `file:`).
 */
export function isSafeMediaUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return !/[\s<>"'`]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeHttpUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Inspects file magic bytes and returns the canonical safe extension if the binary
 * signature matches the declared MIME type; returns null if spoofed or unsupported.
 */
export function verifyFileMagicBytes(
  buffer: Buffer,
  declaredMime: string
): string | null {
  if (buffer.length < 12) return null;

  switch (declaredMime) {
    case "image/jpeg": {
      if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return "jpg";
      }
      return null;
    }
    case "image/png": {
      const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
      if (pngSig.every((byte, idx) => buffer[idx] === byte)) {
        return "png";
      }
      return null;
    }
    case "image/webp": {
      const riff = buffer.subarray(0, 4).toString("ascii");
      const webp = buffer.subarray(8, 12).toString("ascii");
      if (riff === "RIFF" && webp === "WEBP") {
        return "webp";
      }
      return null;
    }
    case "image/avif": {
      const ftyp = buffer.subarray(4, 8).toString("ascii");
      const brand = buffer.subarray(8, 12).toString("ascii");
      if (ftyp === "ftyp" && (brand === "avif" || brand === "avis" || brand === "mif1")) {
        return "avif";
      }
      return null;
    }
    case "video/mp4": {
      const ftyp = buffer.subarray(4, 8).toString("ascii");
      const brand = buffer.subarray(8, 12).toString("ascii");
      const allowedBrands = new Set([
        "mp41",
        "mp42",
        "isom",
        "iso2",
        "iso5",
        "iso6",
        "avc1",
        "M4V ",
        "mmp4",
        "qt  "
      ]);
      if (ftyp === "ftyp" && allowedBrands.has(brand)) {
        return "mp4";
      }
      return null;
    }
    case "video/webm": {
      if (
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3
      ) {
        return "webm";
      }
      return null;
    }
    default:
      return null;
  }
}

/**
 * Strips path separators and control characters from an uploaded filename for safe DB metadata storage.
 */
export function sanitizeDisplayFilename(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "upload";
  const cleaned = base.replace(/[^\w.\- ]+/g, "_").trim();
  return (cleaned || "upload").slice(0, 180);
}

/**
 * Resolves a safe display image URL for both photo and video prompts,
 * preferring thumbnail/image URLs and ignoring legacy .mp4/.webm stream URLs.
 */
export function getPromptPreviewImage(prompt: {
  media_url: string;
  thumbnail_url?: string | null;
  og_image_url?: string | null;
}): string {
  const isVideoFile = /\.(mp4|webm)(\?.*)?$/i.test(prompt.media_url);
  return (
    prompt.thumbnail_url ||
    (!isVideoFile ? prompt.media_url : null) ||
    prompt.og_image_url ||
    "/demo/cinematic-portrait-motion-poster.jpg"
  );
}
