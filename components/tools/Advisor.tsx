"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import type { Advice } from "@/app/api/advise/route";

/** "What do you want to do?" → 2–3 suggestions with a reason each. */
export function Advisor({
  kind,
  label,
  placeholder,
  nameOf,
  onResult,
  actions,
}: {
  kind: "codes" | "skills";
  label: string;
  placeholder: string;
  nameOf: (id: string) => string;
  onResult?: (a: Advice) => void;
  actions?: (a: Advice) => React.ReactNode;
}) {
  const [task, setTask] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [advice, setAdvice] = useState<Advice | null>(null);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!task.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/advise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, task }),
      });
      if (!res.ok) throw new Error();
      const a = (await res.json()) as Advice;
      setAdvice(a);
      onResult?.(a);
    } catch {
      setError("לא הצלחנו לקבל הצעה. כדאי לנסות שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={label} className="mb-6 rounded-card bg-primary-hover p-4">
      <form onSubmit={ask}>
        <label htmlFor={`advise-${kind}`} className="mb-2 flex items-center gap-2 text-[16px] font-medium">
          <Sparkles className="size-5 text-primary" aria-hidden />
          {label}
        </label>
        <div className="flex gap-2">
          <input
            id={`advise-${kind}`}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder={placeholder}
            className="h-12 min-w-0 flex-1 rounded-input border border-border bg-surface px-3 text-[16px]"
          />
          <button
            type="submit"
            disabled={busy || !task.trim()}
            className="flex h-12 shrink-0 items-center gap-2 rounded-button bg-primary px-4 text-[15px] font-medium text-white disabled:opacity-50"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            להציע
          </button>
        </div>
      </form>
      <div aria-live="polite">
        {error && <p className="mt-3 text-[14px] text-error">{error}</p>}
        {advice && (
          <div className="mt-4 space-y-2">
            <ul className="space-y-2">
              {advice.picks.map((p) => (
                <li key={p.id} className="rounded-button bg-surface px-3 py-2">
                  <span dir="ltr" className="font-medium text-primary">
                    {nameOf(p.id)}
                  </span>
                  <span className="block text-[14px] text-secondary">{p.why}</span>
                </li>
              ))}
            </ul>
            {advice.prompt && <p className="rounded-button bg-surface px-3 py-2 text-[15px]">{advice.prompt}</p>}
            {actions?.(advice)}
          </div>
        )}
      </div>
    </section>
  );
}
