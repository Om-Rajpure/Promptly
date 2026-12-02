import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { isPayloadTooLarge, verifySameOrigin } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { siteSettingsSchema } from "@/lib/validation";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = createSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data } = await client
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return NextResponse.json(
    { settings: data },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest) {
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

  const parsed = siteSettingsSchema.safeParse(body);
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
    .from("site_settings")
    .upsert({ id: 1, ...parsed.data })
    .select("*")
    .single();

  if (error) {
    console.error("Settings update error:", error.message);
    return NextResponse.json(
      { error: "Failed to save website settings." },
      { status: 500 }
    );
  }

  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/privacy");
  revalidatePath("/terms");

  return NextResponse.json(
    { settings: data },
    { headers: { "Cache-Control": "no-store" } }
  );
}
