import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { ListCard, ListRow } from "../ui/ListCard";
import { IconTile } from "../ui/IconTile";
import { SectionHeader } from "../ui/SectionHeader";
import { timeFmt } from "@/lib/dates";
import type { HomeTask } from "./types";

/** "מחכה לך": failed tasks and tasks waiting for the user's approval. */
export function WaitingList({ tasks }: { tasks: HomeTask[] }) {
  if (!tasks.length) return null;
  return (
    <section>
      <SectionHeader title="מחכה לך" count={tasks.length} tone="error" />
      <ListCard>
        {tasks.map((t) => (
          <ListRow
            key={t.id}
            lead={<IconTile icon={t.status === "failed" ? AlertCircle : CheckCircle2} tone={t.status === "failed" ? "error" : "warning"} />}
            title={t.title}
            meta={`${t.nicheName || "בלי נישה"} · ${timeFmt.format(new Date(t.updatedAt))}`}
            trail={
              <Link
                href={t.nicheId ? `/niches/${t.nicheId}` : "/tasks"}
                className="flex h-10 items-center rounded-input bg-primary px-3 text-[14px] font-semibold text-white"
              >
                {t.status === "failed" ? "לטפל" : "לאשר"}
              </Link>
            }
          />
        ))}
      </ListCard>
    </section>
  );
}
