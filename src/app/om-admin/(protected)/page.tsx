import Image from "next/image";
import Link from "next/link";
import { getAdminOverviewStats } from "@/lib/admin-data";
import { getPromptPreviewImage } from "@/lib/security";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const stats = await getAdminOverviewStats();

  return (
    <div className="mx-auto max-w-[1160px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-sans text-2xl font-bold text-[#F4F4F4]">
            Overview
          </h1>
          <p className="text-xs text-[#A5A5A5]">
            Live database metrics across published prompts, drafts, and visitor engagement.
          </p>
        </div>
        <Link
          href="/om-admin/prompts/new"
          className="flex min-h-[42px] items-center rounded-[8px] bg-[#C65D25] px-4 text-xs font-semibold text-[#F4F4F4] transition hover:bg-[#D86E34]"
        >
          + Add New Prompt
        </Link>
      </div>

      {!stats.schemaReady && (
        <div className="rounded-[10px] border border-[#C65D25]/60 bg-[#C65D25]/10 p-4 text-xs leading-relaxed text-[#F4F4F4]">
          <p className="font-semibold text-[#E9A66B]">
            {stats.schemaErrorCode === "42501"
              ? "Supabase table grants missing (Error 42501: permission denied)"
              : "Supabase database tables are not initialized yet"}
          </p>
          <p className="mt-1 text-[#A5A5A5]">
            {stats.schemaErrorCode === "42501" ? (
              <>
                Your tables exist, but PostgreSQL role grants need to be applied. Run{" "}
                <code className="text-[#F4F4F4]">supabase/migrations/003_fix_grants.sql</code>{" "}
                in your Supabase SQL Editor, then refresh this page.
              </>
            ) : (
              <>
                Open your Supabase SQL Editor and execute{" "}
                <code className="text-[#F4F4F4]">supabase/migrations/001_initial_schema.sql</code>,{" "}
                <code className="text-[#F4F4F4]">supabase/migrations/002_rls_and_storage.sql</code>, and{" "}
                <code className="text-[#F4F4F4]">supabase/seed.sql</code> in order to enable full CMS storage and analytics.
              </>
            )}
          </p>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Total Prompts",
            value: stats.totalPrompts,
            sub: `${stats.publishedPrompts} published · ${stats.draftPrompts} draft`
          },
          {
            label: "Photo / Video",
            value: `${stats.photoPrompts} / ${stats.videoPrompts}`,
            sub: "Media breakdown"
          },
          {
            label: "Total Views",
            value: stats.totalViews,
            sub: "Deduplicated page views"
          },
          {
            label: "Total Copies",
            value: stats.totalCopies,
            sub: `${stats.totalShares} shares recorded`
          }
        ].map((card) => (
          <div key={card.label} className="archival-card space-y-1 p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A5]">
              {card.label}
            </div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#F4F4F4]">
              {card.value}
            </div>
            <div className="text-[11px] text-[#A5A5A5]">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recent Activity */}
        <section className="archival-card space-y-3 p-4">
          <div className="flex items-center justify-between border-b border-[#414141] pb-2.5">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F4F4]">
              Recent Activity
            </h2>
            <Link
              href="/om-admin/prompts"
              className="text-xs text-[#C65D25] hover:underline"
            >
              Manage All →
            </Link>
          </div>
          {stats.recentPrompts.length > 0 ? (
            <div className="divide-y divide-[#414141]">
              {stats.recentPrompts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-10 w-8 shrink-0 overflow-hidden border border-[#414141] bg-[#1A1A1A]">
                      <Image
                        src={getPromptPreviewImage(p)}
                        alt={p.title}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#F4F4F4]">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-[#A5A5A5]">
                        {p.category.name} · {p.status}
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/om-admin/prompts/${p.id}`}
                    className="shrink-0 text-[#C65D25] hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-xs text-[#A5A5A5]">
              No prompts in database yet.
            </p>
          )}
        </section>

        {/* Most Copied Prompts */}
        <section className="archival-card space-y-3 p-4">
          <div className="flex items-center justify-between border-b border-[#414141] pb-2.5">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F4F4]">
              Most Copied Prompts
            </h2>
            <Link
              href="/om-admin/analytics"
              className="text-xs text-[#C65D25] hover:underline"
            >
              Full Analytics →
            </Link>
          </div>
          {stats.topCopied.length > 0 ? (
            <div className="divide-y divide-[#414141]">
              {stats.topCopied.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[#F4F4F4]">
                      {p.title}
                    </div>
                    <div className="text-[11px] text-[#A5A5A5]">
                      {p.category.name} · {p.media_type}
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono">
                    <div className="text-[#C65D25]">{p.copies_count} copies</div>
                    <div className="text-[10.5px] text-[#A5A5A5]">
                      {p.views_count} views
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-xs text-[#A5A5A5]">
              Analytics will populate as visitors view and copy prompts.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
