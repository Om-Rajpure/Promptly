import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";

export interface AuthenticatedAdmin {
  userId: string;
  email: string | undefined;
  role: "owner" | "admin";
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

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["owner", "admin"])
    .maybeSingle();

  if (profileError || !profile) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    role: profile.role as "owner" | "admin"
  };
}

export async function requireAdminPage(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

/**
 * Lightweight in-memory sliding-window rate limiter for authentication attempts.
 */
const loginAttemptMap = new Map<string, { count: number; resetAt: number }>();

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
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
