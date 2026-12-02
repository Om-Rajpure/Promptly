import type { SupabaseClient, User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { checkSlidingRateLimit, clearSlidingRateLimit } from "./security";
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
 * auto-provisioning the `owner` profile for a verified `ADMIN_OWNER_EMAIL` only
 * when no existing profile row explicitly overrides it.
 */
export async function resolveAdminRole(
  user: User,
  supabase: SupabaseClient
): Promise<"owner" | "admin" | null> {
  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profileError && profile) {
    if (profile.role === "owner" || profile.role === "admin") {
      return profile.role;
    }
    return null;
  }

  const configuredOwnerEmail = process.env.ADMIN_OWNER_EMAIL?.trim().toLowerCase();
  if (
    configuredOwnerEmail &&
    user.email?.toLowerCase() === configuredOwnerEmail &&
    Boolean(user.email_confirmed_at)
  ) {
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

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  return checkSlidingRateLimit("auth-login", key, 8, 15 * 60 * 1000);
}

export function clearLoginRateLimit(key: string): void {
  clearSlidingRateLimit("auth-login", key);
}
