export type MediaType = "photo" | "video";
export type PromptStatus = "draft" | "published" | "scheduled" | "archived";
export type AnalyticsEventType = "view" | "copy" | "share";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  display_order: number;
  created_at: string;
  prompt_count?: number;
}

export interface Prompt {
  id: string;
  title: string;
  slug: string;
  description: string;
  prompt_content: string;
  media_type: MediaType;
  media_url: string;
  thumbnail_url: string | null;
  category_id: string;
  ai_tools: string[];
  aspect_ratio: string;
  instructions: string | null;
  tags: string[];
  status: PromptStatus;
  is_featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  canonical_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PromptWithCategory extends Prompt {
  category: Pick<Category, "id" | "name" | "slug">;
  views_count?: number;
  copies_count?: number;
  shares_count?: number;
}

export interface MediaAsset {
  id: string;
  storage_path: string;
  public_url: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  media_type: "photo" | "video" | "poster";
  created_at: string;
  usage_count?: number;
}

export interface PlatformStats {
  total_prompts: number;
  photo_prompts: number;
  video_prompts: number;
  total_copies: number;
  total_views: number;
  is_database_connected: boolean;
}

export interface SiteSettings {
  id: number;
  site_name: string;
  brand_lockup: string;
  tagline: string;
  instagram_handle: string;
  instagram_url: string;
  contact_email: string;
  about_content: string;
  privacy_content: string;
  terms_content: string;
  updated_at: string;
}
