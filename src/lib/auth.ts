import type { SupabaseClient, User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./supabase/config";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient
} from "./supabase/server";

export interface AuthenticatedAdmin {
  userId: string;
  email: string | undefined;
  role: "owner" | "admin";
}

/**
 * Resolves an authenticated Supabase user's admin role from `admin_profiles`,
 * auto-provisioning the `owner` profile for a verified `ADMIN_OWNER_EMAIL`.
 */
export async function resolveAdminRole(
  user: User,
  supabase: SupabaseClient
): Promise<"owner" | "admin" | null> {
  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["owner", "admin"])
    .maybeSingle();

  if (!profileError && profile) {
    return profile.role as "owner" | "admin";
  }

  const configuredOwnerEmail = process.env.ADMIN_OWNER_EMAIL?.trim().toLowerCase();
  if (
    configuredOwnerEmail &&
    user.email?.toLowerCase() === configuredOwnerEmail &&
    Boolean(user.email_confirmed_at)
  ) {
    // Auto-bootstrap owner row in admin_profiles once migrations are applied
    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      await adminClient
        .from("admin_profiles")
        .upsert({ user_id: user.id, role: "owner" }, { onConflict: "user_id" });
    }
    return "owner";
  }

  return null;
}

/**
 * Verifies Supabase Auth session and server-side admin_profiles role membership.
 * Returns null if unauthenticated, unauthorized, or if Supabase is not configured.
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const role = await resolveAdminRole(user, supabase);
  if (!role) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    role
  };
}

export async function requireAdminPage(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/om-admin/login");
  }
  return admin;
}

/**
 * Lightweight in-memory sliding-window rate limiter for authentication attempts.
 */
const loginAttemptMap = new Map<string, { count: number; resetAt: number }>();

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 8;

  const existing = loginAttemptMap.get(key);
  if (!existing || existing.resetAt <= now) {
    loginAttemptMap.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
    };
  }

  existing.count += 1;
  loginAttemptMap.set(key, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clearLoginRateLimit(key: string): void {
  loginAttemptMap.delete(key);
}
