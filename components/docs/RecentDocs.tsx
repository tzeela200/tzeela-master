"use client";

import { useState } from "react";
import { FileText, Link2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ATTACH_BUCKET } from "@/lib/files";
import { isWebUrl, type RecentDoc } from "@/lib/documents";
import { useToast } from "../Toast";

const dateFmt = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", year: "2-digit" });

/**
 * "מסמכים אחרונים": name, AI, document date (and room name when shown on the home page),
 * with buttons to open the file and the link.
 */
export function RecentDocs({
  docs,
  nicheNames,
  initialCount,
  emptyText,
}: {
  docs: RecentDoc[];
  nicheNames?: Record<string, string>;
  initialCount: number;
  emptyText: string;
}) {
  const toast = useToast();
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? docs : docs.slice(0, initialCount);

  async function openFile(path: string) {
    const win = window.open("", "_blank"); // opened before the await so mobile browsers allow it
    const { data, error } = await createClient().storage.from(ATTACH_BUCKET).createSignedUrl(path, 600);
    if (error || !data) {
      win?.close();
      return toast("לא הצלחנו לפתוח את הקובץ.", "error");
    }
    if (win) win.location.href = data.signedUrl;
    else window.location.href = data.signedUrl;
  }

  if (docs.length === 0) return <p className="text-secondary">{emptyText}</p>;

  return (
    <>
      <ul className="divide-y divide-border">
        {shown.map((d) => {
          const meta = [d.source, dateFmt.format(new Date(d.docDate)), nicheNames?.[d.nicheId]].filter(Boolean).join(" · ");
          return (
            <li key={`${d.kind}-${d.id}`} className="flex min-h-14 items-center gap-2 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-semibold">{d.name}</span>
                <span className="block truncate text-[13px] text-secondary">{meta}</span>
              </span>
              {d.filePath && (
                <button
                  type="button"
                  onClick={() => openFile(d.filePath!)}
                  aria-label={`פתיחת הקובץ ${d.name}`}
                  className="flex size-11 shrink-0 items-center justify-center rounded-button text-primary hover:bg-primary-hover"
                >
                  <FileText className="size-5" aria-hidden />
                </button>
              )}
              {isWebUrl(d.url) && (
                <a
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`פתיחת הקישור של ${d.name}`}
                  className="flex size-11 shrink-0 items-center justify-center rounded-button text-primary hover:bg-primary-hover"
                >
                  <Link2 className="size-5" aria-hidden />
                </a>
              )}
            </li>
          );
        })}
      </ul>
      {docs.length > initialCount && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="mt-1 flex h-11 items-center text-[14px] font-semibold text-primary"
        >
          {showAll ? "פחות" : `הכל (${docs.length})`}
        </button>
      )}
    </>
  );
}
