import { SectionHeader } from "../ui/SectionHeader";
import { timeFmt } from "@/lib/dates";
import type { HomeEvent } from "./types";

/** "מה קרה אתמול": yesterday's activity log, dot timeline. */
export function Yesterday({ events }: { events: HomeEvent[] }) {
  return (
    <section className="mb-5">
      <SectionHeader title="מה קרה אתמול" href="/activity" linkLabel="כל הפעולות" />
      {events.length === 0 ? (
        <p className="rounded-card border border-border bg-surface px-4 py-3 text-secondary shadow-soft">אתמול לא נרשמו פעולות.</p>
      ) : (
        <ol className="flex flex-col gap-3 rounded-card border border-border bg-surface px-4 py-3.5 shadow-soft">
          {events.map((e) => (
            <li key={e.id} className="flex items-start gap-3">
              <span aria-hidden className={`mt-2 size-2.5 shrink-0 rounded-full ${e.actor === "user" ? "bg-success" : "bg-info"}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] leading-6">{e.title}</span>
                <span className="block text-[13px] leading-5 text-secondary">
                  {e.nicheName ? `${e.nicheName} · ` : ""}
                  {timeFmt.format(new Date(e.createdAt))}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
