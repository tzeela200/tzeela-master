import Link from "next/link";
import { ListChecks } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/EmptyState";

const LABEL: Record<string, string> = {
  failed: "נכשל",
  waiting: "מחכה לך",
  running: "רץ עכשיו",
  queued: "בתור",
  open: "פתוחה",
};
const ORDER = ["failed", "waiting", "running", "queued", "open"];
const TONE: Record<string, string> = {
  failed: "bg-error/10 text-error",
  waiting: "bg-warning/10 text-warning",
};

export default async function TasksPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("id, title, status, niche_id, updated_at, niches(name)")
    .in("status", ORDER)
    .order("updated_at", { ascending: false });

  const tasks = [...(data ?? [])].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  const nicheName = (n: unknown) => (Array.isArray(n) ? n[0]?.name : (n as { name?: string } | null)?.name) ?? "";

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
      <h1 className="mb-6 text-[24px] md:text-[28px]">משימות</h1>
      {error ? (
        <p role="alert" className="rounded-card bg-surface p-6 text-error shadow-soft">
          לא הצלחנו לטעון את המשימות. כדאי לרענן את העמוד.
        </p>
      ) : tasks.length === 0 ? (
        <EmptyState icon={ListChecks} message="אין משימות פתוחות." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card bg-surface shadow-soft">
          {tasks.map((t) => (
            <li key={t.id}>
              <Link href={t.niche_id ? `/niches/${t.niche_id}` : "/niches"} className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-primary-hover">
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px]">{t.title}</span>
                  <span className="block text-[13px] text-secondary">{nicheName(t.niches) || "בלי פרויקט"}</span>
                </span>
                <span className={`shrink-0 rounded-full px-3 text-[13px] leading-7 ${TONE[t.status] ?? "bg-bg text-secondary"}`}>
                  {LABEL[t.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
