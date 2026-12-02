import type { MetadataRoute } from "next";
import { getAllPublishedSlugs, getCategories } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [prompts, categories] = await Promise.all([
    getAllPublishedSlugs(),
    getCategories()
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${siteUrl}/explore`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/categories`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.3 }
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${siteUrl}/categories/${cat.slug}`,
    changeFrequency: "weekly",
    priority: 0.8
  }));

  const promptRoutes: MetadataRoute.Sitemap = prompts.map((p) => ({
    url: `${siteUrl}/prompts/${p.slug}`,
    lastModified: p.updated_at,
    changeFrequency: "weekly",
    priority: 0.85
  }));

  return [...staticRoutes, ...categoryRoutes, ...promptRoutes];
}
