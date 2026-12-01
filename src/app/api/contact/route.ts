import { NextResponse, type NextRequest } from "next/server";
import { contactMessageSchema } from "@/lib/validation";
import { isServiceRoleConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database storage is not connected yet. Connect Supabase in .env.local to store contact inquiries."
      },
      { status: 503 }
    );
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { error } = await adminClient.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not save message" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
