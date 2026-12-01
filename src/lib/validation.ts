import { z } from "zod";

export const ALLOWED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif"
] as const;

export const ALLOWED_VIDEO_MIMES = ["video/mp4", "video/webm"] as const;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const promptPayloadSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().min(10, "Short description is required").max(400),
  prompt_content: z.string().trim().min(10, "Prompt content is required").max(12000),
  media_type: z.enum(["photo", "video"]),
  media_url: z.string().trim().min(1, "Media URL is required").max(1000),
  thumbnail_url: z.string().trim().max(1000).nullable().optional(),
  category_id: z.string().uuid("Valid category ID is required"),
  ai_tools: z.array(z.string().trim().min(1)).min(1, "Select at least one AI tool"),
  aspect_ratio: z.enum(["1:1", "4:5", "3:4", "9:16", "16:9", "Other"]),
  instructions: z.string().trim().max(2000).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  status: z.enum(["draft", "published", "scheduled", "archived"]),
  is_featured: z.boolean().default(false),
  seo_title: z.string().trim().max(160).nullable().optional(),
  seo_description: z.string().trim().max(320).nullable().optional(),
  og_image_url: z.string().trim().max(1000).nullable().optional(),
  canonical_url: z.string().trim().max(500).nullable().optional(),
  published_at: z.string().datetime({ offset: true }).nullable().optional()
});

export const categoryPayloadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(400).nullable().optional(),
  thumbnail_url: z.string().trim().max(1000).nullable().optional(),
  display_order: z.number().int().min(0).max(999).default(0)
});

export const siteSettingsSchema = z.object({
  site_name: z.string().trim().min(1).max(80),
  brand_lockup: z.string().trim().min(1).max(80),
  tagline: z.string().trim().min(1).max(160),
  instagram_handle: z.string().trim().max(80),
  instagram_url: z.string().trim().url().or(z.literal("")),
  contact_email: z.string().trim().email().or(z.literal("")),
  about_content: z.string().trim().max(6000),
  privacy_content: z.string().trim().max(10000),
  terms_content: z.string().trim().max(10000)
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(10).max(3000)
});

export const analyticsEventSchema = z.object({
  prompt_id: z.string().uuid(),
  event_type: z.enum(["view", "copy", "share"])
});
