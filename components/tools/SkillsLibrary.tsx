"use client";

import { useMemo, useState } from "react";
import { Search, Copy, Check, Sparkles } from "lucide-react";
import { EmptyState } from "../EmptyState";
import { Advisor } from "./Advisor";
import { useToast } from "../Toast";

export type LibrarySkill = {
  id: string;
  name_he: string;
  name_en: string;
  description: string;
  when_to_use: string;
  instructions: string;
  folder: string | null;
};
export type LibraryFolder = { id: string; name_he: string };

const norm = (s: string) => s.toLowerCase().replace(/[֑-ׇ]/g, "");

export function SkillsLibrary({ skills, folders }: { skills: LibrarySkill[]; folders: LibraryFolder[] }) {
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const toast = useToast();

  const shown = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean);
    return skills.filter((s) => {
      if (folder && s.folder !== folder) return false;
      const hay = norm(`${s.name_he} ${s.name_en} ${s.description} ${s.when_to_use}`);
      return words.every((w) => hay.includes(w));
    });
  }, [skills, query, folder]);

  if (skills.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        message="עוד אין סקילים. אפשר לייבא קטלוג מההגדרות."
        actionLabel="להגדרות"
        actionHref="/settings"
      />
    );
  }

  async function copy(s: LibrarySkill) {
    try {
      await navigator.clipboard.writeText(s.instructions || s.description);
      setCopied(s.id);
      toast("ההוראות הועתקו");
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast("ההעתקה לא הצליחה.", "error");
    }
  }

  return (
    <section aria-label="ספריית סקילים">
      <Advisor
        kind="skills"
        label="איזה סקיל יעזור לי?"
        placeholder="למשל: לבדוק אם המסך שלי נגיש"
        nameOf={(id) => skills.find((s) => s.id === id)?.name_he || id}
      />
      <label htmlFor="skill-search" className="mb-2 block text-[15px] font-medium">
        חיפוש בספרייה
      </label>
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-secondary" aria-hidden />
        <input
          id="skill-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="למשל: דוח מע״מ, עיצוב מסך, מייל ללקוח"
          className="h-12 w-full rounded-input border border-border bg-surface ps-11 pe-3 text-[16px]"
        />
      </div>

      <div className="-mx-4 mb-4 overflow-x-auto px-4" role="group" aria-label="סינון לפי קטגוריה">
        <div className="flex gap-2">
          {[{ id: null as string | null, name_he: "הכל" }, ...folders].map((f) => (
            <button
              key={f.id ?? "all"}
              type="button"
              aria-pressed={folder === f.id}
              onClick={() => setFolder(f.id)}
              className={`h-10 shrink-0 rounded-full border px-4 text-[14px] ${
                folder === f.id ? "border-ink bg-ink text-white" : "border-border bg-surface"
              }`}
            >
              {f.name_he}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="mb-3 text-[14px] text-secondary">
        {shown.length} סקילים
      </p>

      <ul className="divide-y divide-border overflow-hidden rounded-card bg-surface shadow-soft">
        {shown.map((s) => (
          <li key={s.id}>
            <details className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium">{s.name_he || s.name_en}</span>
                  <span className="block text-[14px] text-secondary">{s.description}</span>
                </span>
                <span dir="ltr" className="hidden shrink-0 text-[13px] text-secondary md:inline">
                  {s.name_en}
                </span>
              </summary>
              <div className="space-y-3 px-4 pb-4">
                {s.when_to_use && (
                  <p className="text-[14px]">
                    <span className="font-medium">מתי משתמשים: </span>
                    <span dir="auto">{s.when_to_use}</span>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => copy(s)}
                  className="flex h-11 items-center gap-2 rounded-button border border-border px-4 text-[15px] text-primary hover:bg-primary-hover"
                >
                  {copied === s.id ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                  העתקת ההוראות
                </button>
              </div>
            </details>
          </li>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="mt-4 rounded-card bg-surface p-6 text-center text-secondary">לא נמצאו סקילים מתאימים.</p>
      )}
    </section>
  );
}
