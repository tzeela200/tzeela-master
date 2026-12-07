import { ListCard, ListRow } from "../ui/ListCard";
import { SectionHeader } from "../ui/SectionHeader";
import { StatusPill } from "../ui/StatusPill";
import { daysSince } from "@/lib/dates";
import type { HomeTask } from "./types";

/** "נעצר ותקוע": open tasks untouched for 2+ days, oldest first. */
export function StuckList({ tasks }: { tasks: HomeTask[] }) {
  if (!tasks.length) return null;
  return (
    <section>
      <SectionHeader title="נעצר ותקוע" count={tasks.length} tone="warning" />
      <ListCard>
        {tasks.map((t) => {
          const days = daysSince(t.updatedAt);
          return (
            <ListRow
              key={t.id}
              title={<span className="font-normal">{t.title}</span>}
              meta={t.nicheName || "בלי נישה"}
              trail={<StatusPill tone={days >= 7 ? "error" : days >= 4 ? "warning" : "muted"}>{days} ימים</StatusPill>}
            />
          );
        })}
      </ListCard>
    </section>
  );
}
