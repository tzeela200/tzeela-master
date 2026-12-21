"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logActivity } from "@/lib/niches";
import { ATTACH_BUCKET, MAX_FILE_BYTES } from "@/lib/files";
import { DOC_LINK_KIND, DOC_SOURCES, isWebUrl } from "@/lib/documents";
import { useToast } from "../Toast";

const fieldCls = "h-12 w-full rounded-input border border-border bg-surface px-3 text-[16px] outline-none focus:border-primary";
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });

/**
 * Add a document to a room: a file and/or a link, plus its name, the AI it came from and its date.
 * A file goes to storage + niche_documents; a link without a file goes to niche_links (kind "docs").
 */
export function AddDocument({ nicheId }: { nicheId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");

  async function save(form: HTMLFormElement) {
    const data = new FormData(form);
    const file = data.get("file") as File | null;
    const hasFile = !!file && file.size > 0;
    const title = name.trim();
    const source = String(data.get("source") ?? "");
    const docDate = String(data.get("doc_date") ?? "") || today();
    const url = String(data.get("url") ?? "").trim();

    if (!title || !source) return toast("חסר שם או בינה.", "error");
    if (!hasFile && !url) return toast("צריך קובץ או קישור.", "error");
    if (url && !isWebUrl(url)) return toast("הקישור צריך להתחיל ב-https://", "error");
    if (hasFile && file.size > MAX_FILE_BYTES) return toast("הקובץ גדול מדי (עד 50MB).", "error");

    setBusy(true);
    const supabase = createClient();
    let saved: { id: string } | null = null;

    if (hasFile) {
      const ext = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "bin";
      const path = `rooms/${nicheId}/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from(ATTACH_BUCKET).upload(path, file, { contentType: file.type || undefined, upsert: false });
      if (up.error) {
        setBusy(false);
        return toast("הקובץ לא הועלה. כדאי לנסות שוב.", "error");
      }
      const { data: row, error } = await supabase
        .from("niche_documents")
        .insert({ niche_id: nicheId, name: title, file_path: path, kind: ext, size_bytes: file.size, source, doc_date: docDate, url })
        .select("id")
        .single();
      // No orphan files: if the record failed, remove the upload.
      if (error) await supabase.storage.from(ATTACH_BUCKET).remove([path]);
      saved = row;
    } else {
      const { data: row } = await supabase
        .from("niche_links")
        .insert({ niche_id: nicheId, label: title, url, kind: DOC_LINK_KIND, source, doc_date: docDate })
        .select("id")
        .single();
      saved = row;
    }

    setBusy(false);
    if (!saved) return toast("המסמך לא נשמר. כדאי לנסות שוב.", "error");
    await logActivity(supabase, {
      action: "add_document",
      entity_type: "document",
      entity_id: saved.id,
      title: `הוספת מסמך: ${title} (${source})`,
      niche_id: nicheId,
    });
    form.reset();
    setName("");
    setOpen(false);
    toast("המסמך נשמר");
    router.refresh();
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mb-3 flex h-11 items-center gap-1.5 text-[15px] font-semibold text-primary"
      >
        <Plus className="size-5" aria-hidden />
        הוספת מסמך
      </button>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(e.currentTarget);
      }}
      className="mb-4 flex flex-col gap-3 rounded-card border border-border p-3"
    >
      <label className="flex flex-col gap-1 text-[14px] font-medium">
        קובץ (לא חובה אם יש קישור)
        <input
          name="file"
          type="file"
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            if (f && !name) setName(f.name.replace(/\.[^.]+$/, ""));
          }}
          className="text-[15px] file:me-3 file:h-11 file:rounded-button file:border-0 file:bg-primary-hover file:px-4 file:text-primary"
        />
      </label>
      <label className="flex flex-col gap-1 text-[14px] font-medium">
        שם המסמך
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={200} className={fieldCls} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[14px] font-medium">
          מאיזו בינה
          <select name="source" required defaultValue="" className={fieldCls}>
            <option value="" disabled>
              בחירה
            </option>
            {DOC_SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[14px] font-medium">
          תאריך המסמך
          <input name="doc_date" type="date" defaultValue={today()} required className={fieldCls} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-[14px] font-medium">
        קישור (Drive או השיחה)
        <input name="url" type="url" inputMode="url" dir="ltr" placeholder="https://" className={fieldCls} />
      </label>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="flex h-12 flex-1 items-center justify-center rounded-button bg-primary text-[15px] font-medium text-white disabled:opacity-60"
        >
          {busy ? "שומרת…" : "שמירה"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="h-12 rounded-button px-4 text-[15px] text-secondary">
          ביטול
        </button>
      </div>
    </form>
  );
}
