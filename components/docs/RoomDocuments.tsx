import { FileText } from "lucide-react";
import type { RecentDoc } from "@/lib/documents";
import { AddDocument } from "./AddDocument";
import { RecentDocs } from "./RecentDocs";

/** The room's "מסמכים אחרונים" window. A parent room also lists its sub-rooms' documents, labelled by room. */
export function RoomDocuments({
  nicheId,
  docs,
  failed,
  nicheNames,
}: {
  nicheId: string;
  docs: RecentDoc[];
  failed: boolean;
  nicheNames?: Record<string, string>;
}) {
  return (
    <section className="rounded-card bg-surface p-5 shadow-soft">
      <div className="mb-3 flex items-center gap-2">
        <FileText className="size-5 text-primary" aria-hidden />
        <h2 className="flex-1 text-[18px]">מסמכים אחרונים</h2>
      </div>
      <AddDocument nicheId={nicheId} />
      {failed ? (
        <p className="text-error">לא הצלחנו לטעון את המסמכים. כדאי לרענן.</p>
      ) : (
        <RecentDocs docs={docs} nicheNames={nicheNames} initialCount={5} emptyText="עדיין אין מסמכים בחדר הזה." />
      )}
    </section>
  );
}
