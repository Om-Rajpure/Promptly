import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  checkSlidingRateLimit,
  getTrustedClientIp,
  isPayloadTooLarge,
  verifySameOrigin
} from "@/lib/security";
import { isServiceRoleConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { analyticsEventSchema } from "@/lib/validation";

const BOT_UA_REGEX = /bot|crawler|spider|slurp|bingpreview|lighthouse|headless|curl|wget|python/i;

function getAnalyticsSalt(): string {
  const configured = process.env.ANALYTICS_SALT?.trim();
  if (configured && configured !== "change-this-to-a-random-32-character-secret") {
    return configured;
  }
  const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  return createHash("sha256").update(`promptly-salt:${secretKey}`).digest("hex");
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  if (isPayloadTooLarge(request, 2048)) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  const ip = getTrustedClientIp(request);
  const rate = checkSlidingRateLimit("analytics-ip", ip, 60, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ recorded: false, reason: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event payload" }, { status: 400 });
  }

  const ua = request.headers.get("user-agent") ?? "";
  if (BOT_UA_REGEX.test(ua)) {
    return NextResponse.json({ recorded: false, reason: "filtered" });
  }

  if (!isServiceRoleConfigured()) {
    return NextResponse.json({ recorded: false, reason: "unconfigured" });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ recorded: false, reason: "unconfigured" });
  }

  // Only record analytics for genuinely published prompts
  const nowIso = new Date().toISOString();
  const { data: publishedPrompt } = await adminClient
    .from("prompts")
    .select("id")
    .eq("id", parsed.data.prompt_id)
    .eq("status", "published")
    .or(`published_at.is.null,published_at.lte.${nowIso}`)
    .maybeSingle();

  if (!publishedPrompt) {
    return NextResponse.json({ recorded: false, reason: "not_published" });
  }

  const salt = getAnalyticsSalt();
  const dayBucket = new Date().toISOString().slice(0, 10);
  const sessionHash = createHash("sha256")
    .update(`${ip}:${salt}:${dayBucket}`)
    .digest("hex")
    .slice(0, 32);

  // Deduplicate repeated events from the same IP+day within short window
  const windowMinutes = parsed.data.event_type === "view" ? 15 : 1;
  const since = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();

  const { data: recent } = await adminClient
    .from("prompt_analytics")
    .select("id")
    .eq("prompt_id", parsed.data.prompt_id)
    .eq("event_type", parsed.data.event_type)
    .eq("session_hash", sessionHash)
    .gte("created_at", since)
    .limit(1);

  if (recent && recent.length > 0) {
    return NextResponse.json({ recorded: false, reason: "deduplicated" });
  }

  const { error } = await adminClient.from("prompt_analytics").insert({
    prompt_id: parsed.data.prompt_id,
    event_type: parsed.data.event_type,
    session_hash: sessionHash
  });

  if (error) {
    console.error("Analytics insert error:", error.message);
    return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
  }

  return NextResponse.json({ recorded: true });
}
