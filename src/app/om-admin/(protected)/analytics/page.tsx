import { getAdminAllPrompts, getAdminOverviewStats } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const [stats, prompts] = await Promise.all([
    getAdminOverviewStats(),
    getAdminAllPrompts()
  ]);

  const byCategory = new Map<
    string,
    { name: string; views: number; copies: number; count: number }
  >();

  prompts.forEach((p) => {
    const existing = byCategory.get(p.category.id) ?? {
      name: p.category.name,
      views: 0,
      copies: 0,
      count: 0
    };
    existing.views += p.views_count ?? 0;
    existing.copies += p.copies_count ?? 0;
    existing.count += 1;
    byCategory.set(p.category.id, existing);
  });

  const sortedPrompts = [...prompts].sort(
    (a, b) => (b.copies_count ?? 0) - (a.copies_count ?? 0)
  );

  return (
    <div className="mx-auto max-w-[1160px] space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#F4F4F4]">
          Analytics
        </h1>
        <p className="text-xs text-[#A5A5A5]">
          Genuine, deduplicated view, copy, and share events across prompts and categories.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Total Views", stats.totalViews],
          ["Total Copies", stats.totalCopies],
          ["Total Shares", stats.totalShares],
          [
            "Copy / View Ratio",
            stats.totalViews > 0
              ? `${Math.round((stats.totalCopies / stats.totalViews) * 100)}%`
              : "0%"
          ]
        ].map(([l, v]) => (
          <div key={String(l)} className="archival-card space-y-1 p-4">
            <div className="font-mono text-[10px] uppercase text-[#A5A5A5]">
              {l}
            </div>
            <div className="font-mono text-2xl font-semibold text-[#F4F4F4]">
              {v}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="archival-card space-y-3 p-4">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C65D25]">
            Category Performance
          </h2>
          <div className="divide-y divide-[#414141] text-xs">
            {Array.from(byCategory.values()).map((c) => (
              <div
                key={c.name}
                className="flex items-center justify-between py-2.5"
              >
                <div>
                  <div className="font-medium text-[#F4F4F4]">{c.name}</div>
                  <div className="text-[11px] text-[#A5A5A5]">
                    {c.count} prompt(s)
                  </div>
                </div>
                <div className="font-mono text-right">
                  <span className="text-[#C65D25]">{c.copies} copies</span>
                  <span className="ml-3 text-[#A5A5A5]">{c.views} views</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="archival-card space-y-3 p-4">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C65D25]">
            Prompt Performance
          </h2>
          <div className="divide-y divide-[#414141] text-xs">
            {sortedPrompts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium text-[#F4F4F4]">
                    {p.title}
                  </div>
                  <div className="text-[11px] text-[#A5A5A5]">
                    {p.media_type.toUpperCase()} · {p.category.name}
                  </div>
                </div>
                <div className="shrink-0 font-mono text-right">
                  <span className="text-[#C65D25]">
                    {p.copies_count ?? 0} copies
                  </span>
                  <span className="ml-3 text-[#A5A5A5]">
                    {p.views_count ?? 0} views
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
