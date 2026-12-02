import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  resolveAdminRole
} from "@/lib/auth";
import {
  getTrustedClientIp,
  isPayloadTooLarge,
  verifySameOrigin
} from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(6).max(200)
});

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  if (isPayloadTooLarge(request, 8192)) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Authentication service is not configured." },
      { status: 503 }
    );
  }

  const ip = getTrustedClientIp(request);
  const ipRate = checkLoginRateLimit(`ip:${ip}`);
  if (!ipRate.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Try again in ${ipRate.retryAfterSeconds} seconds.`
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid email and password are required." },
      { status: 400 }
    );
  }

  const emailKey = `acct:${parsed.data.email.toLowerCase()}`;
  const acctRate = checkLoginRateLimit(emailKey);
  if (!acctRate.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Try again in ${acctRate.retryAfterSeconds} seconds.`
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Auth unavailable" }, { status: 503 });
  }

  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password
    });

  if (authError || !authData.user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const role = await resolveAdminRole(authData.user, supabase);
  if (!role) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Account is not authorized for administrator access." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  clearLoginRateLimit(`ip:${ip}`);
  clearLoginRateLimit(emailKey);
  return NextResponse.json(
    { ok: true, role },
    { headers: { "Cache-Control": "no-store" } }
  );
}
