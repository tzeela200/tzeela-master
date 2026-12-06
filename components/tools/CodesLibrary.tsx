"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Copy, Trash2, Plus, X } from "lucide-react";
import CODES from "@/lib/codes.json";
import { Advisor } from "./Advisor";
import { useToast } from "../Toast";

type Recipe = { id: string; name: string; codes: string[]; text: string };

// The codes she already works with, pinned on top.
const MINE = ["/direct", "BRUTALHONEST", "/strict", "SIGNALVSNOISE", "HIDDENASSUMPTIONS", "/trim", "ALT3", "PARETO", "VISUAL", "NEXTSTEP"];
// shortcut: recipes live in this browser only (localStorage) — move to a Supabase table when the new DB is set up.
const KEY = "tz-code-recipes";
const CATS = [...new Set(CODES.map((c) => c.cat))];
const byCode = new Map(CODES.map((c) => [c.code, c]));
const norm = (s: string) => s.toLowerCase();

const comboText = (codes: string[]) =>
  codes.length ? `${codes.join(" + ")}\n${codes.map((c) => `${c}: ${byCode.get(c)?.he ?? ""}`).join("\n")}\n\nהמשימה: [לכתוב כאן]` : "";

export function CodesLibrary() {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    try {
      setRecipes(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
    } catch {
      /* storage unavailable: start empty */
    }
  }, []);
  const persist = (next: Recipe[]) => {
    setRecipes(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      toast("לא הצלחנו לשמור בדפדפן.", "error");
    }
  };

  const shown = useMemo(() => {
    const w = norm(query).split(/\s+/).filter(Boolean);
    return CODES.filter((c) => (!cat || c.cat === cat) && w.every((x) => norm(`${c.code} ${c.he} ${c.cat}`).includes(x)));
  }, [query, cat]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast("הועתק");
    } catch {
      toast("ההעתקה לא הצליחה.", "error");
    }
  }
  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((x) => x !== code) : [...p, code]));
  function save(codes: string[], text: string, recipeName: string) {
    if (!codes.length || !recipeName.trim()) return;
    persist([{ id: crypto.randomUUID(), name: recipeName.trim(), codes, text }, ...recipes]);
    setName("");
    toast("המתכון נשמר");
  }

  const row = (c: (typeof CODES)[number]) => (
    <li key={c.code} className="flex min-h-14 items-center gap-3 px-4 py-2">
      <input
        type="checkbox"
        checked={picked.includes(c.code)}
        onChange={() => toggle(c.code)}
        aria-label={`הוספת ${c.code} לשילוב`}
        className="size-5 shrink-0 accent-primary"
      />
      <span className="min-w-0 flex-1">
        <span dir="ltr" className="inline-block rounded-md bg-primary-hover px-2 text-[15px] font-bold text-primary">
          {c.code}
        </span>
        <span className="block text-[15px]">{c.he}</span>
      </span>
      <button type="button" onClick={() => copy(c.code)} aria-label={`העתקת ${c.code}`} className="flex size-11 shrink-0 items-center justify-center rounded-button border border-border text-primary">
        <Copy className="size-4" aria-hidden />
      </button>
    </li>
  );

  return (
    <div className="pb-40">
      <Advisor
        kind="codes"
        label="איזה קודים מתאימים למשימה?"
        placeholder="למשל: תשובה קצרה ונאמנה למקור"
        nameOf={(id) => id}
        actions={(a) => (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => copy(a.prompt || comboText(a.picks.map((p) => p.id)))} className="h-11 rounded-button bg-primary px-4 text-[15px] font-medium text-white">
              העתקה
            </button>
            <button type="button" onClick={() => setPicked(a.picks.map((p) => p.id))} className="h-11 rounded-button border border-border bg-surface px-4 text-[15px] text-primary">
              לשילוב ולשמירה
            </button>
          </div>
        )}
      />

      {recipes.length > 0 && (
        <section aria-labelledby="recipes-title" className="mb-6">
          <h2 id="recipes-title" className="mb-3 text-[18px]">
            המתכונים שלי
          </h2>
          <ul className="space-y-2">
            {recipes.map((r) => (
              <li key={r.id} className="flex items-center gap-2 rounded-card bg-surface p-3 shadow-soft">
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium">{r.name}</span>
                  <span dir="ltr" className="block truncate text-[13px] text-secondary">{r.codes.join(" + ")}</span>
                </span>
                <button type="button" onClick={() => copy(r.text)} className="h-11 rounded-button bg-primary px-3 text-[14px] font-medium text-white">
                  העתקה
                </button>
                <button type="button" onClick={() => persist(recipes.filter((x) => x.id !== r.id))} aria-label={`מחיקת ${r.name}`} className="flex size-11 items-center justify-center rounded-button text-secondary hover:text-error">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="mine-title" className="mb-6">
        <h2 id="mine-title" className="mb-3 text-[18px]">הקודים שלי</h2>
        <ul className="divide-y divide-border overflow-hidden rounded-card bg-surface shadow-soft">
          {MINE.map((c) => byCode.get(c)).filter((c) => c !== undefined).map(row)}
        </ul>
      </section>

      <section aria-labelledby="all-title">
        <h2 id="all-title" className="mb-3 text-[18px]">כל הקודים</h2>
        <label htmlFor="code-search" className="sr-only">חיפוש קוד</label>
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-secondary" aria-hidden />
          <input id="code-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="חיפוש: לקצר, לבדוק רעיון, טבלה" className="h-12 w-full rounded-input border border-border bg-surface ps-11 pe-3 text-[16px]" />
        </div>
        <div className="-mx-4 mb-3 overflow-x-auto px-4" role="group" aria-label="סינון לפי אזור">
          <div className="flex gap-2">
            {[null, ...CATS].map((c) => (
              <button key={c ?? "all"} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`h-10 shrink-0 rounded-full border px-4 text-[14px] ${cat === c ? "border-ink bg-ink text-white" : "border-border bg-surface"}`}>
                {c ?? "הכל"}
              </button>
            ))}
          </div>
        </div>
        <p role="status" className="mb-2 text-[14px] text-secondary">{shown.length} קודים</p>
        <ul className="divide-y divide-border overflow-hidden rounded-card bg-surface shadow-soft">{shown.map(row)}</ul>
      </section>

      {picked.length > 0 && (
        <div className="fixed inset-x-0 bottom-16 z-20 border-t border-border bg-surface p-3 shadow-soft md:bottom-0 md:start-60">
          <div className="mx-auto max-w-5xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {picked.map((c) => (
                <button key={c} type="button" onClick={() => toggle(c)} className="flex h-9 items-center gap-1 rounded-full bg-primary-hover px-3 text-[14px] text-primary" aria-label={`הסרת ${c}`}>
                  <span dir="ltr">{c}</span>
                  <X className="size-3.5" aria-hidden />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <label htmlFor="recipe-name" className="sr-only">שם המתכון</label>
              <input id="recipe-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="שם, למשל: תשובה נאמנה למקור" className="h-11 min-w-0 flex-1 rounded-input border border-border px-3 text-[16px]" />
              <button type="button" onClick={() => save(picked, comboText(picked), name)} disabled={!name.trim()} className="flex h-11 items-center gap-1 rounded-button bg-primary px-3 text-[14px] font-medium text-white disabled:opacity-50">
                <Plus className="size-4" aria-hidden />
                שמירה
              </button>
              <button type="button" onClick={() => copy(comboText(picked))} className="h-11 rounded-button border border-border px-3 text-[14px] text-primary">
                העתקה
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
