"use client";

import { useState } from "react";
import { Loader2, Play, Copy } from "lucide-react";
import { Markdown } from "../Markdown";
import { useToast } from "../Toast";

/** Run one skill on a task and show only its output. */
export function SkillRun({ skillId }: { skillId: string }) {
  const toast = useToast();
  const [task, setTask] = useState("");
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!task.trim() || busy) return;
    setBusy(true);
    setError("");
    setOutput("");
    try {
      const res = await fetch("/api/skill-run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId, task }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error === "no_instructions" ? "לסקיל הזה עוד אין הוראות, ולכן אי אפשר להריץ אותו." : "");
      setOutput(body.output);
    } catch (err) {
      setError((err as Error).message || "ההרצה לא הצליחה. כדאי לנסות שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-button border border-border p-3">
      <form onSubmit={run} className="space-y-2">
        <label htmlFor={`run-${skillId}`} className="block text-[15px] font-medium">
          הרצת הסקיל על משימה
        </label>
        <textarea
          id={`run-${skillId}`}
          value={task}
          onChange={(e) => setTask(e.target.value)}
          rows={3}
          placeholder="מה הסקיל צריך לעשות? אפשר להדביק גם טקסט"
          className="w-full rounded-input border border-border bg-surface p-3 text-[16px]"
        />
        <button
          type="submit"
          disabled={busy || !task.trim()}
          className="flex h-11 items-center gap-2 rounded-button bg-primary px-4 text-[15px] font-medium text-white disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Play className="size-4" aria-hidden />}
          {busy ? "רץ…" : "הרצה"}
        </button>
      </form>
      <div aria-live="polite">
        {error && <p className="mt-2 text-[14px] text-error">{error}</p>}
        {output && (
          <div className="mt-3 space-y-2">
            <div className="markdown rounded-button bg-bg p-3 text-[15px]">
              <Markdown text={output} />
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(output);
                  toast("התוצאה הועתקה");
                } catch {
                  toast("ההעתקה לא הצליחה.", "error");
                }
              }}
              className="flex h-11 items-center gap-2 rounded-button border border-border px-4 text-[15px] text-primary"
            >
              <Copy className="size-4" aria-hidden />
              העתקת התוצאה
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
