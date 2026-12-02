import { PromptEditorForm } from "@/components/admin/PromptEditorForm";
import { getAdminCategories } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function NewPromptPage() {
  const categories = await getAdminCategories();
  return <PromptEditorForm categories={categories} />;
}
