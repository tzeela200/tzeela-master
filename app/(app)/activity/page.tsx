import { History } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BackHeader } from "@/components/ui/BackHeader";
import { EmptyState } from "@/components/EmptyState";

const fmt = new Intl.DateTimeFormat("he-IL", {
  timeZone: "Asia/Jerusalem",
  day: "numeric",
  month: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** The full activity log: what the user did and what agents did, newest first. */
export default async function ActivityPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("activity_log")
    .select("id, title, actor, created_at, niches(name)")
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = data ?? [];
  const nicheName = (n: unknown) => (Array.isArray(n) ? n[0]?.name : (n as { name?: string } | null)?.name) ?? "";

  return (
    <main className="mx-auto max-w-3xl px-5 py-6 md:px-8 md:py-10">
      <BackHeader title="כל הפעולות" backHref="/" />
      {rows.length === 0 ? (
        <EmptyState icon={History} message="עדיין לא נרשמו פעולות." />
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-soft">
          {rows.map((r) => (
            <li key={r.id} className="flex items-start gap-3 px-4 py-3">
              <span aria-hidden className={`mt-2 size-2.5 shrink-0 rounded-full ${r.actor === "user" ? "bg-success" : "bg-info"}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] leading-6">{r.title}</span>
                <span className="block text-[13px] text-secondary">
                  {r.actor === "user" ? "את" : "סוכן"}
                  {nicheName(r.niches) ? ` · ${nicheName(r.niches)}` : ""} · {fmt.format(new Date(r.created_at))}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
