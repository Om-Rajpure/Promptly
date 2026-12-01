import { notFound } from "next/navigation";
import { PromptEditorForm } from "@/components/admin/PromptEditorForm";
import { getAdminCategories, getAdminPromptById } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function EditPromptPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [prompt, categories] = await Promise.all([
    getAdminPromptById(id),
    getAdminCategories()
  ]);

  if (!prompt) {
    notFound();
  }

  return <PromptEditorForm categories={categories} initialPrompt={prompt} />;
}
