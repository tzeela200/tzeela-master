import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Agent } from "@/lib/types";
import { AgentGrid, type AgentWithCount } from "@/components/AgentCard";

const TABS = [
  { href: "/agents", label: "סוכנים" },
  { href: "/tools", label: "סקילים לפי נושא" },
  { href: "/tools/codes", label: "קודים" },
];

/** Agents area: every agent as a card; skills and codes live in the neighbouring tabs. */
export default async function AgentsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("agents").select("*, sessions(count)").order("created_at", { ascending: false });
  const agents: AgentWithCount[] = (data ?? []).map(({ sessions, ...a }: Agent & { sessions: { count: number }[] }) => ({
    ...a,
    threadCount: sessions?.[0]?.count ?? 0,
  }));

  return (
    <main className="mx-auto max-w-5xl px-5 py-6 md:px-8 md:py-10">
      <header className="mb-3 flex items-center gap-2">
        <h1 className="flex-1">סוכנים</h1>
        <span className="text-[14px] text-secondary">{agents.length} סוכנים</span>
      </header>
      <nav aria-label="תצוגה" className="mb-4 flex gap-1.5 overflow-x-auto">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.href === "/agents" ? "page" : undefined}
            className={`flex h-10 shrink-0 items-center rounded-full px-3.5 text-[15px] ${
              t.href === "/agents" ? "bg-primary font-semibold text-white" : "border border-border-strong bg-surface"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <AgentGrid agents={agents} />
      <Link
        href="/agents/new"
        className="mt-4 flex h-14 items-center justify-center gap-2 rounded-card border-[1.5px] border-dashed border-primary text-[16px] font-semibold text-primary"
      >
        <Plus className="size-5" aria-hidden />
        סוכן חדש
      </Link>
    </main>
  );
}
