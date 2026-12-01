import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { promptPayloadSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Service role missing" }, { status: 503 });
  }

  const { data, error } = await client
    .from("prompts")
    .select("*, category:categories(id, name, slug)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  return NextResponse.json({ prompt: data });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Service role missing" }, { status: 503 });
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
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    revalidatePath("/");
    revalidatePath("/explore");
    revalidatePath(`/prompts/${data.slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ prompt: data });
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
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    const status = error.code === "23505" ? 409 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath(`/prompts/${data.slug}`);
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ prompt: data });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Service role missing" }, { status: 503 });
  }

  const { data: existing } = await client
    .from("prompts")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await client.from("prompts").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  revalidatePath("/explore");
  if (existing?.slug) {
    revalidatePath(`/prompts/${existing.slug}`);
  }
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true });
}
