import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { isPayloadTooLarge, verifySameOrigin } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { categoryPayloadSchema, uuidSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  if (isPayloadTooLarge(request, 32768)) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = categoryPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await client
    .from("categories")
    .update(parsed.data)
    .eq("id", parsedId.data)
    .select("*")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "A category with this slug already exists." },
        { status: 409 }
      );
    }
    console.error("Category update error:", error.message);
    return NextResponse.json(
      { error: "Failed to update category." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/categories");
  revalidatePath(`/categories/${data.slug}`);
  revalidatePath("/sitemap.xml");
  return NextResponse.json(
    { category: data },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { count } = await client
    .from("prompts")
    .select("id", { count: "exact", head: true })
    .eq("category_id", parsedId.data);

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete category while ${count} prompt(s) are assigned to it. Reassign those prompts first.`
      },
      { status: 409 }
    );
  }

  const { error } = await client.from("categories").delete().eq("id", parsedId.data);
  if (error) {
    console.error("Category delete error:", error.message);
    return NextResponse.json(
      { error: "Failed to delete category." },
      { status: 500 }
    );
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/categories");
  revalidatePath("/sitemap.xml");
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
