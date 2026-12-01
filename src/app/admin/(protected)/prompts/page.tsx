import { PromptsManager } from "@/components/admin/PromptsManager";
import { getAdminAllPrompts, getAdminCategories } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminPromptsPage() {
  const [prompts, categories] = await Promise.all([
    getAdminAllPrompts(),
    getAdminCategories()
  ]);

  return <PromptsManager initialPrompts={prompts} categories={categories} />;
}
