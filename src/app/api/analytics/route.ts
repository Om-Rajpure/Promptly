import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { analyticsEventSchema } from "@/lib/validation";
import { isServiceRoleConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const BOT_UA_REGEX = /bot|crawler|spider|slurp|bingpreview|lighthouse|headless|curl|wget|python/i;

export async function POST(request: NextRequest) {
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

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
  const salt = process.env.ANALYTICS_SALT || "promptly-default-salt";
  const dayBucket = new Date().toISOString().slice(0, 10);
  const sessionHash = createHash("sha256")
    .update(`${ip}:${ua}:${salt}:${dayBucket}`)
    .digest("hex")
    .slice(0, 32);

  // Deduplicate repeated events from the same session within short window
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
    return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
  }

  return NextResponse.json({ recorded: true });
}
