"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { logActivity } from "@/lib/niches";
import { useToast } from "../Toast";
import type { HomeTask } from "./types";

/** "הכי חשוב היום": the latest open tasks, ticked off in place. */
export function ImportantToday({ tasks }: { tasks: HomeTask[] }) {
  const router = useRouter();
  const toast = useToast();
  const [done, setDone] = useState<Set<string>>(new Set());

  async function complete(t: HomeTask) {
    setDone((s) => new Set(s).add(t.id));
    const supabase = createClient();
    const { error } = await supabase.from("tasks").update({ status: "done" }).eq("id", t.id);
    if (error) {
      setDone((s) => {
        const n = new Set(s);
        n.delete(t.id);
        return n;
      });
      return toast("המשימה לא עודכנה.", "error");
    }
    await logActivity(supabase, {
      action: "complete_task",
      entity_type: "task",
      entity_id: t.id,
      title: `סיימת משימה: ${t.title}`,
      niche_id: t.nicheId,
    });
    router.refresh();
  }

  return (
    <section className="mb-5">
      <h2 className="mb-2">הכי חשוב היום</h2>
      {tasks.length === 0 ? (
        <p className="rounded-card border border-border bg-surface px-4 py-3 text-secondary shadow-soft">
          אין משימות פתוחות. אפשר לרשום אחת למעלה.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {tasks.map((t) => {
            const isDone = done.has(t.id);
            return (
              <li
                key={t.id}
                className={`flex min-h-13 items-center gap-3 rounded-card border border-border border-s-4 bg-surface px-3.5 py-2 ${
                  isDone ? "border-s-success" : "border-s-primary"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isDone}
                  disabled={isDone}
                  onChange={() => complete(t)}
                  aria-label={`סימון "${t.title}" כבוצעה`}
                  className="size-[22px] shrink-0 accent-primary"
                />
                <span className={`min-w-0 flex-1 text-[16px] ${isDone ? "text-secondary line-through" : ""}`}>{t.title}</span>
                {t.nicheName && (
                  <span className="shrink-0 rounded-input bg-primary-hover px-2 text-[13px] text-primary">{t.nicheName}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
