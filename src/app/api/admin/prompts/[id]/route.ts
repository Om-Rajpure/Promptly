import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { isPayloadTooLarge, verifySameOrigin } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { promptPayloadSchema, uuidSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid prompt ID" }, { status: 400 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await client
    .from("prompts")
    .select("*, category:categories(id, name, slug)")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  return NextResponse.json(
    { prompt: data },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  if (isPayloadTooLarge(request, 65536)) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid prompt ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  // Support lightweight status-only patches (unpublish / publish / archive / restore)
  if (
    Object.keys(body).length === 1 &&
    typeof body.status === "string" &&
    ["draft", "published", "scheduled", "archived"].includes(body.status)
  ) {
    const updates: Record<string, unknown> = { status: body.status };
    if (body.status === "published") {
      updates.published_at = new Date().toISOString();
    }
    const { data, error } = await client
      .from("prompts")
      .update(updates)
      .eq("id", parsedId.data)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("Prompt status patch error:", error.message);
      return NextResponse.json(
        { error: "Failed to update prompt status." },
        { status: 500 }
      );
    }
    if (!data) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/explore");
    revalidatePath("/categories");
    revalidatePath(`/prompts/${data.slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json(
      { prompt: data },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = promptPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const { data, error } = await client
    .from("prompts")
    .update({
      ...payload,
      published_at:
        payload.status === "published"
          ? payload.published_at || new Date().toISOString()
          : payload.published_at ?? null
    })
    .eq("id", parsedId.data)
    .select("*")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "A prompt with this slug already exists." },
        { status: 409 }
      );
    }
    if (error.code === "23503") {
      return NextResponse.json(
        { error: "Selected category does not exist." },
        { status: 400 }
      );
    }
    console.error("Prompt update error:", error.message);
    return NextResponse.json(
      { error: "Failed to update prompt." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/categories");
  revalidatePath(`/prompts/${data.slug}`);
  revalidatePath("/sitemap.xml");

  return NextResponse.json(
    { prompt: data },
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
    return NextResponse.json({ error: "Invalid prompt ID" }, { status: 400 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data: existing } = await client
    .from("prompts")
    .select("slug")
    .eq("id", parsedId.data)
    .maybeSingle();

  const { error } = await client.from("prompts").delete().eq("id", parsedId.data);
  if (error) {
    console.error("Prompt delete error:", error.message);
    return NextResponse.json(
      { error: "Failed to delete prompt." },
      { status: 500 }
    );
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/categories");
  if (existing?.slug) {
    revalidatePath(`/prompts/${existing.slug}`);
  }
  revalidatePath("/sitemap.xml");

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
