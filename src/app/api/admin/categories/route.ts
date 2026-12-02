import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { isPayloadTooLarge, verifySameOrigin } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { categoryPayloadSchema } from "@/lib/validation";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const [{ data: categories }, { data: prompts }] = await Promise.all([
    client
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    client.from("prompts").select("category_id")
  ]);

  const counts = new Map<string, number>();
  (prompts ?? []).forEach((p) => {
    counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
  });

  const enriched = (categories ?? []).map((c) => ({
    ...c,
    prompt_count: counts.get(c.id) ?? 0
  }));

  return NextResponse.json(
    { categories: enriched },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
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
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "A category with this slug already exists." },
        { status: 409 }
      );
    }
    console.error("Category insert error:", error.message);
    return NextResponse.json(
      { error: "Failed to create category." },
      { status: 500 }
    );
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/categories");
  revalidatePath("/sitemap.xml");
  return NextResponse.json(
    { category: data },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
