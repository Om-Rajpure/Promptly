"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock } from "lucide-react";
import { PromptlyBrandLockup } from "@/components/brand/PromptlyLogo";

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
}

export function AdminLoginForm({ supabaseConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabaseConfigured) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      router.push("/om-admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="archival-card w-full max-w-[440px] space-y-5 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#414141] pb-4">
        <Link href="/" aria-label="OS7 × Promptly — Home">
          <PromptlyBrandLockup variant="dark" showOs7Prefix size="sm" />
        </Link>
        <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#A5A5A5]">
          <Lock className="h-3 w-3 text-[#C65D25]" aria-hidden="true" />
          Protected
        </span>
      </div>

      <div className="space-y-1">
        <h1 className="font-sans text-xl font-bold text-[#F4F4F4]">
          Owner Sign In
        </h1>
        <p className="text-xs leading-relaxed text-[#A5A5A5]">
          Verified via Supabase Auth, server-side role checks, and rate limiting.
        </p>
      </div>

      {!supabaseConfigured && (
        <div className="rounded-[8px] border border-[#C65D25]/60 bg-[#C65D25]/10 p-3.5 text-xs leading-relaxed text-[#F4F4F4]">
          <p className="font-semibold text-[#C65D25]">
            Supabase credentials not configured yet
          </p>
          <p className="mt-1 text-[#A5A5A5]">
            Add <code className="text-[#F4F4F4]">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="text-[#F4F4F4]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
            <code className="text-[#F4F4F4]">SUPABASE_SERVICE_ROLE_KEY</code> to{" "}
            <code className="text-[#F4F4F4]">.env.local</code>, apply{" "}
            <code className="text-[#F4F4F4]">supabase/migrations/*.sql</code>, and
            register your owner account in <code className="text-[#F4F4F4]">admin_profiles</code>.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block font-mono text-[10.5px] uppercase tracking-wider text-[#A5A5A5]"
          >
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            disabled={!supabaseConfigured || loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@os7.in"
            className="min-h-[44px] w-full rounded-[8px] border border-[#414141] bg-[#202020] px-3 text-sm text-[#F4F4F4] placeholder-[#A5A5A5]/50 outline-none focus:border-[#C65D25] disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block font-mono text-[10.5px] uppercase tracking-wider text-[#A5A5A5]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              disabled={!supabaseConfigured || loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[44px] w-full rounded-[8px] border border-[#414141] bg-[#202020] pl-3 pr-11 text-sm text-[#F4F4F4] placeholder-[#A5A5A5]/50 outline-none focus:border-[#C65D25] disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#A5A5A5] hover:text-[#F4F4F4]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-[#E07A68]" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!supabaseConfigured || loading}
          className="min-h-[44px] w-full rounded-[8px] bg-[#C65D25] text-sm font-semibold text-[#F4F4F4] transition-colors hover:bg-[#D86E34] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Authenticating..." : "Sign In to Admin CMS →"}
        </button>
      </form>

      <div className="flex items-center justify-between border-t border-[#414141] pt-3 text-xs text-[#A5A5A5]">
        <span>Supabase Auth + Role Check</span>
        <Link href="/" className="text-[#E9A66B] hover:underline">
          ← Public Site
        </Link>
      </div>
    </div>
  );
}
