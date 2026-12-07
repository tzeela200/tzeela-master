"use client";

import Link from "next/link";
import { Copy, FileText } from "lucide-react";
import { IconTile } from "../ui/IconTile";
import { useToast } from "../Toast";
import { timeFmt } from "@/lib/dates";
import type { HomeOutput } from "./types";

/** "התוצר האחרון": open it, or copy its summary. */
export function LastOutput({ output }: { output: HomeOutput | null }) {
  const toast = useToast();
  return (
    <section className="mb-5">
      <h2 className="mb-2">התוצר האחרון</h2>
      {!output ? (
        <p className="rounded-card border border-border bg-surface px-4 py-3 text-secondary shadow-soft">
          עדיין אין תוצרים. תשובה של סוכן שתשמרי כתוצר תופיע כאן.
        </p>
      ) : (
        <div className="flex items-center gap-2.5 rounded-card border border-border bg-surface px-3.5 py-3 shadow-soft">
          <IconTile icon={FileText} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[16px] font-semibold leading-6">{output.summary}</span>
            <span className="block text-[13px] leading-5 text-secondary">
              {output.agentName} · {timeFmt.format(new Date(output.createdAt))}
            </span>
          </span>
          <Link
            href={`/outputs?open=${output.id}`}
            className="flex h-10 items-center rounded-input bg-primary px-3 text-[14px] font-semibold text-white"
          >
            פתיחה
          </Link>
          <button
            type="button"
            aria-label="העתקת התקציר"
            onClick={() => navigator.clipboard.writeText(output.summary).then(() => toast("התקציר הועתק"))}
            className="flex size-10 items-center justify-center rounded-input border border-border-strong text-primary"
          >
            <Copy className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}
