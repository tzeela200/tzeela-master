import { FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { loadRecentDocs } from "@/lib/documents";
import { AreasGrid } from "@/components/home/AreasGrid";
import { OpenTasks } from "@/components/home/OpenTasks";
import { RecentDocs } from "@/components/docs/RecentDocs";
import type { HomeArea, HomeTask } from "@/components/home/types";

const OPEN = ["open", "queued", "running", "waiting", "failed"];
const TASKS_SHOWN = 8;

const nameOf = (rel: unknown) =>
  (Array.isArray(rel) ? rel[0]?.name : (rel as { name?: string } | null)?.name) ?? "";

/** Home: my areas, open tasks of all rooms, latest documents of all rooms. */
export default async function HomePage() {
  const supabase = await createClient();

  const [tasksRes, nichesRes, recent] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, title, status, niche_id, updated_at, niches(name)")
      .in("status", OPEN)
      .order("updated_at", { ascending: false }),
    supabase.from("niches").select("id, name, parent_id").eq("archived", false).order("sort").order("created_at"),
    loadRecentDocs(supabase, null, 6),
  ]);

  if (tasksRes.error || nichesRes.error) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-6 md:px-8 md:py-10">
        <p className="rounded-card border border-border bg-surface px-4 py-3 text-error shadow-soft">
          לא הצלחנו לטעון את הנתונים. כדאי לרענן את הדף.
        </p>
      </main>
    );
  }

  const tasks: HomeTask[] = (tasksRes.data ?? []).map((t) => ({
    id: t.id,
    title: t.title,
    status: t.status,
    nicheId: t.niche_id,
    nicheName: nameOf(t.niches),
    updatedAt: t.updated_at,
  }));

  const niches = nichesRes.data ?? [];
  // A main area counts its sub-rooms' tasks too (rooms are two levels deep).
  const rootOf = (id: string | null) => niches.find((n) => n.id === id)?.parent_id ?? id;
  const areas: HomeArea[] = niches
    .filter((n) => !n.parent_id)
    .map((n) => ({ id: n.id, name: n.name, openTasks: tasks.filter((t) => rootOf(t.nicheId) === n.id).length }));
  const nicheNames = Object.fromEntries(niches.map((n) => [n.id, n.name]));

  return (
    <main className="mx-auto max-w-3xl px-5 py-6 md:px-8 md:py-10">
      <AreasGrid areas={areas} />
      <OpenTasks tasks={tasks.slice(0, TASKS_SHOWN)} total={tasks.length} />
      <section className="mb-5 rounded-card border border-border bg-surface px-4 py-3 shadow-soft">
        <h2 className="mb-1 flex items-center gap-2">
          <FileText className="size-5 text-primary" aria-hidden />
          מסמכים אחרונים
        </h2>
        {recent.failed ? (
          <p className="text-error">לא הצלחנו לטעון את המסמכים. כדאי לרענן.</p>
        ) : (
          <RecentDocs docs={recent.docs} nicheNames={nicheNames} initialCount={6} emptyText="עדיין אין מסמכים. מוסיפים מסמך בתוך חדר." />
        )}
      </section>
    </main>
  );
}
