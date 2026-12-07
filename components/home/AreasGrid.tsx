import Link from "next/link";
import { FolderTree } from "lucide-react";
import { IconTile } from "../ui/IconTile";
import type { HomeArea } from "./types";

/** "האזורים שלי": every niche as a tile, two per row. */
export function AreasGrid({ areas }: { areas: HomeArea[] }) {
  return (
    <section className="mb-5">
      <h2 className="mb-2">האזורים שלי</h2>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
        {areas.map((a) => (
          <li key={a.id}>
            <Link
              href={`/niches/${a.id}`}
              className="flex items-center gap-2.5 rounded-card border border-border bg-surface p-3 shadow-soft hover:border-primary"
            >
              <IconTile icon={FolderTree} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-semibold">{a.name}</span>
                <span className="block text-[13px] text-secondary">{a.openTasks ? `${a.openTasks} פתוחות` : "אין פתוחות"}</span>
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/niches"
            className="flex h-full min-h-16 items-center justify-center rounded-card border-[1.5px] border-dashed border-primary text-[15px] font-semibold text-primary"
          >
            + נישה חדשה
          </Link>
        </li>
      </ul>
    </section>
  );
}
