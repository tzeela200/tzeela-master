import { createClient } from "@/lib/supabase/server";
import { israelDayStart, dayFmt } from "@/lib/dates";
import { QuickCapture } from "@/components/home/QuickCapture";
import { TodayCard } from "@/components/home/TodayCard";
import { WaitingList } from "@/components/home/WaitingList";
import { ImportantToday } from "@/components/home/ImportantToday";
import { StuckList } from "@/components/home/StuckList";
import { AreasGrid } from "@/components/home/AreasGrid";
import { Yesterday } from "@/components/home/Yesterday";
import { LastOutput } from "@/components/home/LastOutput";
import type { HomeArea, HomeEvent, HomeOutput, HomeTask } from "@/components/home/types";

const OPEN = ["open", "queued", "running", "waiting", "failed"];
const STUCK_DAYS = 2;

function greetingFor(date: Date) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Jerusalem" }).format(date),
  );
  if (hour >= 5 && hour < 12) return "בוקר טוב, צאלה";
  if (hour >= 12 && hour < 17) return "צהריים טובים, צאלה";
  if (hour >= 17 && hour < 22) return "ערב טוב, צאלה";
  return "לילה טוב, צאלה";
}

const nameOf = (rel: unknown) =>
  (Array.isArray(rel) ? rel[0]?.name : (rel as { name?: string } | null)?.name) ?? "";

export default async function HomePage() {
  const supabase = await createClient();
  const now = new Date();
  const today = israelDayStart(0, now).toISOString();
  const yesterday = israelDayStart(-1, now).toISOString();

  const [tasksRes, doneRes, nichesRes, eventsRes, outputRes] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, title, status, niche_id, updated_at, niches(name)")
      .in("status", OPEN)
      .order("updated_at", { ascending: false }),
    supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "done").gte("updated_at", today),
    supabase.from("niches").select("id, name, parent_id").eq("archived", false).order("sort").order("created_at"),
    supabase
      .from("activity_log")
      .select("id, title, actor, created_at, niches(name)")
      .gte("created_at", yesterday)
      .lt("created_at", today)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("agent_outputs")
      .select("id, summary_text, created_at, agents(name)")
      .order("created_at", { ascending: false })
      .limit(1),
  ]);

  const tasks: HomeTask[] = (tasksRes.data ?? []).map((t) => ({
    id: t.id,
    title: t.title,
    status: t.status,
    nicheId: t.niche_id,
    nicheName: nameOf(t.niches),
    updatedAt: t.updated_at,
  }));
  const waiting = tasks.filter((t) => t.status === "failed" || t.status === "waiting");
  const stuckBefore = now.getTime() - STUCK_DAYS * 86_400_000;
  const stuck = tasks
    .filter((t) => !waiting.includes(t) && new Date(t.updatedAt).getTime() < stuckBefore)
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
    .slice(0, 5);
  const important = tasks.filter((t) => !waiting.includes(t) && !stuck.includes(t)).slice(0, 3);

  const niches = nichesRes.data ?? [];
  // A parent niche counts its sub-niches' tasks too.
  const rootOf = (id: string | null) => niches.find((n) => n.id === id)?.parent_id ?? id;
  const areas: HomeArea[] = niches
    .filter((n) => !n.parent_id)
    .map((n) => ({ id: n.id, name: n.name, openTasks: tasks.filter((t) => rootOf(t.nicheId) === n.id).length }));
  const ideasNiche = niches.find((n) => n.name.includes("רעיונות")) ?? null;

  const events: HomeEvent[] = (eventsRes.data ?? []).map((e) => ({
    id: e.id,
    title: e.title,
    actor: e.actor,
    nicheName: nameOf(e.niches),
    createdAt: e.created_at,
  }));
  const o = outputRes.data?.[0];
  const lastOutput: HomeOutput | null = o
    ? { id: o.id, summary: o.summary_text, agentName: nameOf(o.agents), createdAt: o.created_at }
    : null;

  return (
    <main className="mx-auto max-w-3xl px-5 py-6 md:px-8 md:py-10">
      <header className="mb-3">
        <p className="text-[14px] text-secondary">{dayFmt.format(now)}</p>
        <h1>{greetingFor(now)}</h1>
      </header>

      <QuickCapture ideasNiche={ideasNiche ? { id: ideasNiche.id, name: ideasNiche.name } : null} />
      <TodayCard done={doneRes.count ?? 0} open={tasks.length} waiting={waiting.length} stuck={stuck.length} />
      <WaitingList tasks={waiting} />
      <ImportantToday tasks={important} />
      <StuckList tasks={stuck} />
      <AreasGrid areas={areas} />
      <Yesterday events={events} />
      <LastOutput output={lastOutput} />
    </main>
  );
}
