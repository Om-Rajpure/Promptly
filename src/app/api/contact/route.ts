import { NextResponse, type NextRequest } from "next/server";
import {
  checkSlidingRateLimit,
  getTrustedClientIp,
  isPayloadTooLarge,
  verifySameOrigin
} from "@/lib/security";
import { isServiceRoleConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { contactMessageSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  if (isPayloadTooLarge(request, 16384)) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  const ip = getTrustedClientIp(request);
  const rate = checkSlidingRateLimit("contact-form", ip, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many submissions. Please try again in ${rate.retryAfterSeconds} seconds.`
      },
      { status: 429 }
    );
  }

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
      { error: "Contact storage is temporarily unavailable." },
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
    console.error("Contact submission error:", error.message);
    return NextResponse.json(
      { error: "Could not save message" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
