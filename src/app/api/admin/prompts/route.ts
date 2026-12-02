import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { isPayloadTooLarge, verifySameOrigin } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { promptPayloadSchema } from "@/lib/validation";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await client
    .from("prompts")
    .select("*, category:categories(id, name, slug)")
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Admin prompts list error:", error.message);
    return NextResponse.json(
      { error: "Failed to load prompts." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { prompts: data ?? [] },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = promptPayloadSchema.safeParse(body);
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

  const payload = parsed.data;
  const publishedAt =
    payload.status === "published"
      ? payload.published_at || new Date().toISOString()
      : payload.published_at ?? null;

  const { data, error } = await client
    .from("prompts")
    .insert({
      ...payload,
      published_at: publishedAt
    })
    .select("*")
    .single();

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
    console.error("Prompt create error:", error.message);
    return NextResponse.json(
      { error: "Failed to create prompt." },
      { status: 500 }
    );
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/categories");
  revalidatePath(`/prompts/${data.slug}`);
  revalidatePath("/sitemap.xml");

  return NextResponse.json(
    { prompt: data },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
